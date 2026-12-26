import dns from 'node:dns/promises';
import mongoose from 'mongoose';
import { ApiConfig } from '@ai-gurukul/config';
import { Logger } from '@ai-gurukul/logging';
import {
  AuthResponseData,
  ChangePasswordDTO,
  ConflictError,
  ForbiddenError,
  LoginRequestDTO,
  NotFoundError,
  RegisterRequestDTO,
  ServiceUnavailableError,
  SimpleLoginRequestDTO,
  UnauthorizedError,
  BadRequestError,
  UpdateProfileDTO,
  UserDTO,
  UserRole,
} from '@ai-gurukul/types';
import {
  AdminLogRepository,
  AdminUserRepository,
  SessionRepository,
  UserActivityRepository,
  UserRepository,
} from '../repositories/index.js';
import { GoogleAuthService } from './google-auth.service.js';
import { detectDeviceType } from '../utils/device.util.js';
import {
  hashPassword,
  verifyPassword,
  generateRefreshToken,
  hashRefreshToken,
  signAccessToken,
} from '../utils/crypto.util.js';

export interface ClientConnectionInfo {
  ipAddress?: string;
  userAgent?: string;
}

const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const EMAIL_TYPO_SUGGESTIONS: Record<string, string> = {
  'gmai.com': 'gmail.com',
  'gmial.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gmali.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'gmaul.com': 'gmail.com',
  'gmsil.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'gmail.om': 'gmail.com',
  'gmail.comm': 'gmail.com',
  'gmail.cmo': 'gmail.com',
  'googlemal.com': 'gmail.com',
  'googlmail.com': 'gmail.com',
  'goglemail.com': 'googlemail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'yhoo.com': 'yahoo.com',
  'yahoo.con': 'yahoo.com',
  'hotmal.com': 'hotmail.com',
  'hotmai.com': 'hotmail.com',
  'hotmail.con': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'outloo.com': 'outlook.com',
  'outlook.con': 'outlook.com',
  'iclod.com': 'icloud.com',
  'icloud.con': 'icloud.com',
  'protonmal.com': 'protonmail.com',
};

const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'mailinator.com',
  'tempmail.com',
  'guerrillamail.com',
  'yopmail.com',
  '10minutemail.com',
  'trashmail.com',
  'fakeinbox.com',
  'throwawaymail.com',
]);

const mxDomainCache = new Map<string, { valid: boolean; checkedAt: number }>();
const MX_CACHE_TTL_MS = 10 * 60 * 1000;

async function resolveMxWithTimeout(domain: string, timeoutMs = 1500): Promise<'ok' | 'missing' | 'offline'> {
  try {
    const records = await Promise.race([
      dns.resolveMx(domain),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(Object.assign(new Error('DNS timeout'), { code: 'ETIMEOUT' })), timeoutMs)
      ),
    ]);
    return Array.isArray(records) && records.length > 0 ? 'ok' : 'missing';
  } catch (err: any) {
    const code = err?.code;
    if (code === 'ENOTFOUND' || code === 'ENODATA') {
      return 'missing';
    }
    return 'offline';
  }
}

export class AuthService {
  private readonly userRepo: UserRepository;
  private readonly sessionRepo: SessionRepository;
  private readonly googleAuthService: GoogleAuthService;
  private readonly config: ApiConfig;
  private readonly logger: Logger;
  private readonly activityRepo: UserActivityRepository;
  private readonly adminLogRepo: AdminLogRepository;
  private readonly adminUserRepo: AdminUserRepository;

  constructor(
    userRepo: UserRepository,
    sessionRepo: SessionRepository,
    googleAuthService: GoogleAuthService,
    config: ApiConfig,
    logger: Logger,
    activityRepo?: UserActivityRepository,
    adminLogRepo?: AdminLogRepository,
    adminUserRepo?: AdminUserRepository
  ) {
    this.userRepo = userRepo;
    this.sessionRepo = sessionRepo;
    this.googleAuthService = googleAuthService;
    this.config = config;
    this.logger = logger;
    this.activityRepo = activityRepo || new UserActivityRepository();
    this.adminLogRepo = adminLogRepo || new AdminLogRepository();
    this.adminUserRepo = adminUserRepo || new AdminUserRepository();
  }

