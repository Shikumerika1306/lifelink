import mongoose from 'mongoose';
import { BLOOD_GROUPS } from './Donor.js';

export const REQUEST_STATUSES = [
  'Pending',
  'Searching',
  'Donor contacted',
  'Fulfilled',
  'Cancelled',
];

const bloodRequestSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    requesterRole: {
      type: String,
      enum: ['receiver', 'organization', 'admin'],
      default: 'receiver',
    },
    bloodGroup: {
      type: String,
      enum: BLOOD_GROUPS,
      required: true,
      index: true,
    },
    unitsRequired: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
    },
    hospitalName: {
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
    location: {
      type: String,
      required: true,
      trim: true,
    },
    requiredDate: {
      type: Date,
      required: true,
    },
    priority: {
      type: String,
      enum: ['Normal', 'Urgent', 'Critical'],
      default: 'Normal',
    },
    contactPerson: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    additionalInfo: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: REQUEST_STATUSES,
      default: 'Pending',
    },
    matchedDonors: [
      {
        donor: { type: mongoose.Schema.Types.ObjectId, ref: 'Donor', required: true },
        status: {
          type: String,
          enum: ['pending', 'accepted', 'rejected'],
          default: 'pending',
        },
        contactedAt: { type: Date, default: Date.now },
        respondedAt: { type: Date, default: null },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('BloodRequest', bloodRequestSchema);
