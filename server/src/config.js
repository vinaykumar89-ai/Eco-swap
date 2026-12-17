import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const rawDomains =
  process.env.ALLOWED_COLLEGE_DOMAINS || '.edu,.ac.in,.edu.in,.campus.edu';

export const config = {
  port: Number(process.env.PORT) || 5000,
  jwtSecret:
    process.env.JWT_SECRET || 'ecoswap-campus-marketplace-dev-secret-key',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  startingCredits: Number(process.env.STARTING_CREDITS) || 500,
  adminUsername: process.env.ADMIN_USERNAME || 'admin',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@123',
  allowedCollegeDomains: rawDomains
    .split(',')
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean),
  cookieName: 'ecoswap_token',
  categories: ['Books', 'Electronics', 'Lab Equipment', 'Bundles'],
  listingTypes: ['buy', 'swap', 'donate'],
  conditions: ['New', 'Like New', 'Good', 'Fair'],
};

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export function validateCollegeEmail(email) {
  if (typeof email !== 'string' || !email.trim()) {
    return { valid: false, message: 'College email is required.' };
  }
  const normalized = email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(normalized)) {
    return { valid: false, message: 'Please enter a valid email address.' };
  }
  const domain = normalized.split('@')[1];
  const allowed = config.allowedCollegeDomains.some((pattern) => {
    if (pattern.startsWith('.')) {
      return domain.endsWith(pattern) && domain.length > pattern.length;
    }
    return domain === pattern || domain.endsWith(`.${pattern}`);
  });

  if (!allowed) {
    return {
      valid: false,
      message: 'Only college email addresses are allowed',
    };
  }

  return { valid: true, email: normalized };
}

export function isValidEmailFormat(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}
