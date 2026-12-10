/**
 * Automated Test Suite for PocketWise Quick Sign-In (PQSI)
 * 
 * Verifies:
 * - Code validation rules (min 5, max 16, exact preservation, rejection of invalid/empty)
 * - HMAC-SHA256 lookup hash generation and case-sensitivity
 * - Salted bcrypt hash generation and verification
 * - Rejection of tampered / mismatched codes
 * - Schema integration and field existence
 * 
 * Run with:
 *   node src/scripts/test-pqsi.js
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const assert = require('assert');
const {
  validatePocketwiseCode,
  generatePqsiLookupHash,
  generatePqsiCodeHash,
  verifyPqsiCode
} = require('../utils/pqsi');

async function runTests() {
  console.log('--- Starting PQSI Verification Suite ---\n');

  let passed = 0;
  let failed = 0;

  function test(name, fn) {
    try {
      fn();
      console.log(`[PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`[FAIL] ${name}: ${err.message}`);
      failed++;
    }
  }

  async function asyncTest(name, fn) {
    try {
      await fn();
      console.log(`[PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`[FAIL] ${name}: ${err.message}`);
      failed++;
    }
  }

  // 1. Validation Tests
  test('Rejects empty or non-string codes', () => {
    assert.strictEqual(validatePocketwiseCode('').valid, false);
    assert.strictEqual(validatePocketwiseCode(null).valid, false);
    assert.strictEqual(validatePocketwiseCode(undefined).valid, false);
    assert.strictEqual(validatePocketwiseCode(12345).valid, false);
  });

  test('Rejects codes shorter than 5 characters', () => {
    assert.strictEqual(validatePocketwiseCode('1234').valid, false);
    assert.strictEqual(validatePocketwiseCode('a').valid, false);
  });

  test('Rejects codes longer than 16 characters', () => {
    assert.strictEqual(validatePocketwiseCode('12345678901234567').valid, false); // 17 chars
  });

  test('Accepts valid codes between 5 and 16 characters', () => {
    assert.strictEqual(validatePocketwiseCode('12345').valid, true);
    assert.strictEqual(validatePocketwiseCode('PocketWise2026').valid, true);
    assert.strictEqual(validatePocketwiseCode('1234567890123456').valid, true); // 16 chars
  });

  test('Preserves case-sensitivity in validation and hashing', () => {
    const codeA = 'Code_Alpha';
    const codeB = 'code_alpha';
    const hashA = generatePqsiLookupHash(codeA);
    const hashB = generatePqsiLookupHash(codeB);
    assert.notStrictEqual(hashA, hashB, 'Lookup hashes must differ when letter casing differs');
  });

  test('HMAC lookup hash is deterministic for exact same code', () => {
    const code = 'SecretCode99!';
    const hash1 = generatePqsiLookupHash(code);
    const hash2 = generatePqsiLookupHash(code);
    assert.strictEqual(hash1, hash2, 'Lookup hash must be deterministic for identical string input');
  });

  // 2. Cryptographic Security Tests
  await asyncTest('Bcrypt hashing and verification works correctly', async () => {
    const code = 'MyPqsiCode2026';
    const hash = await generatePqsiCodeHash(code);
    assert.strictEqual(typeof hash, 'string');
    assert(hash.startsWith('$2'), 'Must be a valid bcrypt hash');

    const isValid = await verifyPqsiCode(code, hash);
    assert.strictEqual(isValid, true, 'Original code must verify against bcrypt hash');

    const isInvalid = await verifyPqsiCode('WrongCode2026', hash);
    assert.strictEqual(isInvalid, false, 'Incorrect code must fail verification');

    const isWrongCase = await verifyPqsiCode('mypqsicode2026', hash);
    assert.strictEqual(isWrongCase, false, 'Casing mismatch must fail verification');
  });

  // 3. User Model Schema Field Check
  test('User schema defines required PQSI fields and sparse index', () => {
    const User = require('../models/User');
    const paths = User.schema.paths;

    assert(paths.pqsiLookupHash, 'User model must have pqsiLookupHash field');
    assert.strictEqual(paths.pqsiLookupHash.options.select, false, 'pqsiLookupHash must have select: false');

    assert(paths.pqsiCodeHash, 'User model must have pqsiCodeHash field');
    assert.strictEqual(paths.pqsiCodeHash.options.select, false, 'pqsiCodeHash must have select: false');

    assert(paths.pqsiEnabled, 'User model must have pqsiEnabled field');
    assert.strictEqual(paths.pqsiEnabled.options.default, false, 'pqsiEnabled must default to false');

    const indexes = User.schema.indexes();
    const hasPqsiIndex = indexes.some(([fields, options]) => fields.pqsiLookupHash === 1 && options.unique && options.sparse);
    assert(hasPqsiIndex, 'User schema must have a sparse unique index on pqsiLookupHash');
  });

  console.log(`\n--- Test Results: ${passed} passed, ${failed} failed ---`);
  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
