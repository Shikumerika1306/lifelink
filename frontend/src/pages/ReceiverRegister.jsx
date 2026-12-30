import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

const receiverSchema = z
  .object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    phone: z.string().min(7, 'Phone number is required'),
    age: z.coerce.number().min(1, 'Valid age is required').max(120),
    city: z.string().min(2, 'City is required'),
    state: z.string().optional(),
    address: z.string().min(4, 'Address is required'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

function ReceiverRegister() {
  const navigate = useNavigate();
  const { registerReceiver } = useAuth();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(receiverSchema),
  });

  const passwordVal = watch('password', '');

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await registerReceiver({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        phone: values.phone,
        age: values.age,
        city: values.city,
        state: values.state || '',
        address: values.address,
      });
      navigate('/dashboard/receiver');
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8FA] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="rounded-2xl px-8 py-8 text-white burgundy-gradient shadow-lg mb-8">
          <h1 className="text-3xl font-bold">Register As Receiver</h1>
          <p className="mt-1 text-pink-100 text-sm">
            Create a recipient account to submit blood requests and connect with compatible donors.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-gray-100 space-y-5"
        >
          {serverError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Full Name <span className="text-[#A8174E]">*</span>
              </label>
              <input
                type="text"
                {...register('fullName')}
                placeholder="Full name"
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
              id="receiver-password"
              label="Password"
              register={register('password')}
              error={errors.password}
              showStrength
              value={passwordVal}
            />

            <PasswordInput
              id="receiver-confirm-password"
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
                placeholder="Age"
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
                placeholder="City"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
              />
              {errors.city && (
                <p className="text-xs text-red-600 mt-1">{errors.city.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">State</label>
              <input
                type="text"
                {...register('state')}
                placeholder="State (optional)"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Address <span className="text-[#A8174E]">*</span>
            </label>
            <input
              type="text"
              {...register('address')}
              placeholder="Residential or hospital address"
              className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
            />
            {errors.address && (
              <p className="text-xs text-red-600 mt-1">{errors.address.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl burgundy-gradient text-white font-semibold text-base shadow-md hover:opacity-95 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSubmitting ? 'Creating Account...' : 'Register & Create Blood Request'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ReceiverRegister;
