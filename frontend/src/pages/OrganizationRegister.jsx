import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, Loader2, Upload, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

const ORG_TYPES = ['Hospital', 'Blood bank', 'NGO', 'Healthcare organization', 'Other'];

const orgSchema = z
  .object({
    organizationName: z.string().min(2, 'Organization name is required'),
    headOfOrganization: z.string().min(2, 'Head of organization is required'),
    organizationType: z.enum([
      'Hospital',
      'Blood bank',
      'NGO',
      'Healthcare organization',
      'Other',
    ]),
    services: z.string().optional(),
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    phone: z.string().min(7, 'Phone number is required'),
    city: z.string().min(2, 'City is required'),
    address: z.string().min(4, 'Address is required'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

function OrganizationRegister() {
  const navigate = useNavigate();
  const { registerOrganization } = useAuth();
  const [serverError, setServerError] = useState('');
  const [files, setFiles] = useState([]);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(orgSchema),
    defaultValues: {
      organizationType: 'Hospital',
    },
  });

  const passwordVal = watch('password', '');

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const formData = new FormData();
      formData.append('organizationName', values.organizationName);
      formData.append('headOfOrganization', values.headOfOrganization);
      formData.append('organizationType', values.organizationType);
      formData.append('services', values.services || '');
      formData.append('email', values.email);
      formData.append('password', values.password);
      formData.append('phone', values.phone);
      formData.append('city', values.city);
      formData.append('address', values.address);

      for (const file of files) {
        formData.append('documents', file);
      }

      await registerOrganization(formData);
      navigate('/dashboard/organization');
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8FA] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="rounded-2xl px-8 py-8 text-white burgundy-gradient shadow-lg mb-8">
          <h1 className="text-3xl font-bold">Register As Organization</h1>
          <p className="mt-1 text-pink-100 text-sm">
            Partner with us as a hospital, blood bank, NGO, or healthcare organization.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-gray-100 space-y-6"
        >
          {serverError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 flex items-start gap-3 text-xs text-blue-900">
            <ShieldCheck className="w-5 h-5 shrink-0 text-blue-700" />
            <p>
              All organizations start with <strong>Pending Verification</strong> status. An
              administrator will review your supporting registration documents before granting a
              verified badge.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Organization Name <span className="text-[#A8174E]">*</span>
              </label>
              <input
                type="text"
                {...register('organizationName')}
                placeholder="e.g. City Care Blood Bank"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
              />
              {errors.organizationName && (
                <p className="text-xs text-red-600 mt-1">{errors.organizationName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Head of Organization <span className="text-[#A8174E]">*</span>
              </label>
              <input
                type="text"
                {...register('headOfOrganization')}
                placeholder="Director / Medical Head"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
              />
              {errors.headOfOrganization && (
                <p className="text-xs text-red-600 mt-1">{errors.headOfOrganization.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Organization Type <span className="text-[#A8174E]">*</span>
              </label>
              <select
                {...register('organizationType')}
                className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
              >
                {ORG_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Services (comma-separated)
              </label>
              <input
                type="text"
                {...register('services')}
                placeholder="Whole Blood, Platelets, Blood Camps"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Official Email <span className="text-[#A8174E]">*</span>
              </label>
              <input
                type="email"
                {...register('email')}
                placeholder="contact@organization.org"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
              />
              {errors.email && (
                <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Phone Number <span className="text-[#A8174E]">*</span>
              </label>
              <input
                type="tel"
                {...register('phone')}
                placeholder="+91 2240001122"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
              />
              {errors.phone && (
                <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>
              )}
            </div>

            <PasswordInput
              id="org-password"
              label="Password"
              register={register('password')}
              error={errors.password}
              showStrength
              value={passwordVal}
            />

            <PasswordInput
              id="org-confirm-password"
              label="Confirm Password"
              register={register('confirmPassword')}
              error={errors.confirmPassword}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                City <span className="text-[#A8174E]">*</span>
              </label>
              <input
                type="text"
                {...register('city')}
                placeholder="City"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
              />
              {errors.city && (
                <p className="text-xs text-red-600 mt-1">{errors.city.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Address <span className="text-[#A8174E]">*</span>
              </label>
              <input
                type="text"
                {...register('address')}
                placeholder="Full street address"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
              />
              {errors.address && (
                <p className="text-xs text-red-600 mt-1">{errors.address.message}</p>
              )}
            </div>
          </div>

          {/* Supporting Documents */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Supporting Registration Documents (PDF, PNG, JPG — max 5 files)
            </label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl p-6 cursor-pointer hover:border-[#A8174E] transition-colors bg-[#F8F8FA]">
              <Upload className="w-6 h-6 text-[#A8174E] mb-2" />
              <span className="text-sm font-medium text-gray-700">
                {files.length > 0
                  ? `${files.length} file(s) selected: ${files.map((f) => f.name).join(', ')}`
                  : 'Click to upload license or registration certificate'}
              </span>
              <input
                type="file"
                multiple
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                onChange={(e) => setFiles(Array.from(e.target.files || []))}
                className="hidden"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl burgundy-gradient text-white font-semibold text-base shadow-md hover:opacity-95 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSubmitting ? 'Submitting Registration...' : 'Submit Organization Registration'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default OrganizationRegister;
