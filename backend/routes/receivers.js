import express from 'express';
import Receiver from '../models/Receiver.js';
import BloodRequest from '../models/BloodRequest.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/me', requireAuth, requireRole('receiver'), async (req, res, next) => {
  try {
    const receiver = await Receiver.findOne({ user: req.user._id }).lean();
    if (!receiver) {
      return res.status(404).json({ message: 'Receiver profile not found' });
    }

    const requests = await BloodRequest.find({ requester: req.user._id })
      .populate('matchedDonors.donor', 'fullName bloodGroup city isAvailable isVerified')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ receiver, requests });
  } catch (err) {
    next(err);
  }
});

router.patch('/me', requireAuth, requireRole('receiver'), async (req, res, next) => {
  try {
    const allowedFields = ['fullName', 'phone', 'city', 'state', 'address'];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const receiver = await Receiver.findOneAndUpdate(
      { user: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!receiver) {
      return res.status(404).json({ message: 'Receiver profile not found' });
    }

    res.json({ receiver });
  } catch (err) {
    next(err);
  }
});

export default router;
