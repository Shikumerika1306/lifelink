import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const donorSchema = z
  .object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    phone: z.string().min(7, 'Valid phone number is required'),
    age: z.coerce.number().min(18, 'Donors must be at least 18 years old').max(70, 'Age must be 70 or under'),
    city: z.string().min(2, 'City is required'),
    state: z.string().optional(),
    pinCode: z.string().optional(),
    address: z.string().min(4, 'Address is required'),
    bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'], {
      errorMap: () => ({ message: 'Please select a blood group' }),
    }),
    lastDonationMonth: z.string().optional(),
    lastDonationYear: z.string().optional(),
    isAvailable: z.boolean().default(true),
    recentIllness: z.boolean().default(false),
    takingMedication: z.boolean().default(false),
    recentTattooOrSurgery: z.boolean().default(false),
    medicalNotes: z.string().optional(),
    consentToShare: z.boolean().default(true),
    termsAccepted: z.literal(true, {
      errorMap: () => ({ message: 'You must accept the terms & privacy consent' }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

function DonorRegister() {
  const navigate = useNavigate();
  const { registerDonor } = useAuth();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(donorSchema),
    defaultValues: {
      isAvailable: true,
      consentToShare: true,
      termsAccepted: false,
      recentIllness: false,
      takingMedication: false,
      recentTattooOrSurgery: false,
    },
  });

  const passwordVal = watch('password', '');

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await registerDonor({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        phone: values.phone,
        age: values.age,
        city: values.city,
        state: values.state || '',
        pinCode: values.pinCode || '',
        address: values.address,
        bloodGroup: values.bloodGroup,
        lastDonationMonth: values.lastDonationMonth || '',
        lastDonationYear: values.lastDonationYear ? Number(values.lastDonationYear) : null,
        isAvailable: values.isAvailable,
        medicalNotes: values.medicalNotes || '',
        eligibilityInfo: {
          recentIllness: values.recentIllness,
          takingMedication: values.takingMedication,
          recentTattooOrSurgery: values.recentTattooOrSurgery,
        },
        consentToShare: values.consentToShare,
        termsAccepted: values.termsAccepted,
      });
      navigate('/dashboard/donor');
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8FA] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="rounded-2xl px-8 py-8 text-white burgundy-gradient shadow-lg mb-8">
          <h1 className="text-3xl font-bold">Register As Donor</h1>
          <p className="mt-1 text-pink-100 text-sm">
            Join our voluntary donor registry and help save lives in your community.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-gray-100 space-y-8"
        >
          {serverError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Personal Information */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#500732] border-b border-gray-100 pb-2">
              Personal Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Full Name <span className="text-[#A8174E]">*</span>
                </label>
                <input
                  type="text"
                  {...register('fullName')}
                  placeholder="Enter your full name"
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
                />
                {errors.fullName && (
                  <p className="text-xs text-red-600 mt-1">{errors.fullName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email <span className="text-[#A8174E]">*</span>
                </label>
                <input
                  type="email"
                  {...register('email')}
                  placeholder="you@example.com"
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
                />
                {errors.email && (
                  <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
                )}
              </div>

              <PasswordInput
                id="donor-password"
                label="Password"
                register={register('password')}
                error={errors.password}
                showStrength
                value={passwordVal}
              />

              <PasswordInput
                id="donor-confirm-password"
                label="Confirm Password"
                register={register('confirmPassword')}
                error={errors.confirmPassword}
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Phone Number <span className="text-[#A8174E]">*</span>
                </label>
                <input
                  type="tel"
                  {...register('phone')}
                  placeholder="+91 9876543210"
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
                />
                {errors.phone && (
                  <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Age <span className="text-[#A8174E]">*</span>
                </label>
                <input
                  type="number"
                  {...register('age')}
                  placeholder="18 - 70"
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
                />
                {errors.age && (
                  <p className="text-xs text-red-600 mt-1">{errors.age.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  City <span className="text-[#A8174E]">*</span>
                </label>
                <input
                  type="text"
                  {...register('city')}
                  placeholder="e.g. Mumbai"
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
                />
                {errors.city && (
                  <p className="text-xs text-red-600 mt-1">{errors.city.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  State / PIN Code
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    {...register('state')}
                    placeholder="State"
                    className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
                  />
                  <input
                    type="text"
                    {...register('pinCode')}
                    placeholder="PIN"
                    className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Address <span className="text-[#A8174E]">*</span>
              </label>
              <input
                type="text"
                {...register('address')}
                placeholder="Street address"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
              />
              {errors.address && (
                <p className="text-xs text-red-600 mt-1">{errors.address.message}</p>
              )}
            </div>
          </section>

          {/* Blood Information */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#500732] border-b border-gray-100 pb-2">
              Blood Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Blood Group <span className="text-[#A8174E]">*</span>
                </label>
                <select
                  {...register('bloodGroup')}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
                >
                  <option value="">Select</option>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
                {errors.bloodGroup && (
                  <p className="text-xs text-red-600 mt-1">{errors.bloodGroup.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Last Donation Month
                </label>
                <select
                  {...register('lastDonationMonth')}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
                >
                  <option value="">Never / Not sure</option>
                  {MONTHS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Last Donation Year
                </label>
                <input
                  type="number"
                  {...register('lastDonationYear')}
                  placeholder="e.g. 2026"
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer">
              <input type="checkbox" {...register('isAvailable')} className="rounded text-[#500732]" />
              I am currently available to respond to blood donation requests
            </label>
          </section>

          {/* Additional Medical Eligibility Information */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#500732] border-b border-gray-100 pb-2">
              Additional Health Context (Private)
            </h2>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <p>
                This platform never automatically determines medical eligibility. Your private
                notes are stored confidentially, and final donation eligibility is always decided by
                qualified healthcare professionals at the donation center.
              </p>
            </div>

            <div className="space-y-2.5 text-sm text-gray-700">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" {...register('recentIllness')} className="rounded" />
                Recent fever, infection, or illness in the past 14 days
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" {...register('takingMedication')} className="rounded" />
                Currently taking prescription medication
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" {...register('recentTattooOrSurgery')} className="rounded" />
                Recent tattoo, piercing, or surgery in the past 6 months
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Optional Private Medical Notes
              </label>
              <textarea
                rows={2}
                {...register('medicalNotes')}
                placeholder="Stored privately; never shown in public donor search."
                className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
              />
            </div>
          </section>

          {/* Consents */}
          <section className="space-y-3 pt-2 border-t border-gray-100">
            <label className="flex items-start gap-2.5 text-sm text-gray-700 cursor-pointer">
              <input type="checkbox" {...register('consentToShare')} className="mt-1 rounded" />
              <span>
                I consent to share my display name, blood group, city, and availability in the
                Find Blood directory.
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-sm text-gray-700 cursor-pointer">
              <input type="checkbox" {...register('termsAccepted')} className="mt-1 rounded" />
              <span>
                I accept the{' '}
                <Link to="/terms" className="text-[#A8174E] underline">
                  Terms & Conditions
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-[#A8174E] underline">
                  Privacy Policy
                </Link>{' '}
                <span className="text-[#A8174E]">*</span>
              </span>
            </label>
            {errors.termsAccepted && (
              <p className="text-xs text-red-600">{errors.termsAccepted.message}</p>
            )}
          </section>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl burgundy-gradient text-white font-semibold text-base shadow-md hover:opacity-95 transition-opacity flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSubmitting ? 'Creating Donor Account...' : 'Complete Donor Registration'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default DonorRegister;
