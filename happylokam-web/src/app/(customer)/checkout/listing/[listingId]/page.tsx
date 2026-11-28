"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { loadRazorpayScript } from '@/lib/razorpay';
import { Loader2, ShieldCheck, Tag, Sparkles, IndianRupee, MapPin } from 'lucide-react';

export default function CheckoutPage({ params }: { params: { listingId: string } }) {
  const [listing, setListing] = useState<any>(null);
  const [loadingListing, setLoadingListing] = useState(true);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    date: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    specialRequests: ''
  });

  const [referralInput, setReferralInput] = useState('');
  const [appliedReferral, setAppliedReferral] = useState<any>(null);
  const [validatingReferral, setValidatingReferral] = useState(false);
  const [processing, setProcessing] = useState(false);

  // Fetch real listing data from database
  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoadingListing(true);
        const res = await fetch(`/api/v1/listings/${params.listingId}`);
        let data = res.ok ? await res.json().catch(() => null) : null;
        if (!data?.success || !data?.data) {
          const secRes = await fetch(`/api/v1/sections/items/${params.listingId}`);
          if (secRes.ok) {
            data = await secRes.json().catch(() => null);
          }
        }
        if (data?.success && data?.data) {
          setListing(data.data);
        }
      } catch (err) {
        console.error('Error fetching listing:', err);
      } finally {
        setLoadingListing(false);
      }
    };

    fetchListing();
  }, [params.listingId]);

  const basePrice = listing ? (typeof listing.price === 'number' ? listing.price : (listing.pricing || 5000)) : 5000;
  const discountAmount = appliedReferral ? Math.min(100, Math.round(basePrice * 0.5)) : 0;
  const netBase = Math.max(0, basePrice - discountAmount);
  const platformFee = 0;
  const gatewayFee = Math.round(netBase * 0.02 * 100) / 100;
  const taxAmount = Math.round(gatewayFee * 0.18 * 100) / 100;
  const total = Math.max(1, Math.round((netBase + gatewayFee + taxAmount) * 100) / 100);

  const rawCat = (listing?.category || '').toUpperCase();
  const isPhoto = rawCat.includes('PHOTO') || rawCat.includes('VIDEO') || rawCat.includes('CINEMA');
  const isDJ = rawCat.includes('DJ') || rawCat.includes('SOUND') || rawCat.includes('MUSIC');
  const isDecor = rawCat.includes('DECOR') || rawCat.includes('STAGE') || rawCat.includes('FLOWER');
  const isMakeup = rawCat.includes('MAKEUP') || rawCat.includes('MEHNDI') || rawCat.includes('BEAUTY');
  const isPandit = rawCat.includes('PRIEST') || rawCat.includes('PANDIT') || rawCat.includes('PUJA') || rawCat.includes('VEDIC');
  const isCatering = rawCat.includes('CATERING') || rawCat.includes('FOOD');

  const categoryLabel = isPhoto ? 'Photography & Media Package' :
    isDJ ? 'DJ, Sound & Lights Setup' :
    isDecor ? 'Stage Decoration Setup' :
    isMakeup ? 'Bridal & Family Makeup Package' :
    isPandit ? 'Vedic Puja & Ceremony' :
    isCatering ? 'Catering Service' :
    'Celebration Venue Reservation';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleApplyReferral = async () => {
    const code = referralInput.trim().toUpperCase();
    if (!code) {
      toast.error('Please enter a referral code.');
      return;
    }

    try {
      setValidatingReferral(true);
      const res = await fetch(`/api/v1/referrals/validate/${code}`);
      const data = await res.json();

      if (res.ok && data.valid) {
        setAppliedReferral(data);
        toast.success(data.message || '🎉 ₹100 Referral discount applied!');
      } else {
        toast.error(data.error || 'Invalid referral code.');
      }
    } catch (err: any) {
      toast.error('Could not validate referral code.');
    } finally {
      setValidatingReferral(false);
    }
  };

  const handlePayment = async () => {
    if (!formData.firstName.trim() || !formData.email.trim() || !formData.phone.trim()) {
      toast.error('Please enter your full name, email, and phone number.');
      return;
    }

    try {
      setProcessing(true);
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        toast.error('Failed to load secure Razorpay gateway. Please check your connection.');
        return;
      }

      const fullName = `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim();
      const targetId = listing?.id || params.listingId;

      // 1. Create booking record FIRST bound to authoritative server calculation
      const bookRes = await fetch(`/api/v1/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          venueId: targetId,
          date: formData.date,
          guestCount: Math.min(100, listing?.maxGuests || 50),
          bookingDays: 1,
          paymentMode: 'FULL',
          referralCode: appliedReferral?.code || undefined,
          specialRequests: formData.specialRequests?.trim() || undefined,
        }),
      });
      let bookData = await bookRes.json().catch(() => null);
      if (bookRes.status === 401) {
        // Fallback to guest section booking endpoint if unauthenticated
        const secRes = await fetch(`/api/v1/sections/items/${targetId}/book`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            bookingDate: formData.date,
            guestCount: Math.min(100, listing?.maxGuests || 50),
            bookingDays: 1,
            paymentMode: 'FULL',
            referralCode: appliedReferral?.code || undefined,
            userName: fullName,
            userPhone: formData.phone.trim(),
            userEmail: formData.email.trim(),
            notes: formData.specialRequests?.trim() || undefined,
          }),
        });
        bookData = await secRes.json().catch(() => null);
        if (!secRes.ok || !bookData?.data?.id) {
          throw new Error(bookData?.error || 'Could not initialize booking on server.');
        }
      } else if (!bookRes.ok || !bookData?.data?.id) {
        throw new Error(bookData?.error || 'Could not initialize booking on server.');
      }

      const bookingId = bookData?.data?.id || bookData?.id;
      const serverPayable = Number(bookData?.data?.totalAmount ?? total);

      // 2. Create Razorpay Order on live backend bound cleanly to booking
      const res = await fetch('/api/v1/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          sectionBookingId: bookingId,
          purpose: 'SECTION',
        }),
      });

      const orderData = await res.json();
      if (!res.ok || !orderData.success || !orderData?.data?.id) {
        throw new Error(orderData.error || 'Failed to initialize payment');
      }

      const rzpKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';
      if (!rzpKey) {
        throw new Error('Payment key not configured.');
      }

      const options = {
        key: rzpKey,
        amount: orderData.data.amount || Math.round(serverPayable * 100),
        currency: 'INR',
        name: 'happylokam Celebrations',
        description: `Booking for ${listing?.title || listing?.name || 'Celebration Venue'}`,
        order_id: orderData.data.id,
        prefill: {
          name: fullName,
          email: formData.email,
          contact: formData.phone,
        },
        modal: {
          ondismiss: () => setProcessing(false),
        },
        handler: async function (response: any) {
          try {
            const verifyRes = await fetch('/api/v1/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id || orderData.data.id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                sectionBookingId: bookingId,
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyRes.ok && verifyData.success) {
              toast.success('🎉 Payment verified & booking confirmed! Digital pass issued.');
              window.location.href = `/dashboard/bookings`;
            } else {
              toast.error(verifyData.error || 'Payment verification failed. Please contact support.');
              setProcessing(false);
            }
          } catch (bErr) {
            console.error('Booking verification error:', bErr);
            toast.error('Unable to verify payment right now. Check your bookings shortly.');
            setProcessing(false);
          }
        },
        theme: { color: '#e11d48' },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', (resp: any) => {
        toast.error(resp?.error?.description || 'Payment failed or cancelled.');
        setProcessing(false);
      });
      rzp.open();
    } catch (err: any) {
      toast.error(err.message || 'Payment initiation failed.');
      setProcessing(false);
    }
  };

  if (loadingListing) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-rose-600 mb-4" />
        <p className="text-gray-500 font-medium">Preparing secure checkout...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans bg-slate-50/50 min-h-screen">
      <Link href={`/listings/${params.listingId}`} className="text-rose-600 hover:text-rose-700 font-medium mb-8 inline-flex items-center gap-1">
        &larr; Back to Listing
      </Link>
      
      <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Confirm Your Celebration Booking</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left Side: Guest & Event Details */}
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <h2 className="text-xl font-bold text-gray-900">Guest Information</h2>
          <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); handlePayment(); }}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">First Name</label>
                <input 
                  type="text" 
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                  placeholder="e.g. Rahul"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Last Name</label>
                <input 
                  type="text" 
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                  placeholder="e.g. Kumar"
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Email Address</label>
              <input 
                type="email" 
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                placeholder="name@example.com"
                required
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Phone Number</label>
                <input 
                  type="tel" 
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                  placeholder="9876543210"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Event Date</label>
                <input 
                  type="date" 
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">Special Requirements (Optional)</label>
              <textarea 
                name="specialRequests"
                rows={3}
                value={formData.specialRequests}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                placeholder={
                  isPhoto ? "Specify shoot locations, couple names, preferred moments to capture..." :
                  isDJ ? "Favorite music genres, couple entry track, or sound constraints..." :
                  isDecor ? "Theme color preference, couple neon names, stage dimensions..." :
                  isMakeup ? "Bridal look preferences, muhurat timings, doorstep address..." :
                  isPandit ? "Specific gotra, family tradition, or preferred puja rituals..." :
                  "Seating arrangements, dietary notes, decorations..."
                }
              />
            </div>
          </form>

          {/* Referral Code Box */}
          <div className="pt-4 border-t border-gray-100">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2 flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-rose-600" /> Have a Referral or Promo Code?
            </label>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={referralInput}
                onChange={(e) => setReferralInput(e.target.value)}
                placeholder="e.g. LOKAM-CELE-99"
                className="flex-1 border border-gray-200 rounded-xl p-3 text-sm uppercase focus:ring-2 focus:ring-rose-500 outline-none"
              />
              <button
                type="button"
                onClick={handleApplyReferral}
                disabled={validatingReferral}
                className="px-5 py-3 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl text-sm transition-colors disabled:opacity-50"
              >
                {validatingReferral ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
              </button>
            </div>
            {appliedReferral && (
              <p className="text-xs text-emerald-600 font-semibold mt-2 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Code {appliedReferral.code} applied: ₹100 discount activated!
              </p>
            )}
          </div>
        </div>

        {/* Right Side: Order Summary */}
        <div>
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm sticky top-24 space-y-6">
            <h2 className="text-xl font-bold text-gray-900">Reservation Summary</h2>
            
            <div className="flex gap-4 items-center">
              {(listing?.images?.[0] || listing?.image) ? (
                <img 
                  src={listing?.images?.[0] || listing?.image} 
                  alt={listing?.title || 'Venue'} 
                  className="w-20 h-20 object-cover rounded-xl shrink-0 bg-gray-100"
                />
              ) : (
                <div className="w-20 h-20 rounded-xl shrink-0 bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400">
                  No photo
                </div>
              )}
              <div>
                <h3 className="font-bold text-gray-900 text-lg leading-snug">{listing?.title || 'happylokam Venue'}</h3>
                <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-600" /> {listing?.city || 'Patna'}
                </p>
                <p className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full inline-block font-semibold mt-1">
                  Date: {new Date(formData.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>
            </div>
            
            <hr className="border-gray-100" />
            
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>{categoryLabel}</span>
                <span className="font-semibold text-gray-900">₹{basePrice.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>HappyLokam Platform Fee</span>
                <span>₹0 (Free)</span>
              </div>
              <div className="flex justify-between">
                <span>Online Gateway Charge (2% + 18% GST)</span>
                <span className="font-semibold text-gray-900">₹{(gatewayFee + taxAmount).toLocaleString('en-IN')}</span>
              </div>
              {appliedReferral && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Referral Pass Discount</span>
                  <span>-₹100</span>
                </div>
              )}
            </div>

            <hr className="border-gray-100" />

            <div className="flex justify-between items-center text-lg font-extrabold text-gray-900">
              <span>Total Payable</span>
              <span className="text-2xl text-rose-600 flex items-center">
                <IndianRupee className="w-5 h-5 mr-0.5" />
                {total.toLocaleString('en-IN')}
              </span>
            </div>

            <button 
              onClick={handlePayment}
              disabled={processing}
              className="w-full py-4 rounded-xl font-bold text-white text-base bg-rose-600 hover:bg-rose-700 shadow-lg shadow-rose-600/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.01] disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Securing Order...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  <span>Pay ₹{total.toLocaleString('en-IN')} & Confirm</span>
                </>
              )}
            </button>

            <div className="text-center text-xs text-gray-500 space-y-1">
              <p>🔒 256-bit SSL encrypted payment with Razorpay</p>
              <p>Instant confirmation receipt & SMS alert sent upon booking</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
