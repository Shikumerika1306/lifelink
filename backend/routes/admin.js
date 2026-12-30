import express from 'express';
import User from '../models/User.js';
import Donor from '../models/Donor.js';
import Receiver from '../models/Receiver.js';
import Organization from '../models/Organization.js';
import BloodRequest, { REQUEST_STATUSES } from '../models/BloodRequest.js';
import Notification from '../models/Notification.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth, requireRole('admin'));

router.get('/stats', async (_req, res, next) => {
  try {
    const [
      totalUsers,
      totalDonors,
      totalReceivers,
      totalOrganizations,
      pendingOrganizations,
      totalRequests,
      activeRequests,
    ] = await Promise.all([
      User.countDocuments(),
      Donor.countDocuments(),
      Receiver.countDocuments(),
      Organization.countDocuments(),
      Organization.countDocuments({ verificationStatus: 'pending' }),
      BloodRequest.countDocuments(),
      BloodRequest.countDocuments({ status: { $in: ['Pending', 'Searching', 'Donor contacted'] } }),
    ]);

    res.json({
      stats: {
        totalUsers,
        totalDonors,
        totalReceivers,
        totalOrganizations,
        pendingOrganizations,
        totalRequests,
        activeRequests,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/organizations', async (req, res, next) => {
  try {
    const filter = req.query.status ? { verificationStatus: req.query.status } : {};
    const organizations = await Organization.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ organizations });
  } catch (err) {
    next(err);
  }
});

router.patch('/organizations/:id/verify', async (req, res, next) => {
  try {
    const { status, notes = '' } = req.body;
    if (!['verified', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ message: 'Invalid verification status' });
    }

    const organization = await Organization.findByIdAndUpdate(
      req.params.id,
      { $set: { verificationStatus: status, verificationNotes: notes } },
      { new: true }
    );

    if (!organization) {
      return res.status(404).json({ message: 'Organization not found' });
    }

    await Notification.create({
      user: organization.user,
      title: `Organization Verification: ${status.toUpperCase()}`,
      message:
        status === 'verified'
          ? 'Congratulations! Your organization has been verified by an administrator.'
          : `Your organization verification status was updated to "${status}". ${notes}`,
      type: 'verification',
    });

    res.json({ organization });
  } catch (err) {
    next(err);
  }
});

router.get('/users', async (_req, res, next) => {
  try {
    const users = await User.find()
      .select('name email role phone isActive createdAt')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/:id/status', async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { isActive: Boolean(isActive) } },
      { new: true }
    ).select('name email role isActive');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.get('/requests', async (_req, res, next) => {
  try {
    const requests = await BloodRequest.find()
      .populate('requester', 'name email role')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ requests });
  } catch (err) {
    next(err);
  }
});

router.patch('/requests/:id', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!REQUEST_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid request status' });
    }
    const request = await BloodRequest.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    );
    if (!request) {
      return res.status(404).json({ message: 'Blood request not found' });
    }
    res.json({ request });
  } catch (err) {
    next(err);
  }
});

export default router;
