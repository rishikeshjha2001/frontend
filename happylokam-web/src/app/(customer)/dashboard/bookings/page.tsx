'use client';

import { useState, useEffect } from 'react';
import { Calendar, MapPin, CheckCircle, Clock, XCircle, Ticket, Store } from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/lib/auth-fetch';

export default function BookingsPage() {
  const [activeTab, setActiveTab] = useState<'Service & Venue Bookings' | 'Event Tickets'>('Service & Venue Bookings');
  const [vendorBookings, setVendorBookings] = useState<any[]>([]);
  const [sectionBookings, setSectionBookings] = useState<any[]>([]);
  const [eventBookings, setEventBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const fetchBookings = async () => {
    try {
      const response = await authFetch('/api/v1/user/bookings');
      const data = await response.json();
      if (data.success) {
        setVendorBookings(data.data.vendorBookings || []);
        setSectionBookings(data.data.sectionBookings || []);
        setEventBookings(data.data.eventBookings || []);
      }
    } catch (err: any) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId: string, isSection = false) => {
    if (!window.confirm('Cancel this booking? Any eligible cancellation refund will be credited immediately to your HappyLokam Wallet based on the listing policy.')) {
      return;
    }
    setCancellingId(bookingId);
    try {
      const endpoint = isSection ? `/api/v1/sections/bookings/${bookingId}/cancel` : `/api/v1/bookings/${bookingId}/cancel`;
      const res = await authFetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Customer requested cancellation' }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || 'Cancellation failed');
      }
      toast.success(json.message || 'Booking cancelled successfully.');
      fetchBookings();
    } catch (err: any) {
      toast.error(err?.message || 'Unable to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  const mergedServiceBookings = [
    ...vendorBookings.map((b) => ({ ...b, _isSection: false })),
    ...sectionBookings.map((sb) => ({
      ...sb,
      _isSection: true,
      date: sb.bookingDate,
      serviceName: sb.item?.title || 'Celebration Booking',
      ticketId: sb.ticketCode || sb.id,
    })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (loading) {
    return <div className="min-h-screen bg-[#050505] flex items-center justify-center text-rose-500 font-bold">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-24 pb-20 px-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">My Bookings & Passes</h1>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 overflow-x-auto pb-2 scrollbar-hide">
          {['Service & Venue Bookings', 'Event Tickets'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-6 py-2.5 rounded-full whitespace-nowrap font-medium transition-all ${
                activeTab === tab
                  ? 'bg-white text-black'
                  : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Event Tickets */}
        {activeTab === 'Event Tickets' && (
          <div className="space-y-4">
            {eventBookings.length === 0 ? (
              <p className="text-zinc-500">No event tickets found.</p>
            ) : (
              eventBookings.map((booking) => (
                <div key={booking.id} className="bg-zinc-900 border border-white/5 rounded-2xl p-6 flex flex-col md:flex-row gap-6">
                  <div className="w-full md:w-32 h-32 bg-zinc-800 rounded-xl overflow-hidden shrink-0">
                    {booking.event?.imageUrl ? (
                      <img src={booking.event.imageUrl} alt={booking.event.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-rose-900/30 text-rose-500">
                        <Ticket className="w-8 h-8" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-xl font-bold">{booking.event?.title || 'Event Booking'}</h3>
                        <p className="text-xs font-mono text-zinc-400 mt-0.5">Pass ID: {booking.id}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        booking.status === 'CONFIRMED' ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                        booking.status === 'PENDING' ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' :
                        'bg-red-500/10 text-red-500 border border-red-500/20'
                      }`}>
                        {booking.status}
                      </span>
                    </div>
                    <div className="space-y-1 mb-4 text-zinc-400 text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(booking.event?.date || booking.createdAt).toLocaleDateString('en-IN')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>{booking.event?.location || 'Venue'}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap justify-between items-center gap-3 pt-4 border-t border-white/10">
                      <div>
                        <p className="text-xs text-zinc-500">Total Paid</p>
                        <p className="font-bold text-lg">₹{Number(booking.totalAmount || 0).toLocaleString('en-IN')}</p>
                      </div>
                      <div>
                        <p className="text-xs text-zinc-500">Passes</p>
                        <p className="font-bold text-lg">{booking.ticketsCount} ({booking.tierName || booking.tierType})</p>
                      </div>
                      {booking.status !== 'CANCELLED' && (
                        <button
                          type="button"
                          onClick={() => handleCancelBooking(booking.id, false)}
                          disabled={cancellingId === booking.id}
                          className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold hover:bg-red-500/20 disabled:opacity-50"
                        >
                          {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Pass'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Service & Venue Bookings */}
        {activeTab === 'Service & Venue Bookings' && (
          <div className="space-y-4">
            {mergedServiceBookings.length === 0 ? (
              <p className="text-zinc-500">No venue or service bookings found.</p>
            ) : (
              mergedServiceBookings.map((booking) => {
                const isToken = String(booking.paymentMode || '').toUpperCase() === 'TOKEN';
                const balanceDue = Number(booking.balanceDue || 0);
                const fullValue = Number(booking.fullAmount || booking.baseAmount || booking.totalAmount || 0);
                const canCancel = booking.status !== 'CANCELLED' && booking.status !== 'COMPLETED' && !booking.isCompleted;
                return (
                  <div key={booking.id} className="bg-zinc-900 border border-white/5 rounded-2xl p-6 flex flex-col md:flex-row gap-6">
                    <div className="w-full md:w-32 h-32 bg-zinc-800 rounded-xl overflow-hidden shrink-0 flex items-center justify-center text-zinc-500">
                      <Store className="w-8 h-8" />
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <div className="flex justify-between items-start gap-3 mb-2">
                        <div>
                          <h3 className="text-xl font-bold">{booking.serviceName || booking.venue?.name || booking.partner?.businessName || 'Celebration Booking'}</h3>
                          <div className="flex flex-wrap gap-2 mt-1">
                            <span className="text-[11px] font-mono text-zinc-400">Pass: {booking.ticketId || booking.id}</span>
                            {booking.bookingOption && booking.bookingOption !== 'DEFAULT' && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                                {booking.bookingOption === 'FULL_VENUE' ? 'Full Venue Exclusive' : booking.bookingOption === 'PER_PLATE' ? 'Per-Plate Catering' : booking.bookingOption}
                              </span>
                            )}
                            {isToken && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                20% Token Deposit
                              </span>
                            )}
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 ${
                          booking.status === 'CONFIRMED' || booking.status === 'COMPLETED' ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                          booking.status === 'PENDING' ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' :
                          'bg-red-500/10 text-red-500 border border-red-500/20'
                        }`}>
                          {booking.status}
                        </span>
                      </div>

                      <div className="space-y-1 mb-4 text-zinc-400 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>Celebration Date: <strong className="text-white">{new Date(booking.date || booking.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong></span>
                          {booking.bookingTime && <span className="text-zinc-500">• {booking.bookingTime}</span>}
                        </div>
                        {(booking.platesCount > 0 || booking.guestCount > 0) && (
                          <div className="text-xs text-zinc-400">
                            {booking.platesCount > 0 ? `${booking.platesCount} Plates (${booking.vegPlatesCount || 0} Veg, ${booking.nonVegPlatesCount || 0} Non-Veg)` : `${booking.guestCount} Guests`}
                            {booking.bookingDays > 1 ? ` • ${booking.bookingDays} Days` : ''}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap justify-between items-center gap-4 pt-4 border-t border-white/10">
                        <div>
                          <p className="text-xs text-zinc-500">{isToken ? 'Token Paid Online' : 'Paid Online'}</p>
                          <p className="font-bold text-lg text-emerald-400">₹{Number(booking.totalAmount || 0).toLocaleString('en-IN')}</p>
                        </div>
                        {fullValue > 0 && fullValue !== booking.totalAmount && (
                          <div>
                            <p className="text-xs text-zinc-500">Full Event Value</p>
                            <p className="font-bold text-base">₹{fullValue.toLocaleString('en-IN')}</p>
                          </div>
                        )}
                        {balanceDue > 0 && (
                          <div>
                            <p className="text-xs text-amber-400">Balance Due at Arrival</p>
                            <p className="font-bold text-lg text-amber-300">₹{balanceDue.toLocaleString('en-IN')}</p>
                          </div>
                        )}
                        <div className="flex items-center gap-2 ml-auto">
                          {booking.status === 'PENDING' && !booking._isSection && (
                            <a
                              href={`/checkout/booking/${booking.id}`}
                              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
                            >
                              Complete Payment
                            </a>
                          )}
                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => handleCancelBooking(booking.id, booking._isSection)}
                              disabled={cancellingId === booking.id}
                              className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold hover:bg-red-500/20 disabled:opacity-50"
                            >
                              {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                            </button>
                          )}
                        </div>
                      </div>

                      {(booking.checkInOtp || booking.completionOtp) && booking.status !== 'CANCELLED' && (
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {booking.checkInOtp && (
                            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
                              <div>
                                <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Arrival Check-In OTP</div>
                                <div className="text-[10px] text-zinc-400">Show on arrival</div>
                              </div>
                              <div className="text-xl font-black font-mono text-emerald-300 tracking-widest">{booking.checkInOtp}</div>
                            </div>
                          )}
                          {booking.completionOtp && (
                            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-between">
                              <div>
                                <div className="text-[10px] text-rose-400 font-bold uppercase tracking-wider">Completion OTP</div>
                                <div className="text-[10px] text-zinc-400">Share ONLY after celebration ends</div>
                              </div>
                              <div className="text-xl font-black font-mono text-rose-300 tracking-widest">{booking.completionOtp}</div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
