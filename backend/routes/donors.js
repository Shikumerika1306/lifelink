import express from 'express';
import Donor from '../models/Donor.js';
import BloodRequest from '../models/BloodRequest.js';
import DonationHistory from '../models/DonationHistory.js';
import Notification from '../models/Notification.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { getCompatibleDonorGroups, CLINICAL_DISCLAIMER } from '../utils/bloodCompatibility.js';

const router = express.Router();

/**
 * Public donor search — returns ONLY consented, non-sensitive public fields.
 * Never exposes medicalNotes, eligibilityInfo, email, phone, or street address.
 */
router.get('/search', async (req, res, next) => {
  try {
    const {
      bloodGroup = '',
      location = '',
      city = '',
      state = '',
      pinCode = '',
      available = '',
      includeCompatible = 'false',
      page = '1',
      limit = '9',
    } = req.query;

    const filter = { consentToShare: true };

    if (bloodGroup) {
      if (includeCompatible === 'true') {
        const compatible = getCompatibleDonorGroups(bloodGroup);
        filter.bloodGroup = compatible.length ? { $in: compatible } : bloodGroup;
      } else {
        filter.bloodGroup = bloodGroup;
      }
    }

    const searchLocation = (city || location).trim();
    if (searchLocation) {
      const regex = new RegExp(searchLocation.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ city: regex }, { state: regex }, { pinCode: regex }];
    }

    if (state.trim()) {
      filter.state = new RegExp(state.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }

    if (pinCode.trim()) {
      filter.pinCode = new RegExp(pinCode.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }

    if (available === 'true') {
      filter.isAvailable = true;
    } else if (available === 'false') {
      filter.isAvailable = false;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(24, Math.max(1, parseInt(limit, 10) || 9));
    const skip = (pageNum - 1) * limitNum;

    const [donors, total] = await Promise.all([
      Donor.find(filter)
        .select('fullName bloodGroup city state isAvailable isVerified lastDonationMonth lastDonationYear createdAt')
        .sort({ isAvailable: -1, isVerified: -1, createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Donor.countDocuments(filter),
    ]);

    res.json({
      donors,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
      disclaimer: CLINICAL_DISCLAIMER,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, requireRole('donor'), async (req, res, next) => {
  try {
    const donor = await Donor.findOne({ user: req.user._id }).lean();
    if (!donor) {
      return res.status(404).json({ message: 'Donor profile not found' });
    }

    const [history, incomingRequests] = await Promise.all([
      DonationHistory.find({ donor: donor._id }).sort({ donationDate: -1 }).lean(),
      BloodRequest.find({ 'matchedDonors.donor': donor._id })
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    res.json({ donor, history, incomingRequests });
  } catch (err) {
    next(err);
  }
});

router.patch('/me', requireAuth, requireRole('donor'), async (req, res, next) => {
  try {
    const allowedFields = [
      'isAvailable',
      'city',
      'state',
      'pinCode',
      'address',
      'phone',
      'lastDonationMonth',
      'lastDonationYear',
      'consentToShare',
    ];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const donor = await Donor.findOneAndUpdate(
      { user: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!donor) {
      return res.status(404).json({ message: 'Donor profile not found' });
    }

    res.json({ donor });
  } catch (err) {
    next(err);
  }
});

router.post('/me/history', requireAuth, requireRole('donor'), async (req, res, next) => {
  try {
    const donor = await Donor.findOne({ user: req.user._id });
    if (!donor) {
      return res.status(404).json({ message: 'Donor profile not found' });
    }

    const { donationDate, hospitalOrCenter, city, units = 1, notes = '' } = req.body;
    if (!donationDate || !hospitalOrCenter || !city) {
      return res.status(400).json({ message: 'Donation date, center, and city are required' });
    }

    const entry = await DonationHistory.create({
      donor: donor._id,
      donationDate,
      hospitalOrCenter,
      city,
      units,
      notes,
    });

    res.status(201).json({ entry });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/requests/:requestId/respond',
  requireAuth,
  requireRole('donor'),
  async (req, res, next) => {
    try {
      const { response } = req.body;
      if (!['accepted', 'rejected'].includes(response)) {
        return res.status(400).json({ message: 'Response must be accepted or rejected' });
      }

      const donor = await Donor.findOne({ user: req.user._id });
      if (!donor) {
        return res.status(404).json({ message: 'Donor profile not found' });
      }

      const bloodRequest = await BloodRequest.findById(req.params.requestId);
      if (!bloodRequest) {
        return res.status(404).json({ message: 'Blood request not found' });
      }

      const matchEntry = bloodRequest.matchedDonors.find(
        (m) => m.donor.toString() === donor._id.toString()
      );
      if (!matchEntry) {
        return res.status(403).json({ message: 'You are not matched to this request' });
      }

      matchEntry.status = response;
      matchEntry.respondedAt = new Date();
      if (response === 'accepted' && bloodRequest.status !== 'Fulfilled') {
        bloodRequest.status = 'Donor contacted';
      }
      await bloodRequest.save();

      await Notification.create({
        user: bloodRequest.requester,
        title: response === 'accepted' ? 'Donor Accepted Your Request' : 'Donor Response Update',
        message:
          response === 'accepted'
            ? `${donor.fullName} (${donor.bloodGroup}) accepted your blood request for ${bloodRequest.hospitalName}. Contact: ${donor.phone}.`
            : `A matched donor declined the request for ${bloodRequest.hospitalName}.`,
        type: 'match',
        relatedRequest: bloodRequest._id,
      });

      res.json({ bloodRequest });
    } catch (err) {
      next(err);
    }
  }
);

router.post('/:id/contact', requireAuth, async (req, res, next) => {
  try {
    const donor = await Donor.findById(req.params.id);
    if (!donor || !donor.consentToShare) {
      return res.status(404).json({ message: 'Donor not found or not available for contact' });
    }

    const { message = '' } = req.body;
    await Notification.create({
      user: donor.user,
      title: 'New Blood Assistance Inquiry',
      message: `${req.user.name} reached out regarding ${donor.bloodGroup} blood availability${
        message ? `: "${message}"` : '.'
      }`,
      type: 'request',
    });

    res.json({
      message: 'Your request notification has been sent to the donor.',
    });
  } catch (err) {
    next(err);
  }
});

export default router;
