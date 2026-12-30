import express from 'express';
import BloodRequest, { REQUEST_STATUSES } from '../models/BloodRequest.js';
import Donor from '../models/Donor.js';
import Notification from '../models/Notification.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { bloodRequestSchema, validateBody } from '../validation/schemas.js';
import { getCompatibleDonorGroups, CLINICAL_DISCLAIMER } from '../utils/bloodCompatibility.js';

const router = express.Router();

router.post(
  '/',
  requireAuth,
  requireRole('receiver', 'organization', 'admin'),
  validateBody(bloodRequestSchema),
  async (req, res, next) => {
    try {
      const compatibleGroups = getCompatibleDonorGroups(req.body.bloodGroup);
      const cityRegex = new RegExp(req.body.city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

      // Find compatible available donors, prioritizing the requested city
      const cityDonors = await Donor.find({
        bloodGroup: { $in: compatibleGroups },
        isAvailable: true,
        consentToShare: true,
        city: cityRegex,
      })
        .limit(10)
        .lean();

      let matchedDonorDocs = cityDonors;
      if (matchedDonorDocs.length === 0) {
        matchedDonorDocs = await Donor.find({
          bloodGroup: { $in: compatibleGroups },
          isAvailable: true,
          consentToShare: true,
        })
          .limit(10)
          .lean();
      }

      const matchedDonors = matchedDonorDocs.map((d) => ({
        donor: d._id,
        status: 'pending',
        contactedAt: new Date(),
      }));

      const bloodRequest = await BloodRequest.create({
        ...req.body,
        requester: req.user._id,
        requesterRole: req.user.role,
        status: matchedDonors.length > 0 ? 'Searching' : 'Pending',
        matchedDonors,
      });

      // Notify matched donors
      if (matchedDonorDocs.length > 0) {
        const notifications = matchedDonorDocs.map((d) => ({
          user: d.user,
          title: `Urgent ${req.body.bloodGroup} Blood Request in ${req.body.city}`,
          message: `${req.body.unitsRequired} unit(s) needed at ${req.body.hospitalName} (${req.body.priority} priority). Please respond from your Donor Dashboard.`,
          type: 'request',
          relatedRequest: bloodRequest._id,
        }));
        await Notification.insertMany(notifications);
      }

      res.status(201).json({
        bloodRequest,
        matchedCount: matchedDonors.length,
        disclaimer: CLINICAL_DISCLAIMER,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { requester: req.user._id };
    const requests = await BloodRequest.find(filter)
      .populate('matchedDonors.donor', 'fullName bloodGroup city isAvailable isVerified')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ requests, disclaimer: CLINICAL_DISCLAIMER });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/matches', requireAuth, async (req, res, next) => {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Blood request not found' });
    }

    if (
      req.user.role !== 'admin' &&
      request.requester.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const compatibleGroups = getCompatibleDonorGroups(request.bloodGroup);
    const cityRegex = new RegExp(request.city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    const donors = await Donor.find({
      bloodGroup: { $in: compatibleGroups },
      isAvailable: true,
      consentToShare: true,
    })
      .select('fullName bloodGroup city state isAvailable isVerified')
      .lean();

    const sorted = donors.sort((a, b) => {
      const aCity = cityRegex.test(a.city) ? 0 : 1;
      const bCity = cityRegex.test(b.city) ? 0 : 1;
      return aCity - bCity;
    });

    res.json({
      compatibleGroups,
      donors: sorted,
      disclaimer: CLINICAL_DISCLAIMER,
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', requireAuth, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!REQUEST_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid request status' });
    }

    const request = await BloodRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Blood request not found' });
    }

    if (
      req.user.role !== 'admin' &&
      request.requester.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    request.status = status;
    await request.save();
    res.json({ bloodRequest: request });
  } catch (err) {
    next(err);
  }
});

export default router;
