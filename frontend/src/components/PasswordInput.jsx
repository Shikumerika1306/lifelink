import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export function getPasswordStrength(password = '') {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { label: 'Weak', color: 'bg-red-500', width: 'w-1/4' };
  if (score === 2) return { label: 'Fair', color: 'bg-amber-500', width: 'w-2/4' };
  if (score === 3) return { label: 'Good', color: 'bg-blue-500', width: 'w-3/4' };
  return { label: 'Strong', color: 'bg-emerald-500', width: 'w-full' };
}

function PasswordInput({
  id,
  label,
  register,
  error,
  required = true,
  showStrength = false,
  value = '',
  placeholder = '••••••••',
}) {
  const [visible, setVisible] = useState(false);
  const strength = showStrength ? getPasswordStrength(value) : null;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1.5">
        {label} {required && <span className="text-[#A8174E]">*</span>}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          placeholder={placeholder}
          {...register}
          className={`w-full p-3 pr-11 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#A8174E] ${
            error ? 'border-red-400' : 'border-gray-200'
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      {showStrength && value && (
        <div className="mt-2">
          <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full transition-all duration-300 ${strength.color} ${strength.width}`} />
          </div>
          <p className="text-[11px] text-gray-500 mt-1">
            Password strength: <span className="font-semibold">{strength.label}</span>
          </p>
        </div>
      )}

      {error && <p className="text-xs text-red-600 mt-1">{error.message}</p>}
    </div>
  );
}

export default PasswordInput;
