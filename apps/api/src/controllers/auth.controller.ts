import { Request, Response, NextFunction } from 'express';
import { CookieOptions } from 'express';
import { ApiConfig } from '@ai-gurukul/config';
import {
  ChangePasswordDTO,
  LoginRequestDTO,
  RegisterRequestDTO,
  ServiceUnavailableError,
  SimpleLoginRequestDTO,
  UpdateProfileDTO,
} from '@ai-gurukul/types';
import { AuthService } from '../services/auth.service.js';
import { verifyAccessToken } from '../utils/crypto.util.js';

export class AuthController {
  private readonly authService: AuthService;
  private readonly config: ApiConfig;

  constructor(authService: AuthService, config: ApiConfig) {
    this.authService = authService;
    this.config = config;
  }

  private getCookieOptions(maxAgeMs: number, req?: Request): CookieOptions {
    const isHttps = Boolean(req?.secure || req?.headers?.['x-forwarded-proto'] === 'https');
    const isProd = this.config.NODE_ENV === 'production';
    return {
      httpOnly: true,
      secure: isProd && isHttps,
      sameSite: isProd && isHttps ? 'none' : 'lax',
      path: '/',
      maxAge: maxAgeMs,
    };
  }

  private setAuthCookies(
    res: Response,
    tokens: { accessToken: string; refreshToken: string },
    req?: Request
  ): void {
    // 15 minutes access token cookie
    res.cookie('access_token', tokens.accessToken, this.getCookieOptions(15 * 60 * 1000, req));
    // 7 days refresh token cookie
    res.cookie(
      'refresh_token',
      tokens.refreshToken,
      this.getCookieOptions(7 * 24 * 60 * 60 * 1000, req)
    );
  }

  private clearAuthCookies(res: Response, req?: Request): void {
    const isHttps = Boolean(req?.secure || req?.headers?.['x-forwarded-proto'] === 'https');
    const isProd = this.config.NODE_ENV === 'production';
    const clearOptions: CookieOptions = {
      httpOnly: true,
      secure: isProd && isHttps,
      sameSite: isProd && isHttps ? 'none' : 'lax',
      path: '/',
    };
    res.clearCookie('access_token', clearOptions);
    res.clearCookie('refresh_token', clearOptions);
  }

  public register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto = req.body as RegisterRequestDTO;
      const clientInfo = {
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      };

      const result = await this.authService.register(dto, clientInfo);

      if (result.tokens) {
        this.setAuthCookies(res, result.tokens, req);
      }

      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  };

  public quickLogin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto = req.body as SimpleLoginRequestDTO;
      const clientInfo = {
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      };

      const result = await this.authService.quickLogin(dto, clientInfo);

      if (result.tokens) {
        this.setAuthCookies(res, result.tokens, req);
      }

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  };

  public login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto = req.body as LoginRequestDTO;
      const clientInfo = {
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      };

      const result = await this.authService.login(dto, clientInfo);

      if (result.tokens) {
        this.setAuthCookies(res, result.tokens, req);
      }

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  };

  public getGoogleConfig = (_req: Request, res: Response): void => {
    const clientId = this.config.GOOGLE_CLIENT_ID?.trim() || null;
    res.status(200).json({
      success: true,
      data: {
        enabled: Boolean(clientId),
        clientId,
      },
    });
  };

  public googleLogin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { idToken } = req.body as { idToken: string };
      const clientInfo = {
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      };

      const result = await this.authService.googleLogin(idToken, clientInfo);

      if (result.tokens) {
        this.setAuthCookies(res, result.tokens, req);
      }

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  };

  public refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const refreshToken = req.cookies?.refresh_token || req.body?.refreshToken;
      const clientInfo = {
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      };

      const result = await this.authService.refreshSession(refreshToken, clientInfo);

      if (result.tokens) {
        this.setAuthCookies(res, result.tokens, req);
      }

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  };

  public logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const refreshToken = req.cookies?.refresh_token || req.body?.refreshToken;
      await this.authService.logout(refreshToken);
      this.clearAuthCookies(res, req);

      res.status(200).json({
        success: true,
        data: { message: 'Logged out successfully' },
      });
    } catch (err) {
      next(err);
    }
  };

  public getSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;
      let accessToken: string | undefined;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        accessToken = authHeader.substring(7).trim();
      } else if (req.cookies?.access_token) {
        accessToken = req.cookies.access_token;
      }

      if (accessToken) {
        try {
          const payload = verifyAccessToken(accessToken, this.config.JWT_ACCESS_SECRET);
          const profile = await this.authService.getProfile(payload.sub);
          res.status(200).json({
            success: true,
            data: { authenticated: true, user: profile },
          });
          return;
        } catch (err) {
          if (err instanceof ServiceUnavailableError) {
            return next(err);
          }
          // Access token expired/invalid — fall through to refresh token check
        }
      }

      const refreshToken = req.cookies?.refresh_token;
      if (typeof refreshToken === 'string' && refreshToken.trim()) {
        try {
          const refreshed = await this.authService.refreshSession(refreshToken, {
            ipAddress: req.ip,
            userAgent: req.headers['user-agent'],
          });
          if (refreshed.tokens) {
            this.setAuthCookies(res, refreshed.tokens, req);
          }
          res.status(200).json({
            success: true,
            data: {
              authenticated: true,
              user: refreshed.user,
              accessToken: refreshed.tokens?.accessToken,
            },
          });
          return;
        } catch (err) {
          if (err instanceof ServiceUnavailableError) {
            return next(err);
          }
        }
      }

      if (req.cookies?.access_token || req.cookies?.refresh_token) {
        this.clearAuthCookies(res, req);
      }

      res.status(200).json({
        success: true,
        data: { authenticated: false, user: null },
      });
    } catch (err) {
      next(err);
    }
  };

  public getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.sub;
      const profile = await this.authService.getProfile(userId);

      res.status(200).json({
        success: true,
        data: { user: profile },
      });
    } catch (err) {
      next(err);
    }
  };

  public updateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.sub;
      const dto = req.body as UpdateProfileDTO;
      const updated = await this.authService.updateProfile(userId, dto);

      res.status(200).json({
        success: true,
        data: { user: updated },
      });
    } catch (err) {
      next(err);
    }
  };

  public changePassword = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user!.sub;
      const dto = req.body as ChangePasswordDTO;
      await this.authService.changePassword(userId, dto);
      this.clearAuthCookies(res, req);

      res.status(200).json({
        success: true,
        data: { message: 'Password changed successfully. Please log in again.' },
      });
    } catch (err) {
      next(err);
    }
  };
}
