const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const MIN_CODE_LENGTH = 5;
const MAX_CODE_LENGTH = 16;

/**
 * Validates a PocketWise Code according to specification:
 * - Must be a string
 * - Length between 5 and 16 characters
 * - Case-sensitive, exact string preserved (no auto-trim or casing)
 * - Non-empty
 */
function validatePocketwiseCode(code) {
  if (typeof code !== 'string') {
    return { valid: false, message: 'PocketWise Code must be a string.' };
  }
  if (code.length < MIN_CODE_LENGTH) {
    return { valid: false, message: `PocketWise Code must be at least ${MIN_CODE_LENGTH} characters.` };
  }
  if (code.length > MAX_CODE_LENGTH) {
    return { valid: false, message: `PocketWise Code must be at most ${MAX_CODE_LENGTH} characters.` };
  }
  return { valid: true };
}

function getHmacSecret() {
  const secret = process.env.PQSI_HMAC_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('PQSI_HMAC_SECRET is missing or too short. It must be at least 32 characters in production.');
    }
    // Fallback secret for local development if not yet populated
    return 'pocketwise_default_pqsi_hmac_secret_development_minimum_32_chars';
  }
  return secret;
}

/**
 * Generates an HMAC-SHA256 lookup digest using the server-side secret.
 * Used for efficient indexing and constant-time database lookup without plaintext storage.
 */
function generatePqsiLookupHash(code) {
  const secret = getHmacSecret();
  return crypto.createHmac('sha256', secret).update(code).digest('hex');
}

/**
 * Generates a salted bcrypt hash for double-layered code verification.
 */
async function generatePqsiCodeHash(code) {
  return bcrypt.hash(code, 12);
}

/**
 * Verifies a code against its bcrypt verification hash.
 */
async function verifyPqsiCode(code, hash) {
  if (!hash) return false;
  return bcrypt.compare(code, hash);
}

module.exports = {
  MIN_CODE_LENGTH,
  MAX_CODE_LENGTH,
  validatePocketwiseCode,
  generatePqsiLookupHash,
  generatePqsiCodeHash,
  verifyPqsiCode
};
