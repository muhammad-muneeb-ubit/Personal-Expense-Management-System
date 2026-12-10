/**
 * Administrative Utility: Generate PQSI Database Hashes for MongoDB Compass / Atlas
 * 
 * Usage:
 *   node src/scripts/generate-pqsi-hashes.js <pocketwise-code>
 * 
 * Output:
 *   Prints the exact secure MongoDB update object to paste into MongoDB Compass or mongosh.
 *   Plaintext code is NEVER stored.
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const {
  validatePocketwiseCode,
  generatePqsiLookupHash,
  generatePqsiCodeHash
} = require('../utils/pqsi');

async function main() {
  const code = process.argv[2];

  if (!code) {
    console.error('Usage: node src/scripts/generate-pqsi-hashes.js <pocketwise-code>');
    process.exit(1);
  }

  const validation = validatePocketwiseCode(code);
  if (!validation.valid) {
    console.error(`Validation Error: ${validation.message}`);
    process.exit(1);
  }

  const pqsiLookupHash = generatePqsiLookupHash(code);
  const pqsiCodeHash = await generatePqsiCodeHash(code);

  const mongoUpdate = {
    $set: {
      pqsiLookupHash,
      pqsiCodeHash,
      pqsiEnabled: true
    }
  };

  console.log('\n--- Secure MongoDB Update Object ---');
  console.log('Paste this into MongoDB Compass or run in mongosh:\n');
  console.log(`db.users.updateOne(\n  { email: "user@example.com" },\n  ${JSON.stringify(mongoUpdate, null, 2)}\n);`);
  console.log('\n-----------------------------------');
}

main();
