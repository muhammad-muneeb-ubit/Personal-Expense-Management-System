const express = require('express');
const User = require('../models/User');
const { validatePocketwiseCode, generatePqsiLookupHash, generatePqsiCodeHash } = require('../utils/pqsi');
const router = express.Router();
router.patch('/profile', async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim(); const currency = String(req.body.currency || 'PKR');
    if (name.length < 2 || name.length > 70) return res.status(400).json({ message: 'Name must be between 2 and 70 characters.' });
    if (!['PKR', 'USD', 'EUR', 'GBP'].includes(currency)) return res.status(400).json({ message: 'Unsupported currency.' });
    const user = await User.findByIdAndUpdate(req.user._id, { name, currency }, { new: true });
    res.json({ user: { id: user._id, name: user.name, email: user.email, currency: user.currency, emailVerified: Boolean(user.emailVerifiedAt) } });
  } catch (e) { next(e); }
});

router.get('/pqsi-status', async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('pqsiEnabled');
    res.json({ enabled: Boolean(user?.pqsiEnabled) });
  } catch (e) { next(e); }
});

router.patch('/pocketwise-code', async (req, res, next) => {
  try {
    const code = req.body.code;
    const confirmCode = req.body.confirmCode;

    if (code !== confirmCode) {
      return res.status(400).json({ message: 'PocketWise Codes do not match.' });
    }

    const validation = validatePocketwiseCode(code);
    if (!validation.valid) {
      return res.status(400).json({ message: validation.message });
    }

    const pqsiLookupHash = generatePqsiLookupHash(code);
    const existingUser = await User.findOne({
      pqsiLookupHash,
      _id: { $ne: req.user._id }
    });

    if (existingUser) {
      return res.status(409).json({ message: 'This PocketWise Code is already taken. Please choose another.' });
    }

    const pqsiCodeHash = await generatePqsiCodeHash(code);

    await User.findByIdAndUpdate(req.user._id, {
      pqsiLookupHash,
      pqsiCodeHash,
      pqsiEnabled: true
    });

    res.json({ message: 'PocketWise Code updated successfully.', enabled: true });
  } catch (e) {
    if (e.code === 11000) {
      return res.status(409).json({ message: 'This PocketWise Code is already taken. Please choose another.' });
    }
    next(e);
  }
});
module.exports = router;
