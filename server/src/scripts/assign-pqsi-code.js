/**
 * Administrative Utility: Assign PocketWise Code to Existing User
 * 
 * Usage:
 *   node src/scripts/assign-pqsi-code.js <user-email> <pocketwise-code>
 * 
 * Security:
 *   - Never stores plaintext code.
 *   - Generates HMAC-SHA256 lookup hash and bcrypt verification hash.
 *   - Atomically updates only pqsiLookupHash, pqsiCodeHash, and pqsiEnabled.
 *   - Preserves passwords, refresh sessions, and all unrelated user fields.
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const {
  validatePocketwiseCode,
  generatePqsiLookupHash,
  generatePqsiCodeHash
} = require('../utils/pqsi');

async function main() {
  const args = process.argv.slice(2);
  const email = (args[0] || '').trim().toLowerCase();
  const code = args[1];

  if (!email || !code) {
    console.error('Usage: node src/scripts/assign-pqsi-code.js <email> <pocketwise-code>');
    process.exit(1);
  }

  const validation = validatePocketwiseCode(code);
  if (!validation.valid) {
    console.error(`Validation Error: ${validation.message}`);
    process.exit(1);
  }

  try {
    await connectDB();

    const user = await User.findOne({ email });
    if (!user) {
      console.error(`Error: User with email "${email}" not found.`);
      process.exit(1);
    }

    const pqsiLookupHash = generatePqsiLookupHash(code);
    const existing = await User.findOne({
      pqsiLookupHash,
      _id: { $ne: user._id }
    });

    if (existing) {
      console.error('Error: This PocketWise Code is already in use by another account.');
      process.exit(1);
    }

    const pqsiCodeHash = await generatePqsiCodeHash(code);

    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          pqsiLookupHash,
          pqsiCodeHash,
          pqsiEnabled: true
        }
      }
    );

    console.log(`Successfully assigned PocketWise Code to user: ${email}`);
    console.log('Secure hashes stored. Unrelated user data remained untouched.');
  } catch (err) {
    if (err.code === 11000) {
      console.error('Error: This PocketWise Code is already assigned to another user (duplicate key).');
    } else {
      console.error('Database Error:', err.message);
    }
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

main();
