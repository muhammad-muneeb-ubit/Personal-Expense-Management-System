/**
 * Administrative Utility: Rollback PQSI Database Schema
 * 
 * Usage:
 *   node src/scripts/rollback-pqsi.js
 * 
 * Actions:
 *   - Drops the pqsiLookupHash_1 index if it exists.
 *   - Unsets pqsiLookupHash, pqsiCodeHash, and pqsiEnabled from all User documents.
 *   - Leaves passwords, refresh sessions, and all other user data intact.
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

async function main() {
  try {
    await connectDB();

    console.log('Initiating PQSI rollback on database...');

    try {
      await User.collection.dropIndex('pqsiLookupHash_1');
      console.log('Dropped index: pqsiLookupHash_1');
    } catch (idxErr) {
      console.log('Index pqsiLookupHash_1 was not present or already dropped:', idxErr.message);
    }

    const result = await User.updateMany(
      {},
      {
        $unset: {
          pqsiLookupHash: '',
          pqsiCodeHash: '',
          pqsiEnabled: ''
        }
      }
    );

    console.log(`Unset PQSI fields across ${result.modifiedCount} user document(s).`);
    console.log('PQSI database rollback complete.');
  } catch (err) {
    console.error('Rollback Error:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

main();