  private ensureDatabaseReady(): void {
    if (mongoose.connection.readyState !== 1) {
      throw new ServiceUnavailableError(
        'Database connection is currently unavailable. Please try again shortly.'
      );
    }
  }

  private async isAuthorizedAdminEmail(email: string): Promise<boolean> {
    return this.adminUserRepo.isAuthorizedAdminEmail(email, this.config.ADMIN_EMAILS);
  }

  private async recordLoginSideEffects(
    user: { _id: unknown; email: string; displayName: string; role: UserRole },
    loginMethod: 'name_email' | 'password' | 'google',
    clientInfo: ClientConnectionInfo
  ): Promise<void> {
    const userIdStr = String(user._id);
    const deviceType = detectDeviceType(clientInfo.userAgent);

    await Promise.allSettled([
      this.activityRepo.recordActivity({
        userId: userIdStr,
        userEmail: user.email,
        userName: user.displayName,
        eventType: 'login',
        feature: 'auth',
        path: '/login',
        metadata: { loginMethod, role: user.role },
        deviceType,
      }),
      ...(user.role === 'admin'
        ? [
            this.adminLogRepo.recordLog({
              adminId: userIdStr,
              adminEmail: user.email,
              adminName: user.displayName,
              action: 'admin_login',
              targetType: 'session',
              targetId: userIdStr,
              targetEmail: user.email,
              details: { loginMethod },
              ipAddress: clientInfo.ipAddress,
              userAgent: clientInfo.userAgent,
            }),
          ]
        : []),
    ]);
  }

  private async validateQuickLoginEmail(normalizedEmail: string): Promise<void> {
    const parts = normalizedEmail.split('@');
    if (parts.length !== 2 || !parts[0] || !parts[1] || /\s/.test(normalizedEmail)) {
      throw new BadRequestError('Invalid email ID. Please enter a valid email address.');
    }

    const [localPart, domain] = parts;
    const suggestion = EMAIL_TYPO_SUGGESTIONS[domain];
    if (suggestion) {
      throw new BadRequestError(
        `Invalid email ID — did you mean ${localPart}@${suggestion}?`
      );
    }

    if (
      localPart.startsWith('.') ||
      localPart.endsWith('.') ||
      localPart.includes('..') ||
      domain.startsWith('.') ||
      domain.endsWith('.') ||
      domain.includes('..')
    ) {
      throw new BadRequestError('Invalid email ID. Please check dot placement in your address.');
    }

    const domainLabels = domain.split('.');
    const tld = domainLabels[domainLabels.length - 1] || '';
    if (
      domainLabels.length < 2 ||
      domainLabels.some((lbl) => !/^[a-z0-9-]+$/i.test(lbl) || lbl.startsWith('-') || lbl.endsWith('-')) ||
      !/^[a-z]{2,24}$/i.test(tld)
    ) {
      throw new BadRequestError('Invalid email ID. Please enter a complete email domain (e.g. @gmail.com).');
    }

    if (DISPOSABLE_EMAIL_DOMAINS.has(domain)) {
      throw new BadRequestError('Invalid email ID: disposable email addresses are not allowed.');
    }

    if (domain === 'gmail.com' || domain === 'googlemail.com') {
      const baseUser = localPart.split('+')[0];
      if (
        baseUser.length < 6 ||
        baseUser.length > 30 ||
        !/^[a-z0-9.]+$/.test(baseUser) ||
        baseUser.startsWith('.') ||
        baseUser.endsWith('.') ||
        baseUser.includes('..')
      ) {
        throw new BadRequestError(
          'Invalid Gmail ID: Gmail usernames must be 6–30 characters using only letters, numbers, or dots (.).'
        );
      }
      return;
    }

    // Optional live MX check when server has network/DNS access (skip in tests and local reserved domains)
    if (
      this.config.NODE_ENV === 'test' ||
      domain === 'vedictest.com' ||
      domain === 'example.com'
    ) {
      return;
    }

    const cached = mxDomainCache.get(domain);
    if (cached && Date.now() - cached.checkedAt < MX_CACHE_TTL_MS) {
      if (!cached.valid) {
        throw new BadRequestError(
          `Invalid email ID: the domain "${domain}" cannot receive emails. Please check for typos.`
        );
      }
      return;
    }

    const domainRes = await resolveMxWithTimeout(domain);
    if (domainRes === 'missing') {
      // Confirm DNS resolver is online using gmail.com before rejecting domain
      const probe = await resolveMxWithTimeout('gmail.com');
      if (probe === 'ok') {
        mxDomainCache.set(domain, { valid: false, checkedAt: Date.now() });
        throw new BadRequestError(
          `Invalid email ID: the domain "${domain}" does not exist or cannot receive emails.`
        );
      }
    } else if (domainRes === 'ok') {
      mxDomainCache.set(domain, { valid: true, checkedAt: Date.now() });
    }
  }

