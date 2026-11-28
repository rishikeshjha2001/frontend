'use client';

import { useEffect, useState } from 'react';
import { Loader2, CheckCircle, XCircle, Search, RefreshCw, Calendar, Phone, Mail, User, ShieldCheck, Eye, Sparkles, X, Utensils } from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/lib/auth-fetch';

export default function PartnerBookings() {
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('All');
  const [search, setSearch] = useState('');
  const [otpModalBooking, setOtpModalBooking] = useState<any>(null);
  const [viewingDetailBooking, setViewingDetailBooking] = useState<any>(null);
  const [completionOtpInput, setCompletionOtpInput] = useState('');
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const authRes = await authFetch('/api/v1/auth/me');
      if (!authRes.ok) throw new Error('Failed to fetch user');
      const authData = await authRes.json();
      const pId = authData.user?.id || authData.data?.id;

      const res = await authFetch('/api/v1/partners/bookings');
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data.bookings || data.data || []);
        setBookings(list);
      } else {
        // Fallback to partner booking by ID
        const fbRes = await authFetch(`/api/v1/bookings/partner/${pId}`);
        if (fbRes.ok) {
          const fbData = await fbRes.json();
          setBookings(fbData.data || fbData.bookings || []);
        } else {
          setBookings([]);
        }
      }
    } catch (err) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const res = await authFetch(`/api/v1/partners/bookings/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (!res.ok) {
        const fbRes = await authFetch(`/api/v1/bookings/${id}/status`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status })
        });
        const fbData = await fbRes.json().catch(() => null);
        if (!fbRes.ok || fbData?.success === false) {
          throw new Error(fbData?.error || 'Failed to update booking status');
        }
      }
      toast.success(`Booking marked as ${status.toLowerCase()}`);
      fetchBookings();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update booking');
    }
  };

  const handleVerifyCompletionOtp = async () => {
    if (!otpModalBooking || !completionOtpInput.trim()) {
      toast.error('Please enter the 4-digit Completion OTP');
      return;
    }
    setVerifyingOtp(true);
    try {
      const res = await authFetch('/api/v1/bookings/verify-completion-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: otpModalBooking.id,
          otp: completionOtpInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Invalid Completion OTP');
      }
      toast.success('🎉 Celebration marked COMPLETED! Payout has been recorded to your wallet.');
      setOtpModalBooking(null);
      setCompletionOtpInput('');
      fetchBookings();
    } catch (err: any) {
      toast.error(err.message || 'OTP verification failed');
    } finally {
      setVerifyingOtp(false);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesTab =
      activeTab === 'All'
        ? true
        : (b.status || '').toLowerCase() === activeTab.toLowerCase();

    if (!matchesTab) return false;

    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const cName = (b.customerName || b.user?.name || '').toLowerCase();
    const cPhone = (b.customerPhone || b.user?.phone || '').toLowerCase();
    const cEmail = (b.customerEmail || b.user?.email || '').toLowerCase();
    const sName = (b.listing?.name || b.serviceName || b.venue?.name || '').toLowerCase();
    const tId = (b.ticketId || b.id || '').toLowerCase();

    return cName.includes(q) || cPhone.includes(q) || cEmail.includes(q) || sName.includes(q) || tId.includes(q);
  });

  const tabs = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-rose-600" />
            Service Bookings & Orders
          </h1>
          <p className="text-gray-500 mt-1">
            Real-time customer reservations for your venues, catering, decor, and celebration services.
          </p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search customer, phone, service..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-800 text-sm focus:outline-none focus:border-rose-500 shadow-sm"
            />
          </div>
          <button
            onClick={fetchBookings}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      <div className="flex space-x-2 border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === tab
                ? 'border-rose-600 text-rose-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
              <tr>
                <th className="p-4 font-semibold">Booking / Ticket ID</th>
                <th className="p-4 font-semibold">Customer Details</th>
                <th className="p-4 font-semibold">Service / Venue</th>
                <th className="p-4 font-semibold">Event Date</th>
                <th className="p-4 font-semibold">Amount & Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                Array(4).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="p-4"><div className="h-4 bg-gray-200 rounded w-24"></div></td>
                    <td className="p-4"><div className="h-4 bg-gray-200 rounded w-32"></div></td>
                    <td className="p-4"><div className="h-4 bg-gray-200 rounded w-28"></div></td>
                    <td className="p-4"><div className="h-4 bg-gray-200 rounded w-20"></div></td>
                    <td className="p-4"><div className="h-4 bg-gray-200 rounded w-16"></div></td>
                    <td className="p-4"><div className="h-4 bg-gray-200 rounded w-16 ml-auto"></div></td>
                  </tr>
                ))
              ) : filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-gray-500">
                    No bookings found in this view. When customers book your services, they will appear here with full contact details and payment confirmation.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking: any) => {
                  const customerName = booking.customerName || booking.user?.name || 'Customer';
                  const customerPhone = booking.customerPhone || booking.user?.phone || 'N/A';
                  const customerEmail = booking.customerEmail || booking.user?.email || 'N/A';
                  const serviceName = booking.listing?.name || booking.serviceName || booking.venue?.name || 'Celebration Service';
                  const bookingDate = booking.bookingDate || booking.date || booking.createdAt;
                  const isPaid = booking.paymentStatus === 'PAID' || booking.paymentStatus === 'CAPTURED';

                  return (
                    <tr key={booking.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4">
                        <span className="font-mono text-xs font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded-md border border-rose-200">
                          {booking.ticketId || booking.id.slice(0, 10)}
                        </span>
                      </td>
                      <td className="p-4">
                        <p className="font-bold text-gray-900">{customerName}</p>
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 font-medium mt-1 bg-slate-100/80 border border-slate-200 px-2 py-0.5 rounded">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" /> Details Protected (Admin View)
                        </span>
                      </td>
                      <td className="p-4">
                        <p className="font-semibold text-gray-800">{serviceName}</p>
                        {booking.venue?.city && (
                          <span className="text-[11px] text-gray-500">{booking.venue.city}</span>
                        )}
                      </td>
                      <td className="p-4 text-gray-600 text-xs font-medium">
                        {bookingDate ? new Date(bookingDate).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        }) : 'N/A'}
                      </td>
                      <td className="p-4">
                        <p className="font-bold text-gray-900 text-sm">
                          ₹{(booking.totalAmount || 0).toLocaleString('en-IN')}
                        </p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            booking.status?.toUpperCase() === 'CONFIRMED'
                              ? 'bg-emerald-100 text-emerald-700'
                              : booking.status?.toUpperCase() === 'PENDING'
                              ? 'bg-amber-100 text-amber-700'
                              : booking.status?.toUpperCase() === 'COMPLETED'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}>
                            {booking.status?.toUpperCase() || 'PENDING'}
                          </span>
                          {isPaid && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-green-50 text-green-700 border border-green-200">
                              PAID
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setViewingDetailBooking(booking)}
                            className="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-bold transition flex items-center gap-1 border border-gray-200/60"
                            title="View Full Booking Choices"
                          >
                            <Eye className="w-3.5 h-3.5" /> Details
                          </button>
                          {booking.status?.toUpperCase() === 'PENDING' && (
                            <>
                              <button
                                onClick={() => handleUpdateStatus(booking.id, 'CONFIRMED')}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
                                title="Accept & Confirm"
                              >
                                <CheckCircle className="w-3.5 h-3.5" /> Accept
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(booking.id, 'CANCELLED')}
                                className="px-2.5 py-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 rounded-lg text-xs font-bold transition"
                                title="Decline"
                              >
                                Decline
                              </button>
                            </>
                          )}
                          {booking.status?.toUpperCase() === 'CONFIRMED' && (
                            <button
                              onClick={() => {
                                setOtpModalBooking(booking);
                                setCompletionOtpInput('');
                              }}
                              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-sm"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" /> Verify OTP & Complete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Completion OTP Verification Modal */}
      {otpModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl border border-gray-100">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center mx-auto">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Celebration Completion OTP</h3>
              <p className="text-xs text-gray-500">
                Ask the customer for their 4-digit Celebration Completion OTP provided in their booking pass.
              </p>

              <div className="p-3 bg-gray-50 rounded-xl text-left text-xs border">
                <p className="font-bold text-gray-800">{otpModalBooking.customerName || otpModalBooking.user?.name || 'Customer'}</p>
                <p className="text-gray-500 text-[11px] mt-0.5">{otpModalBooking.listing?.name || otpModalBooking.serviceName || otpModalBooking.venue?.name || 'Celebration'}</p>
                <p className="text-rose-600 font-bold font-mono mt-1">₹{(otpModalBooking.totalAmount || 0).toLocaleString('en-IN')}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1 text-left">4-Digit Completion OTP *</label>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="e.g. 5824"
                  value={completionOtpInput}
                  onChange={(e) => setCompletionOtpInput(e.target.value.replace(/\D/g, ''))}
                  className="w-full text-center tracking-widest text-2xl font-black font-mono px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-gray-900"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOtpModalBooking(null)}
                  className="flex-1 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={verifyingOtp || completionOtpInput.length < 4}
                  onClick={handleVerifyCompletionOtp}
                  className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md transition"
                >
                  {verifyingOtp ? 'Verifying...' : 'Unlock Payout'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Booking Choices & Details Modal */}
      {viewingDetailBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 sm:p-7 w-full max-w-xl shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto space-y-5">
            {/* Header */}
            <div className="flex justify-between items-start border-b pb-4">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-rose-600 bg-rose-50 px-2.5 py-1 rounded-md border border-rose-200">
                  Pass #{viewingDetailBooking.ticketId || viewingDetailBooking.id}
                </span>
                <h3 className="text-xl font-extrabold text-gray-900 mt-2">
                  {viewingDetailBooking.listing?.name || viewingDetailBooking.serviceName || viewingDetailBooking.venue?.name || 'Celebration Service'}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Booked on {viewingDetailBooking.createdAt ? new Date(viewingDetailBooking.createdAt).toLocaleDateString('en-IN') : 'N/A'}
                </p>
              </div>
              <button
                onClick={() => setViewingDetailBooking(null)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer Profile & Privacy Badge */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/70 space-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-gray-400 uppercase">Customer</p>
                  <p className="text-base font-bold text-gray-900">{viewingDetailBooking.customerName || viewingDetailBooking.user?.name || 'Customer'}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Phone & Email Protected
                </span>
              </div>
              <p className="text-[11px] text-gray-500">
                Customer direct contact details are handled via official HappyLokam operations.
              </p>
            </div>

            {/* User Customization & Event Selections */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-rose-500" /> Customer Choices & Selections
              </h4>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Occasion</p>
                  <p className="text-sm font-bold text-purple-700 mt-0.5">
                    {viewingDetailBooking.celebrationType ? viewingDetailBooking.celebrationType.replace(/_/g, ' ') : 'Celebration Booking'}
                  </p>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Event Schedule</p>
                  <p className="text-sm font-bold text-gray-900 mt-0.5">
                    {viewingDetailBooking.bookingDate || viewingDetailBooking.date}
                  </p>
                  <span className="text-[10px] text-gray-500">{viewingDetailBooking.bookingDays || 1} Day Duration</span>
                </div>
              </div>

              {/* Attendance & Catering Plates */}
              <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-gray-700">Total Guests Attendance:</span>
                  <span className="font-extrabold text-gray-900">{viewingDetailBooking.guestCount || 0} Guests</span>
                </div>

                {((viewingDetailBooking.vegPlatesCount && viewingDetailBooking.vegPlatesCount > 0) || (viewingDetailBooking.nonVegPlatesCount && viewingDetailBooking.nonVegPlatesCount > 0)) && (
                  <div className="flex justify-between items-center pt-2 border-t border-gray-200/60 text-xs">
                    <span className="font-bold text-emerald-700">🟢 Veg Plates: {viewingDetailBooking.vegPlatesCount || 0}</span>
                    <span className="font-bold text-rose-700">🔴 Non-Veg Plates: {viewingDetailBooking.nonVegPlatesCount || 0}</span>
                  </div>
                )}
              </div>

              {/* Extra Add-On Services Selected */}
              {viewingDetailBooking.selectedAddOns && Array.isArray(viewingDetailBooking.selectedAddOns) && viewingDetailBooking.selectedAddOns.length > 0 ? (
                <div>
                  <p className="text-xs font-bold text-gray-700 mb-2">Extra Services Chosen by Customer:</p>
                  <div className="space-y-1.5">
                    {viewingDetailBooking.selectedAddOns.map((addon: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-center bg-rose-50/50 p-2.5 rounded-lg border border-rose-100 text-xs">
                        <span className="font-semibold text-gray-800">✨ {addon.name}</span>
                        <span className="font-mono font-bold text-rose-600">₹{(addon.price || 0).toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-2.5 bg-gray-50 rounded-lg text-xs text-gray-500 italic">
                  Standard celebration package (No extra custom add-ons requested by customer)
                </div>
              )}
            </div>

            {/* Financials & Payout Transparency */}
            <div className="bg-gradient-to-r from-emerald-50 to-green-50 p-4 rounded-2xl border border-emerald-200/80 space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-emerald-800 uppercase tracking-wide">
                    Net Partner Payout (After {viewingDetailBooking.partnerCommissionPercent || 5}% Fee)
                  </p>
                  <p className="text-2xl font-black text-emerald-700">
                    ₹{(viewingDetailBooking.netPartnerPayout || Math.round((viewingDetailBooking.baseAmount || viewingDetailBooking.fullAmount || viewingDetailBooking.totalAmount || 0) * 0.95)).toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="px-2.5 py-1 rounded-full text-xs font-black bg-emerald-600 text-white shadow-sm">
                    {viewingDetailBooking.paymentStatus || 'PAID'}
                  </span>
                  {viewingDetailBooking.bookingOption && viewingDetailBooking.bookingOption !== 'DEFAULT' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800">
                      {viewingDetailBooking.bookingOption === 'FULL_VENUE' ? '🏛️ FULL VENUE' : viewingDetailBooking.bookingOption === 'PER_PLATE' ? '🍽️ PER PLATE' : viewingDetailBooking.bookingOption}
                    </span>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-emerald-200/70 text-[11px]">
                <div>
                  <span className="text-emerald-700/80 block">Full Event Value</span>
                  <strong className="text-gray-900">₹{(viewingDetailBooking.fullAmount || viewingDetailBooking.baseAmount || viewingDetailBooking.totalAmount || 0).toLocaleString('en-IN')}</strong>
                </div>
                <div>
                  <span className="text-emerald-700/80 block">
                    {viewingDetailBooking.paymentMode === 'TOKEN' ? 'Paid Online (20% Token)' : 'Paid Online (100% Full)'}
                  </span>
                  <strong className="text-emerald-800">₹{(viewingDetailBooking.totalAmount || 0).toLocaleString('en-IN')}</strong>
                </div>
                {Number(viewingDetailBooking.balanceDue || 0) > 0 && (
                  <div>
                    <span className="text-amber-700 font-bold block">Collect at Venue Arrival</span>
                    <strong className="text-amber-800">₹{Number(viewingDetailBooking.balanceDue).toLocaleString('en-IN')}</strong>
                  </div>
                )}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                onClick={() => setViewingDetailBooking(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl"
              >
                Close
              </button>
              {viewingDetailBooking.status?.toUpperCase() === 'CONFIRMED' && (
                <button
                  onClick={() => {
                    const b = viewingDetailBooking;
                    setViewingDetailBooking(null);
                    setOtpModalBooking(b);
                    setCompletionOtpInput('');
                  }}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
                >
                  <ShieldCheck className="w-4 h-4" /> Verify Completion OTP
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
