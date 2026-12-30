import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, Loader2, CheckCircle2, X } from 'lucide-react';
import { useAuth, ROLE_DASHBOARD_MAP } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';
import api from '../services/api';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean().default(true),
});

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [serverError, setServerError] = useState('');
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { remember: true },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const loggedInUser = await login(values.email, values.password, values.remember);
      navigate(ROLE_DASHBOARD_MAP[loggedInUser.role] || '/');
    } catch (err) {
      setServerError(err.message);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/forgot-password', { email: forgotEmail });
      setForgotMsg(data.message);
    } catch (err) {
      setForgotMsg(err.message);
    }
  };

  const fillDemo = (email) => {
    setValue('email', email);
    setValue('password', 'Password123!');
  };

  return (
    <div className="min-h-[85vh] bg-[#F8F8FA] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-[#500732]">Welcome Back</h1>
          <p className="text-sm text-gray-500 mt-1">Sign in to access your dashboard</p>
        </div>

        {serverError && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-gray-700 mb-1.5">
              Email <span className="text-[#A8174E]">*</span>
            </label>
            <input
              id="login-email"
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
            id="login-password"
            label="Password"
            register={register('password')}
            error={errors.password}
          />

          <div className="flex items-center justify-between text-sm">
            <label className="inline-flex items-center gap-2 text-gray-600 cursor-pointer">
              <input type="checkbox" {...register('remember')} className="rounded text-[#500732]" />
              Remember me
            </label>
            <button
              type="button"
              onClick={() => {
                setShowForgot(true);
                setForgotMsg('');
              }}
              className="text-[#A8174E] font-medium hover:underline"
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl burgundy-gradient text-white font-semibold text-base shadow-md hover:opacity-95 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSubmitting ? 'Signing In...' : 'Log In'}
          </button>
        </form>

        {/* Demo Quick Fill for local evaluation */}
        <div className="mt-6 pt-5 border-t border-gray-100">
          <p className="text-xs font-medium text-gray-500 mb-2 text-center">
            Demo Accounts (Password: Password123!)
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Donor', email: 'donor@blooddonor.org' },
              { label: 'Receiver', email: 'receiver@blooddonor.org' },
              { label: 'Organization', email: 'org@blooddonor.org' },
              { label: 'Admin', email: 'admin@blooddonor.org' },
            ].map((demo) => (
              <button
                key={demo.label}
                type="button"
                onClick={() => fillDemo(demo.email)}
                className="text-xs py-1.5 px-2.5 rounded-lg bg-gray-50 hover:bg-[#500732]/10 text-gray-700 font-medium transition-colors"
              >
                {demo.label} Demo
              </button>
            ))}
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-gray-600">
          Don&apos;t have an account?{' '}
          <Link to="/register/donor" className="text-[#A8174E] font-semibold hover:underline">
            Register as Donor
          </Link>
        </p>
      </div>

      {/* Forgot Password Modal */}
      {showForgot && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-gray-900">Reset Password</h2>
              <button
                type="button"
                onClick={() => setShowForgot(false)}
                className="p-1 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <input
                type="email"
                required
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="Enter your account email"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
              />
              {forgotMsg && (
                <p className="text-xs text-emerald-700 bg-emerald-50 p-3 rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {forgotMsg}
                </p>
              )}
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl burgundy-gradient text-white text-sm font-semibold"
              >
                Send Reset Instructions
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Login;