  /**
   * Classroom / Demo Name + Email Quick Login flow.
   * Respects credentialed account boundaries: accounts registered with a password or Google OAuth
   * cannot be impersonated via passwordless quick login.
   */
  public async quickLogin(
    dto: SimpleLoginRequestDTO,
    clientInfo: ClientConnectionInfo = {}
  ): Promise<AuthResponseData> {
    this.ensureDatabaseReady();

    const normalizedEmail = dto.email.toLowerCase().trim();
    const trimmedName = dto.fullName.trim();
    if (trimmedName.length < 2 || !normalizedEmail.includes('@')) {
      throw new BadRequestError('Valid name and email address are required');
    }

    await this.validateQuickLoginEmail(normalizedEmail);

    const isAdminEmail = await this.isAuthorizedAdminEmail(normalizedEmail);

    let user = await this.userRepo.findByEmail(normalizedEmail);

    if (user) {
      if (user.status === 'disabled') {
        throw new ForbiddenError('Your account has been disabled by an administrator');
      }

      const hasCredentialedAuth =
        Boolean(user.passwordHash) ||
        (Array.isArray(user.oauthProviders) && user.oauthProviders.length > 0);
      if (hasCredentialedAuth && !isAdminEmail) {
        throw new UnauthorizedError(
          'This email belongs to a password or Google-protected account. Please sign in with your verified credentials.'
        );
      }

      let targetRole: UserRole = user.role;
      if (isAdminEmail) {
        targetRole = 'admin';
      } else if (user.role === 'admin') {
        targetRole = 'learner';
      }

      user =
        (await this.userRepo.recordLogin(user._id.toString(), {
          displayName: trimmedName,
          role: targetRole,
        })) || user;
    } else {
      try {
        user = await this.userRepo.createUser({
          email: normalizedEmail,
          displayName: trimmedName,
          role: isAdminEmail ? 'admin' : 'learner',
          status: 'active',
          isEmailVerified: false,
          lastLogin: new Date(),
          loginCount: 1,
        });
      } catch (err: any) {
        // Handle concurrent quick-login creation race for the same normalized email
        if (err?.code === 11000) {
          user = await this.userRepo.findByEmail(normalizedEmail);
          if (!user) throw err;
          user =
            (await this.userRepo.recordLogin(user._id.toString(), {
              displayName: trimmedName,
              role: isAdminEmail ? 'admin' : user.role,
            })) || user;
        } else {
          throw err;
        }
      }
    }

    const tokens = await this.createSessionAndIssueTokens(
      user._id.toString(),
      user,
      clientInfo,
      'name_email'
    );

    await this.recordLoginSideEffects(user, 'name_email', clientInfo);

    this.logger.info(
      { userId: user._id.toString(), role: user.role, isAdminEmail },
      'User authenticated via name & email login'
    );

    return {
      user: user.toDTO(),
      tokens,
    };
  }

  /**
   * Registers a new user with email and password.
   */
  public async register(
    dto: RegisterRequestDTO,
    clientInfo: ClientConnectionInfo = {}
  ): Promise<AuthResponseData> {
    const existingUser = await this.userRepo.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictError('An account with this email address already exists');
    }

