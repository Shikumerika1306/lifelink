import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, CheckCircle2, Loader2, Info } from 'lucide-react';
import api from '../services/api';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

const requestSchema = z.object({
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']),
  unitsRequired: z.coerce.number().min(1, 'Minimum 1 unit').max(20, 'Maximum 20 units'),
  hospitalName: z.string().min(2, 'Hospital name is required'),
  city: z.string().min(2, 'City is required'),
  location: z.string().min(2, 'Area / location is required'),
  requiredDate: z.string().min(1, 'Required date is needed'),
  priority: z.enum(['Normal', 'Urgent', 'Critical']),
  contactPerson: z.string().min(2, 'Contact person is required'),
  phone: z.string().min(7, 'Phone number is required'),
  additionalInfo: z.string().optional(),
});

function BloodRequestForm({ onCreated }) {
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      unitsRequired: 1,
      priority: 'Normal',
    },
  });

  const onSubmit = async (values) => {
    setServerError('');
    setSuccessMsg('');
    try {
      const { data } = await api.post('/requests', values);
      setSuccessMsg(
        `Blood request created! ${data.matchedCount} compatible donor(s) were notified.`
      );
      reset();
      if (onCreated) onCreated(data.bloodRequest);
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-5"
    >
      <h2 className="font-heading font-bold text-xl text-[#500732]">Create Blood Request</h2>

      <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 flex items-start gap-2">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
        <span>
          Platform matching uses clinically validated ABO/Rh compatibility rules for initial
          coordination only and does not replace hospital blood typing and crossmatching.
        </span>
      </div>

      {serverError && (
        <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {serverError}
        </div>
      )}
      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Blood Group Required *
          </label>
          <select
            {...register('bloodGroup')}
            className="w-full p-2.5 rounded-xl border border-gray-200 text-sm bg-white"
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
          <label className="block text-xs font-medium text-gray-700 mb-1">Units Required *</label>
          <input
            type="number"
            {...register('unitsRequired')}
            className="w-full p-2.5 rounded-xl border border-gray-200 text-sm"
          />
          {errors.unitsRequired && (
            <p className="text-xs text-red-600 mt-1">{errors.unitsRequired.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Priority *</label>
          <select
            {...register('priority')}
            className="w-full p-2.5 rounded-xl border border-gray-200 text-sm bg-white"
          >
            <option value="Normal">Normal</option>
            <option value="Urgent">Urgent</option>
            <option value="Critical">Critical</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Hospital Name *</label>
          <input
            type="text"
            {...register('hospitalName')}
            placeholder="e.g. City General Hospital"
            className="w-full p-2.5 rounded-xl border border-gray-200 text-sm"
          />
          {errors.hospitalName && (
            <p className="text-xs text-red-600 mt-1">{errors.hospitalName.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">City *</label>
          <input
            type="text"
            {...register('city')}
            placeholder="e.g. Mumbai"
            className="w-full p-2.5 rounded-xl border border-gray-200 text-sm"
          />
          {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Area / Location *
          </label>
          <input
            type="text"
            {...register('location')}
            placeholder="e.g. Bandra West"
            className="w-full p-2.5 rounded-xl border border-gray-200 text-sm"
          />
          {errors.location && (
            <p className="text-xs text-red-600 mt-1">{errors.location.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Required Date *</label>
          <input
            type="date"
            {...register('requiredDate')}
            className="w-full p-2.5 rounded-xl border border-gray-200 text-sm"
          />
          {errors.requiredDate && (
            <p className="text-xs text-red-600 mt-1">{errors.requiredDate.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Contact Person *</label>
          <input
            type="text"
            {...register('contactPerson')}
            placeholder="Coordinator name"
            className="w-full p-2.5 rounded-xl border border-gray-200 text-sm"
          />
          {errors.contactPerson && (
            <p className="text-xs text-red-600 mt-1">{errors.contactPerson.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Phone Number *</label>
          <input
            type="tel"
            {...register('phone')}
            placeholder="+91 9876543210"
            className="w-full p-2.5 rounded-xl border border-gray-200 text-sm"
          />
          {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>}
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Additional Information
        </label>
        <textarea
          rows={2}
          {...register('additionalInfo')}
          placeholder="Ward number, blood bank desk instructions, etc."
          className="w-full p-2.5 rounded-xl border border-gray-200 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="px-6 py-3 rounded-xl burgundy-gradient text-white font-semibold text-sm shadow-sm hover:opacity-95 inline-flex items-center gap-2 disabled:opacity-60"
      >
        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
        {isSubmitting ? 'Submitting Request...' : 'Submit Blood Request'}
      </button>
    </form>
  );
}

export default BloodRequestForm;
