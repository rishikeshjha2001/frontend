'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  ShieldCheck,
  Bell,
  Lock,
  CheckCircle2,
  Mail,
  Phone,
  ArrowRight,
  Loader2,
  Calendar,
} from 'lucide-react';
import { toast } from 'sonner';

const tabs = [
  { id: 'personal', label: 'Account Info', icon: User },
  { id: 'security', label: 'Password & Security', icon: ShieldCheck },
  { id: 'notifications', label: 'Bookings & Alerts', icon: Bell },
];

export default function SettingsHub() {
  const [activeTab, setActiveTab] = useState('personal');
  const [profile, setProfile] = useState<{
    name?: string;
    email?: string;
    phone?: string;
    role?: string;
  } | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  useEffect(() => {
    const loadMe = async () => {
      try {
        const res = await fetch('/api/v1/auth/me', { credentials: 'include' });
        if (res.ok) {
          const json = await res.json();
          setProfile(json.user || json.data || null);
        }
      } catch {
        // Unauthenticated fallback handled gracefully in UI
      } finally {
        setLoadingProfile(false);
      }
    };
    loadMe();
  }, []);

  const targetIdentifier = profile?.email || profile?.phone || '';

  const handleRequestResetOtp = async () => {
    if (!targetIdentifier) {
      toast.error('No registered email or phone found on your session.');
      return;
    }
    try {
      setUpdatingPassword(true);
      const res = await fetch('/api/v1/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneOrEmail: targetIdentifier, purpose: 'RESET_PASSWORD' }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Could not send OTP');
      setOtpSent(true);
      toast.success(json.otp ? `OTP generated: ${json.otp}` : (json.message || 'Verification OTP requested.'));
    } catch (err: any) {
      toast.error(err.message || 'Failed to request verification OTP');
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetIdentifier) {
      toast.error('Missing account email or phone.');
      return;
    }
    if (otpCode.trim().length < 4 || newPassword.trim().length < 6) {
      toast.error('Please enter your OTP and a new password (min 6 characters).');
      return;
    }
    try {
      setUpdatingPassword(true);
      const res = await fetch('/api/v1/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneOrEmail: targetIdentifier,
          otp: otpCode.trim(),
          newPassword: newPassword.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Password update failed');
      toast.success('Password updated successfully!');
      setOtpSent(false);
      setOtpCode('');
      setNewPassword('');
    } catch (err: any) {
      toast.error(err.message || 'Password update failed');
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Account Settings
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Manage your account details, security verification, and booking shortcuts.
          </p>
        </motion.div>

        <div className="flex flex-col md:flex-row gap-8">
          <motion.nav
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="w-full md:w-72 flex-shrink-0 space-y-2"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-4 rounded-2xl text-left transition-all duration-300 relative overflow-hidden ${
                    isActive
                      ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/20'
                      : 'bg-white text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200'
                  }`}
                >
                  <tab.icon className={`w-5 h-5 relative z-10 ${isActive ? 'text-white' : 'text-gray-500'}`} />
                  <span className="font-semibold relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </motion.nav>

          <div className="flex-1 min-h-[450px]">
            <AnimatePresence mode="wait">
              {activeTab === 'personal' && (
                <motion.div
                  key="personal"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-6"
                >
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">Personal Account Profile</h2>
                      <p className="text-sm text-gray-500">Details synced from your verified HappyLokam account.</p>
                    </div>
                    <Link
                      href="/profile"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-50 text-rose-700 font-semibold text-sm hover:bg-rose-100 transition"
                    >
                      Open Profile <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>

                  {loadingProfile ? (
                    <div className="flex items-center gap-2 text-gray-500 py-6">
                      <Loader2 className="w-5 h-5 animate-spin text-rose-600" />
                      <span>Loading your session details...</span>
                    </div>
                  ) : profile ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Full Name</p>
                        <p className="text-base font-bold text-gray-900 mt-1">{profile.name || 'Not set'}</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Account Role</p>
                        <p className="text-base font-bold text-emerald-700 mt-1 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" /> {profile.role || 'USER'}
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex items-center gap-3">
                        <Mail className="w-5 h-5 text-rose-600 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Email</p>
                          <p className="text-sm font-semibold text-gray-900 truncate">{profile.email || 'Not linked'}</p>
                        </div>
                      </div>
                      <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex items-center gap-3">
                        <Phone className="w-5 h-5 text-rose-600 shrink-0" />
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Phone</p>
                          <p className="text-sm font-semibold text-gray-900">{profile.phone || 'Not linked'}</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between flex-wrap gap-4">
                      <p className="text-sm font-medium text-amber-900">Sign in to view and manage your account settings.</p>
                      <Link href="/login" className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-bold hover:bg-rose-700">
                        Sign In
                      </Link>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'security' && (
                <motion.div
                  key="security"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-6"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-2xl bg-rose-50 text-rose-600">
                      <Lock className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">Update Password via OTP</h2>
                      <p className="text-sm text-gray-500 mt-1">
                        Password changes are verified via one-time passcode on your registered contact ({targetIdentifier || 'sign in first'}).
                      </p>
                    </div>
                  </div>

                  {!otpSent ? (
                    <button
                      type="button"
                      onClick={handleRequestResetOtp}
                      disabled={updatingPassword || !targetIdentifier}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-sm font-bold transition"
                    >
                      {updatingPassword ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                      Send Verification OTP
                    </button>
                  ) : (
                    <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">6-Digit OTP</label>
                        <input
                          type="text"
                          maxLength={6}
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                          placeholder="Enter verification OTP"
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm font-mono tracking-widest"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">New Password</label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Minimum 6 characters"
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={updatingPassword}
                        className="px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-sm font-bold"
                      >
                        {updatingPassword ? 'Updating...' : 'Save New Password'}
                      </button>
                    </form>
                  )}
                </motion.div>
              )}

              {activeTab === 'notifications' && (
                <motion.div
                  key="notifications"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-5"
                >
                  <h2 className="text-xl font-bold text-gray-900">Booking Updates & Concierge</h2>
                  <p className="text-sm text-gray-600">
                    Booking confirmations, venue check-in OTPs, completion OTPs, and event passes are sent directly to your bookings dashboard.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      href="/dashboard/bookings"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 transition"
                    >
                      <Calendar className="w-4 h-4" /> View My Bookings
                    </Link>
                    <Link
                      href="/contact"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gray-100 text-gray-800 text-sm font-bold hover:bg-gray-200 transition"
                    >
                      Contact Concierge
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
