export interface EmailValidationResult {
  status: 'empty' | 'valid' | 'invalid';
  isValid: boolean;
  isGmail: boolean;
  message: string;
  suggestion?: string;
}

const DOMAIN_TYPOS: Record<string, string> = {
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

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  'tempmail.com',
  'guerrillamail.com',
  'yopmail.com',
  '10minutemail.com',
  'trashmail.com',
  'fakeinbox.com',
  'throwawaymail.com',
]);

/**
 * Validates an email address with strict Gmail rules, typo detection, and clear user feedback.
 */
export function validateEmailAddress(raw: string): EmailValidationResult {
  const value = raw.trim().toLowerCase();
  if (!value) {
    return { status: 'empty', isValid: false, isGmail: false, message: '' };
  }

  if (/\s/.test(value)) {
    return {
      status: 'invalid',
      isValid: false,
      isGmail: value.includes('gmail'),
      message: 'Invalid email ID: email addresses cannot contain spaces.',
    };
  }

  const parts = value.split('@');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return {
      status: 'invalid',
      isValid: false,
      isGmail: value.includes('gmail'),
      message: 'Invalid email ID: include a valid username and domain (e.g. name@gmail.com).',
    };
  }

  const [localPart, domain] = parts;
  const isGmailDomain = domain === 'gmail.com' || domain === 'googlemail.com';

  // Typo domain check (e.g., gmai.com, gmial.com, gmail.con)
  const suggestedDomain = DOMAIN_TYPOS[domain];
  if (suggestedDomain) {
    const suggestion = `${localPart}@${suggestedDomain}`;
    return {
      status: 'invalid',
      isValid: false,
      isGmail: suggestedDomain === 'gmail.com' || suggestedDomain === 'googlemail.com',
      message: `Invalid email ID — did you mean ${suggestion}?`,
      suggestion,
    };
  }

  // Basic structural validation for local part and domain
  if (
    localPart.startsWith('.') ||
    localPart.endsWith('.') ||
    localPart.includes('..') ||
    domain.startsWith('.') ||
    domain.endsWith('.') ||
    domain.includes('..')
  ) {
    return {
      status: 'invalid',
      isValid: false,
      isGmail: isGmailDomain,
      message: isGmailDomain
        ? 'Invalid Gmail ID: dots cannot be consecutive or at the start/end.'
        : 'Invalid email ID: check dot placement before or after @.',
    };
  }

  const domainLabels = domain.split('.');
  const tld = domainLabels[domainLabels.length - 1] || '';
  if (
    domainLabels.length < 2 ||
    domainLabels.some((lbl) => !/^[a-z0-9-]+$/i.test(lbl) || lbl.startsWith('-') || lbl.endsWith('-')) ||
    !/^[a-z]{2,24}$/i.test(tld)
  ) {
    return {
      status: 'invalid',
      isValid: false,
      isGmail: isGmailDomain || domain.startsWith('gmail'),
      message: 'Invalid email ID: please enter a complete domain (e.g. @gmail.com).',
    };
  }

  if (DISPOSABLE_DOMAINS.has(domain)) {
    return {
      status: 'invalid',
      isValid: false,
      isGmail: false,
      message: 'Invalid email ID: temporary or disposable emails are not supported.',
    };
  }

  if (isGmailDomain) {
    // Strip +tag alias to validate the base Gmail username (6-30 chars, [a-z0-9.])
    const baseUser = localPart.split('+')[0];
    if (
      baseUser.length < 6 ||
      baseUser.length > 30 ||
      !/^[a-z0-9.]+$/.test(baseUser) ||
      baseUser.startsWith('.') ||
      baseUser.endsWith('.') ||
      baseUser.includes('..')
    ) {
      return {
        status: 'invalid',
        isValid: false,
        isGmail: true,
        message: 'Invalid Gmail ID: Gmail usernames must be 6–30 characters using letters, numbers, or dots (.).',
      };
    }

    if (localPart.includes('+')) {
      const alias = localPart.slice(localPart.indexOf('+') + 1);
      if (!alias || !/^[a-z0-9._-]+$/.test(alias)) {
        return {
          status: 'invalid',
          isValid: false,
          isGmail: true,
          message: 'Invalid Gmail ID: check the +alias tag formatting.',
        };
      }
    }

    return {
      status: 'valid',
      isValid: true,
      isGmail: true,
      message: 'Valid Gmail ID',
    };
  }

  // Standard RFC-safe email pattern for non-Gmail domains
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(localPart)) {
    return {
      status: 'invalid',
      isValid: false,
      isGmail: false,
      message: 'Invalid email ID: username contains unsupported characters.',
    };
  }

  return {
    status: 'valid',
    isValid: true,
    isGmail: false,
    message: 'Valid email ID',
  };
}
