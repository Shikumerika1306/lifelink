import express from 'express';
import bcrypt from 'bcrypt';
import User from '../models/User.js';
import Donor from '../models/Donor.js';
import Receiver from '../models/Receiver.js';
import Organization from '../models/Organization.js';
import Notification from '../models/Notification.js';
import { signToken, requireAuth } from '../middleware/auth.js';
import { uploadOrgDocs } from '../middleware/upload.js';
import {
  donorRegisterSchema,
  receiverRegisterSchema,
  organizationRegisterSchema,
  loginSchema,
  validateBody,
} from '../validation/schemas.js';

const router = express.Router();
const SALT_ROUNDS = 12;

router.post('/register/donor', validateBody(donorRegisterSchema), async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      password,
      phone,
      age,
      dateOfBirth,
      address,
      city,
      state,
      pinCode,
      bloodGroup,
      lastDonationMonth,
      lastDonationYear,
      isAvailable,
      medicalNotes,
      eligibilityInfo,
      consentToShare,
      termsAccepted,
    } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({
      name: fullName,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'donor',
      phone,
    });

    const donor = await Donor.create({
      user: user._id,
      fullName,
      age: age || null,
      dateOfBirth: dateOfBirth || null,
      bloodGroup,
      phone,
      address,
      city,
      state: state || '',
      pinCode: pinCode || '',
      lastDonationMonth: lastDonationMonth || '',
      lastDonationYear: lastDonationYear || null,
      isAvailable: isAvailable !== undefined ? isAvailable : true,
      medicalNotes: medicalNotes || '',
      eligibilityInfo: eligibilityInfo || {},
      consentToShare: consentToShare !== undefined ? consentToShare : true,
      termsAccepted,
    });

    await Notification.create({
      user: user._id,
      title: 'Welcome to the Blood Donation Platform',
      message:
        'Thank you for registering as a donor. Your profile is active. Final donation eligibility is always confirmed by qualified healthcare professionals at the donation center.',
      type: 'system',
    });

    const token = signToken(user);
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      profile: {
        id: donor._id,
        fullName: donor.fullName,
        bloodGroup: donor.bloodGroup,
        city: donor.city,
        isAvailable: donor.isAvailable,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/register/receiver', validateBody(receiverRegisterSchema), async (req, res, next) => {
  try {
    const { fullName, email, password, phone, age, dateOfBirth, city, state, address } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({
      name: fullName,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'receiver',
      phone,
    });

    const receiver = await Receiver.create({
      user: user._id,
      fullName,
      age: age || null,
      dateOfBirth: dateOfBirth || null,
      phone,
      city,
      state: state || '',
      address,
    });

    await Notification.create({
      user: user._id,
      title: 'Receiver Account Created',
      message: 'You can now create blood requests and connect with compatible donors in your area.',
      type: 'system',
    });

    const token = signToken(user);
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      profile: receiver,
    });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/register/organization',
  uploadOrgDocs.array('documents', 5),
  validateBody(organizationRegisterSchema),
  async (req, res, next) => {
    try {
      const {
        organizationName,
        headOfOrganization,
        organizationType,
        services,
        email,
        password,
        phone,
        city,
        address,
      } = req.body;

      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return res.status(409).json({ message: 'An account with this email already exists' });
      }

      const parsedServices = Array.isArray(services)
        ? services
        : typeof services === 'string' && services.trim()
          ? services.split(',').map((s) => s.trim()).filter(Boolean)
          : [];

      const documents = (req.files || []).map((file) => ({
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
      }));

      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
      const user = await User.create({
        name: organizationName,
        email: email.toLowerCase(),
        password: hashedPassword,
        role: 'organization',
        phone,
      });

      const organization = await Organization.create({
        user: user._id,
        organizationName,
        headOfOrganization,
        organizationType,
        services: parsedServices,
        email: email.toLowerCase(),
        phone,
        city,
        address,
        documents,
        verificationStatus: 'pending', // Never auto-verified
      });

      await Notification.create({
        user: user._id,
        title: 'Organization Registration Received',
        message:
          'Your organization registration is pending administrator verification. We will notify you once your documents have been reviewed.',
        type: 'verification',
      });

      const token = signToken(user);
      res.status(201).json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        profile: organization,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post('/login', validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'Your account has been deactivated. Contact support.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    let profile = null;
    if (req.user.role === 'donor') {
      profile = await Donor.findOne({ user: req.user._id });
    } else if (req.user.role === 'receiver') {
      profile = await Receiver.findOne({ user: req.user._id });
    } else if (req.user.role === 'organization') {
      profile = await Organization.findOne({ user: req.user._id });
    }

    res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        phone: req.user.phone,
      },
      profile,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'Please provide an email address' });
  }
  res.json({
    message:
      'If an account exists for that email, password reset instructions have been queued.',
  });
});

export default router;
