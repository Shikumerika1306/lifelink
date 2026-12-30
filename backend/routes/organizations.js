import express from 'express';
import Organization from '../models/Organization.js';
import BloodRequest from '../models/BloodRequest.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/public', async (_req, res, next) => {
  try {
    const organizations = await Organization.find({ verificationStatus: 'verified' })
      .select('organizationName organizationType services city events verificationStatus')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ organizations });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, requireRole('organization'), async (req, res, next) => {
  try {
    const organization = await Organization.findOne({ user: req.user._id }).lean();
    if (!organization) {
      return res.status(404).json({ message: 'Organization profile not found' });
    }

    const requests = await BloodRequest.find({
      $or: [{ requester: req.user._id }, { city: new RegExp(`^${organization.city}$`, 'i') }],
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.json({ organization, requests });
  } catch (err) {
    next(err);
  }
});

router.patch('/me', requireAuth, requireRole('organization'), async (req, res, next) => {
  try {
    const allowedFields = [
      'organizationName',
      'headOfOrganization',
      'organizationType',
      'services',
      'phone',
      'city',
      'address',
    ];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const organization = await Organization.findOneAndUpdate(
      { user: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!organization) {
      return res.status(404).json({ message: 'Organization profile not found' });
    }

    res.json({ organization });
  } catch (err) {
    next(err);
  }
});

router.post('/me/events', requireAuth, requireRole('organization'), async (req, res, next) => {
  try {
    const { title, date, location, description = '' } = req.body;
    if (!title || !date || !location) {
      return res.status(400).json({ message: 'Event title, date, and location are required' });
    }

    const organization = await Organization.findOne({ user: req.user._id });
    if (!organization) {
      return res.status(404).json({ message: 'Organization profile not found' });
    }

    organization.events.push({ title, date, location, description });
    await organization.save();

    res.status(201).json({ events: organization.events });
  } catch (err) {
    next(err);
  }
});

router.delete('/me/events/:eventId', requireAuth, requireRole('organization'), async (req, res, next) => {
  try {
    const organization = await Organization.findOne({ user: req.user._id });
    if (!organization) {
      return res.status(404).json({ message: 'Organization profile not found' });
    }

    organization.events = organization.events.filter(
      (ev) => ev._id.toString() !== req.params.eventId
    );
    await organization.save();

    res.json({ events: organization.events });
  } catch (err) {
    next(err);
  }
});

export default router;