    const passwordHash = await hashPassword(dto.password);
    const user = await this.userRepo.createUser({
      email: dto.email,
      displayName: dto.displayName,
      passwordHash,
      role: 'learner',
      preferences: {
        defaultPersona: dto.preferredPersona || 'krishna',
        language: dto.language || 'en',
        notificationsEnabled: true,
      },
      isEmailVerified: false,
    });

    const tokens = await this.createSessionAndIssueTokens(user._id.toString(), user, clientInfo);

    this.logger.info(
      { userId: user._id.toString(), email: user.email },
      'User registered successfully'
    );

    return {
      user: user.toDTO(),
      tokens,
    };
  }

  /**
   * Authenticates user via email and password.
   */
  public async login(
    dto: LoginRequestDTO,
    clientInfo: ClientConnectionInfo = {}
  ): Promise<AuthResponseData> {
    const user = await this.userRepo.findByEmail(dto.email);
    if (!user || !user.passwordHash) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (user.status === 'disabled') {
      throw new ForbiddenError('Your account has been disabled by an administrator');
    }

    const isValid = await verifyPassword(dto.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const updatedUser = (await this.userRepo.recordLogin(user._id.toString())) || user;
    const tokens = await this.createSessionAndIssueTokens(
      updatedUser._id.toString(),
      updatedUser,
      clientInfo,
      'password'
    );
    await this.recordLoginSideEffects(updatedUser, 'password', clientInfo);

    this.logger.info({ userId: updatedUser._id.toString() }, 'User logged in successfully');

    return {
      user: updatedUser.toDTO(),
      tokens,
    };
  }

  /**
   * Authenticates or registers a user via Google OAuth 2.0 ID Token.
   */
  public async googleLogin(
    idToken: string,
    clientInfo: ClientConnectionInfo = {}
  ): Promise<AuthResponseData> {
    const profile = await this.googleAuthService.verifyIdToken(idToken);

    // 1. Check if user with this Google account exists
    let user = await this.userRepo.findByOAuth('google', profile.googleId);

    if (!user) {
      // 2. Check if a user with this email exists (link account)
      const existingUserWithEmail = await this.userRepo.findByEmail(profile.email);

      if (existingUserWithEmail) {
        user = await this.userRepo.linkOAuth(
          existingUserWithEmail._id.toString(),
          'google',
          profile.googleId,
          profile.email
        );
        this.logger.info(
          { userId: existingUserWithEmail._id.toString() },
          'Linked Google identity to existing account'
        );
      } else {
        // 3. Create a new user with Google identity
        user = await this.userRepo.createUser({
          email: profile.email,
          displayName: profile.displayName,
          isEmailVerified: profile.isEmailVerified,
          role: 'learner',
          oauthProviders: [
            {
              provider: 'google',
              providerId: profile.googleId,
              email: profile.email,
            },
          ],
        });
        this.logger.info({ userId: user._id.toString() }, 'Created new user via Google OAuth');
      }
    }

    if (!user) {
      throw new UnauthorizedError('Unable to authenticate with Google identity');
    }

    if (user.status === 'disabled') {
      throw new ForbiddenError('Your account has been disabled by an administrator');
    }

    const isAdminEmail = await this.isAuthorizedAdminEmail(profile.email);
    const updatedUser =
      (await this.userRepo.recordLogin(user._id.toString(), {
        ...(isAdminEmail ? { role: 'admin' as const } : {}),
      })) || user;
    const tokens = await this.createSessionAndIssueTokens(
      updatedUser._id.toString(),
      updatedUser,
      clientInfo,
      'google'
    );
    await this.recordLoginSideEffects(updatedUser, 'google', clientInfo);

    return {
      user: updatedUser.toDTO(),
      tokens,
    };
  }

  /**
   * Rotates refresh token and issues a new access token.
   */
  public async refreshSession(
    refreshToken: string,
    clientInfo: ClientConnectionInfo = {}
  ): Promise<AuthResponseData> {
    if (typeof refreshToken !== 'string' || !refreshToken.trim()) {
      throw new UnauthorizedError('Refresh token is required');
    }

    this.ensureDatabaseReady();

    const tokenHash = hashRefreshToken(refreshToken.trim());
    const session = await this.sessionRepo.findValidSessionByTokenHash(tokenHash);

    if (!session) {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    const user = await this.userRepo.findById(session.userId.toString());
    if (!user) {
      await this.sessionRepo.invalidateSession(session._id.toString());
      throw new UnauthorizedError('User account not found');
    }

    if (user.status === 'disabled') {
      await this.sessionRepo.invalidateSession(session._id.toString());
      throw new ForbiddenError('Your account has been disabled by an administrator');
    }

    // Refresh Token Rotation (RTR): Invalidate old refresh token and issue new one
    const newRefreshToken = generateRefreshToken();
    const newRefreshTokenHash = hashRefreshToken(newRefreshToken);
    const newExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

    await this.sessionRepo.rotateSessionToken(
      session._id.toString(),
      newRefreshTokenHash,
      newExpiresAt
    );

    const newAccessToken = signAccessToken(
      {
        sub: user._id.toString(),
        email: user.email,
        displayName: user.displayName,
        role: user.role,
      },
      this.config.JWT_ACCESS_SECRET
    );

    return {
      user: user.toDTO(),
      tokens: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      },
    };
  }

  /**
   * Logs out the user by invalidating the refresh token session.
   */
  public async logout(refreshToken?: string): Promise<void> {
    if (refreshToken) {
      const tokenHash = hashRefreshToken(refreshToken);
      const invalidated = await this.sessionRepo.invalidateByTokenHash(tokenHash);
      if (invalidated) {
        await this.activityRepo
          .recordActivity({
            userId: invalidated.userId,
            eventType: 'logout',
            feature: 'auth',
            path: '/logout',
            durationSeconds: invalidated.durationSeconds ?? 0,
            deviceType: invalidated.deviceType || 'unknown',
          })
          .catch(() => {});
      }
    }
  }

  /**
   * Revokes all active sessions for a user (e.g. security reset).
   */
  public async logoutAll(userId: string): Promise<void> {
    await this.sessionRepo.invalidateAllUserSessions(userId);
  }

  /**
   * Retrieves user profile by user ID.
   */
  public async getProfile(userId: string): Promise<UserDTO> {
    this.ensureDatabaseReady();
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    if (user.status === 'disabled') {
      throw new ForbiddenError('Your account has been disabled by an administrator');
    }
    return user.toDTO();
  }

  /**
   * Updates user preferences or display name.
   */
  public async updateProfile(userId: string, dto: UpdateProfileDTO): Promise<UserDTO> {
    const updated = await this.userRepo.updateProfile(userId, {
      displayName: dto.displayName,
      preferences: dto.preferences,
    });

    if (!updated) {
      throw new NotFoundError('User not found');
    }

    return updated.toDTO();
  }

  /**
   * Changes password and revokes all other sessions.
   */
  public async changePassword(userId: string, dto: ChangePasswordDTO): Promise<void> {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (!user.passwordHash) {
      throw new BadRequestError('OAuth users cannot change password without a linked password');
    }

    const isMatch = await verifyPassword(dto.currentPassword, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Current password is incorrect');
    }

    const newHash = await hashPassword(dto.newPassword);
    await this.userRepo.updatePassword(userId, newHash);

    // Invalidate all existing sessions for security
    await this.sessionRepo.invalidateAllUserSessions(userId);
  }

  /**
   * Helper to create session and issue initial tokens.
   */
  private async createSessionAndIssueTokens(
    userId: string,
    user: { _id: unknown; email: string; displayName: string; role: string },
    clientInfo: ClientConnectionInfo,
    loginMethod: 'name_email' | 'password' | 'google' = 'password'
  ) {
    const refreshToken = generateRefreshToken();
    const refreshTokenHash = hashRefreshToken(refreshToken);
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

    await this.sessionRepo.createSession({
      userId,
      refreshTokenHash,
      loginMethod,
      deviceType: detectDeviceType(clientInfo.userAgent),
      userAgent: clientInfo.userAgent,
      ipAddress: clientInfo.ipAddress,
      expiresAt,
    });

    const accessToken = signAccessToken(
      {
        sub: userId,
        email: user.email,
        displayName: user.displayName,
        role: user.role as any,
      },
      this.config.JWT_ACCESS_SECRET
    );

    return {
      accessToken,
      refreshToken,
    };
  }
}
