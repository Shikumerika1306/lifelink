import mongoose from 'mongoose';

export const ORGANIZATION_TYPES = [
  'Hospital',
  'Blood bank',
  'NGO',
  'Healthcare organization',
  'Other',
];

const organizationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    organizationName: {
      type: String,
      required: true,
      trim: true,
    },
    headOfOrganization: {
      type: String,
      required: true,
      trim: true,
    },
    organizationType: {
      type: String,
      enum: ORGANIZATION_TYPES,
      required: true,
    },
    services: {
      type: [String],
      default: [],
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    documents: [
      {
        filename: String,
        originalName: String,
        mimeType: String,
        size: Number,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    // Organizations must NEVER receive verified status automatically
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    verificationNotes: {
      type: String,
      default: '',
    },
    events: [
      {
        title: { type: String, required: true, trim: true },
        date: { type: Date, required: true },
        location: { type: String, required: true, trim: true },
        description: { type: String, default: '' },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Organization', organizationSchema);
