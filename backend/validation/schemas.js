import Joi from 'joi';

const bloodGroupEnum = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const orgTypeEnum = ['Hospital', 'Blood bank', 'NGO', 'Healthcare organization', 'Other'];

export const donorRegisterSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required(),
  phone: Joi.string().trim().min(7).max(20).required(),
  age: Joi.number().integer().min(18).max(70).optional().allow(null, ''),
  dateOfBirth: Joi.date().iso().optional().allow(null, ''),
  address: Joi.string().trim().min(4).max(250).required(),
  city: Joi.string().trim().min(2).max(100).required(),
  state: Joi.string().trim().max(100).optional().allow(''),
  pinCode: Joi.string().trim().max(20).optional().allow(''),
  bloodGroup: Joi.string().valid(...bloodGroupEnum).required(),
  lastDonationMonth: Joi.string().trim().max(30).optional().allow(''),
  lastDonationYear: Joi.number().integer().min(1980).max(2030).optional().allow(null, ''),
  isAvailable: Joi.boolean().default(true),
  medicalNotes: Joi.string().trim().max(500).optional().allow(''),
  eligibilityInfo: Joi.object({
    recentIllness: Joi.boolean().default(false),
    takingMedication: Joi.boolean().default(false),
    recentTattooOrSurgery: Joi.boolean().default(false),
    additionalDetails: Joi.string().trim().max(500).optional().allow(''),
  }).optional(),
  consentToShare: Joi.boolean().default(true),
  termsAccepted: Joi.boolean().valid(true).required().messages({
    'any.only': 'You must accept the terms and privacy consent to register',
  }),
});

export const receiverRegisterSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required(),
  phone: Joi.string().trim().min(7).max(20).required(),
  age: Joi.number().integer().min(1).max(120).optional().allow(null, ''),
  dateOfBirth: Joi.date().iso().optional().allow(null, ''),
  city: Joi.string().trim().min(2).max(100).required(),
  state: Joi.string().trim().max(100).optional().allow(''),
  address: Joi.string().trim().min(4).max(250).required(),
});

export const organizationRegisterSchema = Joi.object({
  organizationName: Joi.string().trim().min(2).max(150).required(),
  headOfOrganization: Joi.string().trim().min(2).max(100).required(),
  organizationType: Joi.string().valid(...orgTypeEnum).required(),
  services: Joi.alternatives()
    .try(Joi.array().items(Joi.string().trim()), Joi.string().trim().allow(''))
    .optional(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required(),
  phone: Joi.string().trim().min(7).max(20).required(),
  city: Joi.string().trim().min(2).max(100).required(),
  address: Joi.string().trim().min(4).max(250).required(),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const bloodRequestSchema = Joi.object({
  bloodGroup: Joi.string().valid(...bloodGroupEnum).required(),
  unitsRequired: Joi.number().integer().min(1).max(20).required(),
  hospitalName: Joi.string().trim().min(2).max(150).required(),
  city: Joi.string().trim().min(2).max(100).required(),
  location: Joi.string().trim().min(2).max(200).required(),
  requiredDate: Joi.date().iso().required(),
  priority: Joi.string().valid('Normal', 'Urgent', 'Critical').default('Normal'),
  contactPerson: Joi.string().trim().min(2).max(100).required(),
  phone: Joi.string().trim().min(7).max(20).required(),
  additionalInfo: Joi.string().trim().max(500).optional().allow(''),
});

export function validateBody(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });
    if (error) {
      return res.status(400).json({
        message: error.details.map((d) => d.message).join('; '),
      });
    }
    req.body = value;
    next();
  };
}
