import mongoose from 'mongoose';

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

const donorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    age: {
      type: Number,
      min: 18,
      max: 70,
      default: null,
    },
    bloodGroup: {
      type: String,
      enum: BLOOD_GROUPS,
      required: true,
      index: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    state: {
      type: String,
      trim: true,
      default: '',
    },
    pinCode: {
      type: String,
      trim: true,
      default: '',
    },
    lastDonationMonth: {
      type: String,
      default: '',
    },
    lastDonationYear: {
      type: Number,
      default: null,
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    // Private medical notes — never returned in public search results
    medicalNotes: {
      type: String,
      default: '',
      select: false,
    },
    eligibilityInfo: {
      recentIllness: { type: Boolean, default: false },
      takingMedication: { type: Boolean, default: false },
      recentTattooOrSurgery: { type: Boolean, default: false },
      additionalDetails: { type: String, default: '' },
    },
    consentToShare: {
      type: Boolean,
      default: true,
    },
    termsAccepted: {
      type: Boolean,
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Donor', donorSchema);
