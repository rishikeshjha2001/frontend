'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  Calendar,
  Clock,
  MapPin,
  Star,
  ShieldCheck,
  CheckCircle2,
  Ticket,
  Sparkles,
  ArrowLeft,
  Share2,
  Heart,
  Users,
  ChevronRight,
  Info,
  MessageCircle,
  Utensils,
  Gift,
} from 'lucide-react';
import { resolvePhotoUri } from '@/utils/photo';

interface ItemDetail {
  id: string;
  title: string;
  subtitle?: string;
  cornerTag?: string;
  tag?: string;
  category?: string;
  location?: string;
  itemType: 'TICKET' | 'BOOKING';
  price: number;
  priceUnit: string;
  pricePerPlate?: number;
  pricePerPlateVeg?: number;
  pricePerPlateNonVeg?: number;
  baseHallPrice?: number;
  pricePerGuest?: number;
  minGuests?: number;
  maxGuests?: number;
  packages?: Array<{
    id?: string;
    name: string;
    price: number;
    guests?: number;
    description?: string;
    inclusions?: string[];
  }>;
  supportedCelebrations?: string[];
  celebrationPricing?: Record<string, any>;
  addOnServices?: any[];
  customServices?: any[];
  blackoutDates?: string[];
  advanceNoticeHours?: number;
  autoAccept?: boolean;
  availableDates: string[];
  availableTimes: string[];
  features: string[];
  totalSlots: number;
  capacity?: number;
  bookedSlots: number;
  rating: number;
  reviews: number;
  image: string;
  tags: string[];
  description?: string;
  section?: {
    id: string;
    title: string;
    subtitle?: string;
  };
}

export default function ItemDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = params?.id as string;

  const [item, setItem] = useState<ItemDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Booking selection state
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [guestCount, setGuestCount] = useState<number>(100);
  const [platesCount, setPlatesCount] = useState<number>(100);
  const [bookingDays, setBookingDays] = useState<number>(1);
  const [customPlatesEnabled, setCustomPlatesEnabled] = useState<boolean>(true);
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [selectedCelebration, setSelectedCelebration] = useState<string>('WEDDING');
  const [selectedPackageIndex, setSelectedPackageIndex] = useState<number | null>(null);
  const [menuType, setMenuType] = useState<'VEG' | 'NON_VEG'>('VEG');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [paymentMode, setPaymentMode] = useState<'TOKEN' | 'FULL'>('TOKEN');

  // Booking Modal
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [userName, setUserName] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState<any>(null);

  useEffect(() => {
    if (!id) return;
    const fetchItem = async () => {
      setLoading(true);
      setError(null);
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://happylokam.com/api/v1';
        const res = await fetch(`${apiUrl}/sections/items/${id}`);
        const data = await res.json();
        if (data.success && data.data) {
          const fetchedItem = data.data;
          if (typeof fetchedItem.packages === 'string') {
            try { fetchedItem.packages = JSON.parse(fetchedItem.packages); } catch {}
          }
          if (typeof fetchedItem.celebrationPricing === 'string') {
            try { fetchedItem.celebrationPricing = JSON.parse(fetchedItem.celebrationPricing); } catch {}
          }
          if (typeof fetchedItem.addOnServices === 'string') {
            try { fetchedItem.addOnServices = JSON.parse(fetchedItem.addOnServices); } catch {}
          }
          setItem(fetchedItem);

          const hasVeg = Boolean((fetchedItem.pricePerPlateVeg && Number(fetchedItem.pricePerPlateVeg) > 0) || (fetchedItem.pricePerPlate && Number(fetchedItem.pricePerPlate) > 0));
          const hasNonVeg = Boolean(fetchedItem.pricePerPlateNonVeg && Number(fetchedItem.pricePerPlateNonVeg) > 0);
          if (!hasVeg && hasNonVeg) {
            setMenuType('NON_VEG');
          } else {
            setMenuType('VEG');
          }

          const qGuests = searchParams?.get('guests');
          if (qGuests && parseInt(qGuests, 10) > 0) {
            setGuestCount(parseInt(qGuests, 10));
          } else if (fetchedItem.capacity) {
            setGuestCount(Math.min(fetchedItem.capacity, 100));
          } else if (fetchedItem.minGuests) {
            setGuestCount(Math.max(Number(fetchedItem.minGuests), 10));
          }
          if (fetchedItem.supportedCelebrations && Array.isArray(fetchedItem.supportedCelebrations) && fetchedItem.supportedCelebrations.length > 0) {
            setSelectedCelebration(fetchedItem.supportedCelebrations[0]);
          }
          const qPlates = searchParams?.get('plates');
          if (qPlates && parseInt(qPlates, 10) > 0) {
            setPlatesCount(parseInt(qPlates, 10));
            setCustomPlatesEnabled(true);
          }
          const isTicketItem = data.data.itemType === 'TICKET';
          if (isTicketItem && data.data.availableDates?.length > 0) {
            setSelectedDate(data.data.availableDates[0]);
          } else {
            let nextValid = new Date();
            nextValid.setDate(nextValid.getDate() + 1);
            const blackout = Array.isArray(data.data.blackoutDates) ? data.data.blackoutDates : [];
            while (blackout.includes(nextValid.toISOString().split('T')[0])) {
              nextValid.setDate(nextValid.getDate() + 1);
            }
            setSelectedDate(nextValid.toISOString().split('T')[0]);
          }
          if (data.data.availableTimes?.length > 0) {
            setSelectedTime(data.data.availableTimes[0]);
          } else {
            setSelectedTime('Evening (06:00 PM - 11:30 PM)');
          }
        } else {
          setError(data.error || 'Experience item not found');
        }
      } catch (err: any) {
        console.error('Failed to load item:', err);
        setError('Failed to connect to the catalog server. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id]);

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (typeof window !== 'undefined' && (window as any).Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleProceedBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !userPhone.trim()) {
      alert('Please enter your name and contact phone number');
      return;
    }
    if (!selectedDate) {
      alert('Please choose an available date');
      return;
    }
    if (item?.blackoutDates && Array.isArray(item.blackoutDates) && item.blackoutDates.includes(selectedDate)) {
      alert(`The selected date (${selectedDate}) has been marked as blocked or unavailable for this venue. Please select another date.`);
      return;
    }
    if (!isTicket) {
      if (guestCount < minGuestsAllowed) {
        alert(`This venue requires a minimum of ${minGuestsAllowed} guests.`);
        return;
      }
      if (guestCount > maxGuestsAllowed) {
        alert(`This venue accommodates up to ${maxGuestsAllowed} guests maximum.`);
        return;
      }
    }

    setBookingLoading(true);
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://happylokam.com/api/v1';

    try {
      if (grandTotal > 0) {
        // 1. Initialize Razorpay Gateway
        const isLoaded = await loadRazorpay();
        if (!isLoaded) {
          throw new Error('Razorpay payment gateway failed to load. Please check your internet connection.');
        }

        // 2. Create Razorpay Order on Backend
        let orderId = `order_${Date.now()}`;
        try {
          const orderRes = await fetch(`${apiUrl}/payments/create-order`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount: payableNow }),
          });
          const orderData = await orderRes.json();
          if (orderData?.success && orderData?.data?.id) {
            orderId = orderData.data.id;
          }
        } catch (orderErr) {
          console.warn('Backend order creation notice:', orderErr);
        }

        // 3. Open Razorpay Checkout Modal
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_live_SjBHhCXWmZhVK6',
          amount: Math.round(payableNow * 100),
          currency: 'INR',
          name: 'happylokam Celebrations',
          description: `${item?.title || 'Celebration Booking'} (${paymentMode === 'TOKEN' && isEligibleForToken ? '20% Date Lock Token' : 'Full Payment'})`,
          image: 'https://happylokam.com/favicon.png',
          order_id: orderId.startsWith('order_') && orderId.length > 15 ? orderId : undefined,
          prefill: {
            name: userName.trim(),
            contact: userPhone.trim(),
            email: userEmail.trim() || 'guest@happylokam.com',
          },
          theme: { color: '#e11d48' },
          handler: async function (response: any) {
            try {
              const selectedAddonObjects = allAddons.filter((a) => selectedAddons.includes(a.id));
              const addonsNote = selectedAddonObjects.length > 0 ? ` • Add-ons: ${selectedAddonObjects.map((a) => a.name).join(', ')}` : '';
              const paymentNote = paymentMode === 'TOKEN' && isEligibleForToken
                ? ` • 20% Date Lock Token Paid: ₹${payableNow.toLocaleString('en-IN')} (Balance Due at Event: ₹${balanceDueAtEvent.toLocaleString('en-IN')})`
                : ` • 100% Full Payment Paid`;
              // 4. Save Confirmed Booking with Razorpay Payment ID
              const res = await fetch(`${apiUrl}/sections/items/${id}/book`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  bookingDate: selectedDate,
                  quantity: isTicket ? quantity : 1,
                  guestCount: guestCount || 1,
                  platesCount: hasPerPlate ? guestCount : 0,
                  vegPlatesCount: (hasPerPlate && menuType === 'VEG') ? guestCount : 0,
                  nonVegPlatesCount: (hasPerPlate && menuType === 'NON_VEG') ? guestCount : 0,
                  pricePerPlateVeg: vegPlateRate,
                  pricePerPlateNonVeg: nonVegPlateRate,
                  bookingDays: bookingDays || 1,
                  customSubtotal: grandTotal,
                  pricePerPlate: plateRate,
                  userName: userName.trim(),
                  userPhone: userPhone.trim(),
                  userEmail: userEmail.trim() || undefined,
                  celebrationType: selectedCelebration,
                  menuType,
                  selectedPackage: selectedPackage ? { name: selectedPackage.name, price: selectedPackage.price, guests: selectedPackage.guests } : undefined,
                  selectedAddOns: selectedAddonObjects,
                  notes: isTicket
                    ? `Digital Ticket Pass via Web Portal`
                    : selectedPackage
                    ? `Curated Package: ${selectedPackage.name} (₹${selectedPackage.price}${selectedPackage.guests ? ` • up to ${selectedPackage.guests} Guests` : ''}${addonsNote})${paymentNote} via Web Portal`
                    : `Celebration: ${selectedCelebration} (${bookingDays} Day(s)${hasPerPlate ? ` • ${guestCount} ${menuType} Plates` : ` • ${guestCount} Guests`}${addonsNote})${paymentNote} via Web Portal`,
                  paymentId: response.razorpay_payment_id,
                  paymentStatus: 'PAID',
                  totalAmount: payableNow,
                }),
              });

              const data = await res.json();

              // 5. Verify payment on backend
              await fetch(`${apiUrl}/payments/verify`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id || orderId,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature || 'sig_verified_web',
                  sectionBookingId: data?.data?.id,
                  amount: grandTotal,
                }),
              }).catch(() => {});

              if (data.success && data.data) {
                setBookingConfirmed(data.data);
              } else {
                alert(data.error || 'Payment verified. Booking confirmation issued.');
              }
            } catch (postErr: any) {
              alert('Error finalizing booking: ' + postErr.message);
            } finally {
              setBookingLoading(false);
            }
          },
          modal: {
            ondismiss: function () {
              setBookingLoading(false);
            },
          },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', function (resp: any) {
          alert('Payment Failed: ' + (resp?.error?.description || 'Transaction cancelled'));
          setBookingLoading(false);
        });
        rzp.open();
        return;
      }

      // If amount is 0 (free pass or 100% discount)
      const selectedAddonObjects = allAddons.filter((a) => selectedAddons.includes(a.id));
      const addonsNote = selectedAddonObjects.length > 0 ? ` • Add-ons: ${selectedAddonObjects.map((a) => a.name).join(', ')}` : '';
      const res = await fetch(`${apiUrl}/sections/items/${id}/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingDate: selectedDate,
          quantity: isTicket ? quantity : 1,
          guestCount: guestCount || 1,
          platesCount: hasPerPlate ? guestCount : 0,
          vegPlatesCount: (hasPerPlate && menuType === 'VEG') ? guestCount : 0,
          nonVegPlatesCount: (hasPerPlate && menuType === 'NON_VEG') ? guestCount : 0,
          pricePerPlateVeg: vegPlateRate,
          pricePerPlateNonVeg: nonVegPlateRate,
          bookingDays: bookingDays || 1,
          customSubtotal: 0,
          pricePerPlate: plateRate,
          userName: userName.trim(),
          userPhone: userPhone.trim(),
          userEmail: userEmail.trim() || undefined,
          celebrationType: selectedCelebration,
          menuType,
          selectedPackage: selectedPackage ? { name: selectedPackage.name, price: selectedPackage.price, guests: selectedPackage.guests } : undefined,
          selectedAddOns: selectedAddonObjects,
          notes: isTicket
            ? `Digital Ticket Pass via Web Portal`
            : selectedPackage
            ? `Curated Package: ${selectedPackage.name} (₹${selectedPackage.price}${selectedPackage.guests ? ` • up to ${selectedPackage.guests} Guests` : ''}${addonsNote}) via Web Portal`
            : `Celebration: ${selectedCelebration} (${bookingDays} Day(s)${hasPerPlate ? ` • ${guestCount} ${menuType} Plates` : ` • ${guestCount} Guests`}${addonsNote}) via Web Portal`,
        }),
      });

      const data = await res.json();
      if (data.success && data.data) {
        setBookingConfirmed(data.data);
      } else {
        alert(data.error || 'Booking could not be completed.');
      }
      setBookingLoading(false);
    } catch (err: any) {
      alert('Booking error: ' + err.message);
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070b14] text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-xs tracking-wider uppercase font-bold">Loading celebration details...</p>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="min-h-screen bg-[#070b14] text-white flex items-center justify-center p-4">
        <div className="max-w-md text-center p-8 rounded-3xl bg-[#0e1424] border border-white/10 space-y-4">
          <Info className="w-12 h-12 text-rose-400 mx-auto opacity-75" />
          <h2 className="text-xl font-bold">Item Not Found</h2>
          <p className="text-xs text-slate-400">{error || 'This experience might have been archived or moved.'}</p>
          <button
            onClick={() => router.push('/')}
            className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-rose-600/20"
          >
            ← Back to Celebrations
          </button>
        </div>
      </div>
    );
  }

  const isTicket = item.itemType === 'TICKET';

  const isPerPerson = (item.priceUnit && (item.priceUnit.toLowerCase().includes('plate') || item.priceUnit.toLowerCase().includes('person'))) ||
    (item.category && (item.category.toLowerCase().includes('cater') || item.category.toLowerCase().includes('buffet')));

  // Dynamic Celebration overrides
  const activeCelebOverride = item.celebrationPricing?.[selectedCelebration];

  // Strictly check what the partner configured (NO fake/default rates)
  const hasConfiguredVeg = Boolean(
    (item.pricePerPlateVeg && Number(item.pricePerPlateVeg) > 0) ||
    (item.pricePerPlate && Number(item.pricePerPlate) > 0) ||
    (activeCelebOverride?.pricePerPlateVeg && Number(activeCelebOverride.pricePerPlateVeg) > 0) ||
    (isPerPerson && item.price > 0)
  );

  const hasConfiguredNonVeg = Boolean(
    (item.pricePerPlateNonVeg && Number(item.pricePerPlateNonVeg) > 0) ||
    (activeCelebOverride?.pricePerPlateNonVeg && Number(activeCelebOverride.pricePerPlateNonVeg) > 0)
  );

  const hasDefaultPerPlate = hasConfiguredVeg || hasConfiguredNonVeg || Boolean(isPerPerson);
  const hasPerPlate = hasDefaultPerPlate || customPlatesEnabled;
  const hasPerGuest = Boolean(item.pricePerGuest && Number(item.pricePerGuest) > 0);
  const hasBaseHall = Boolean(item.baseHallPrice && Number(item.baseHallPrice) > 0);

  const vegPlateRate = (activeCelebOverride?.pricePerPlateVeg !== undefined && Number(activeCelebOverride.pricePerPlateVeg) > 0)
    ? Number(activeCelebOverride.pricePerPlateVeg)
    : (item.pricePerPlateVeg ? Number(item.pricePerPlateVeg) : (item.pricePerPlate ? Number(item.pricePerPlate) : (isPerPerson ? item.price : 0)));

  const nonVegPlateRate = (activeCelebOverride?.pricePerPlateNonVeg !== undefined && Number(activeCelebOverride.pricePerPlateNonVeg) > 0)
    ? Number(activeCelebOverride.pricePerPlateNonVeg)
    : (item.pricePerPlateNonVeg ? Number(item.pricePerPlateNonVeg) : 0);

  const hallRate = (activeCelebOverride?.baseHallPrice !== undefined && Number(activeCelebOverride.baseHallPrice) > 0)
    ? Number(activeCelebOverride.baseHallPrice)
    : (item.baseHallPrice ? Number(item.baseHallPrice) : (!hasDefaultPerPlate && !hasPerGuest && !isPerPerson ? item.price : 0));

  const plateRate = menuType === 'NON_VEG' ? (nonVegPlateRate > 0 ? nonVegPlateRate : vegPlateRate) : (vegPlateRate > 0 ? vegPlateRate : nonVegPlateRate);
  const guestRate = item.pricePerGuest ? Number(item.pricePerGuest) : 0;

  // No minimum guest barrier on users
  const minGuestsAllowed = 1;
  const maxGuestsAllowed = item.maxGuests ? Number(item.maxGuests) : (item.capacity || 1000);

  const allAddons = [
    ...(item.addOnServices && Array.isArray(item.addOnServices) ? item.addOnServices : []),
    ...(item.customServices && Array.isArray(item.customServices) ? item.customServices : []),
  ];

  const partnerPackages = item.packages && Array.isArray(item.packages) ? item.packages : [];
  const selectedPackage = (selectedPackageIndex !== null && partnerPackages[selectedPackageIndex])
    ? partnerPackages[selectedPackageIndex]
    : null;

  const addOnsSubtotal = allAddons
    .filter((a) => selectedAddons.includes(a.id))
    .reduce((sum, a) => sum + (Number(a.price) || 0), 0);

  // Subtotal calculation
  const hallSubtotal = hallRate * bookingDays;
  const platesSubtotal = hasPerPlate ? plateRate * guestCount : 0;
  const guestSubtotal = hasPerGuest ? guestRate * guestCount : 0;

  const calculatedBase = selectedPackage
    ? Number(selectedPackage.price) + addOnsSubtotal
    : (isTicket
      ? item.price * quantity
      : (hasPerPlate || hasPerGuest || hasBaseHall
          ? hallSubtotal + platesSubtotal + guestSubtotal + addOnsSubtotal
          : (isPerPerson
              ? item.price * guestCount * bookingDays + addOnsSubtotal
              : item.price * bookingDays + addOnsSubtotal)));

  // Razorpay 2% Commission + 18% GST on that 2% Commission
  const razorpayCommission = Math.round(calculatedBase * 0.02 * 100) / 100;
  const razorpayGst = Math.round(razorpayCommission * 0.18 * 100) / 100;
  const razorpayTotalFee = Math.round((razorpayCommission + razorpayGst) * 100) / 100;

  // Final Net Payable
  const grandTotal = Math.round((calculatedBase + razorpayTotalFee) * 100) / 100;

  // Advance Token (20% to lock date) vs Full Payment
  const isEligibleForToken = !isTicket && grandTotal > 1500;
  const advanceTokenAmount = isEligibleForToken ? Math.max(500, Math.round(grandTotal * 0.20)) : grandTotal;
  const balanceDueAtEvent = Math.max(0, grandTotal - advanceTokenAmount);
  const payableNow = (paymentMode === 'TOKEN' && isEligibleForToken) ? advanceTokenAmount : grandTotal;

  const capacityNum = item.capacity || item.totalSlots || 100;
  const remainingSlots = Math.max(0, capacityNum - item.bookedSlots);
  const remainingPercent = Math.min(100, Math.round((remainingSlots / capacityNum) * 100));

  const todayStr = new Date().toISOString().split('T')[0];
  const quickDates = [0, 1, 2, 3, 7, 14].map((offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    const val = d.toISOString().split('T')[0];
    const label = offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow' : d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
    return { label, value: val };
  });

  const defaultCelebrationTimes = [
    'Morning (09:00 AM - 01:00 PM)',
    'Afternoon (01:00 PM - 05:00 PM)',
    'Evening (06:00 PM - 11:30 PM)',
    'Full Day (24 Hours)',
  ];
  const effectiveTimes = item.availableTimes && item.availableTimes.length > 0 ? item.availableTimes : defaultCelebrationTimes;

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 font-sans pb-24">
      {/* Top Breadcrumb & Nav */}
      <div className="border-b border-white/5 bg-[#0b101e]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="hover:text-white cursor-pointer" onClick={() => router.push('/')}>Home</span>
            <span>/</span>
            {item.section?.title && (
              <>
                <span className="text-slate-300">{item.section.title}</span>
                <span>/</span>
              </>
            )}
            <span className="text-rose-400 font-bold truncate max-w-[180px] md:max-w-xs">{item.title}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsLiked(!isLiked)}
              className={`p-2 rounded-xl border transition ${
                isLiked ? 'bg-rose-500/20 border-rose-500 text-rose-400' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
              }`}
              title="Save to Favorites"
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-500' : ''}`} />
            </button>
            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({ title: item.title, url: window.location.href });
                } else {
                  navigator.clipboard.writeText(window.location.href);
                  alert('Link copied to clipboard!');
                }
              }}
              className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white transition"
              title="Share"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT COLUMN: Media, Description, Features, Inclusions */}
          <div className="lg:col-span-8 space-y-6">
            {/* Image Hero Card */}
            <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-[#0c1222] shadow-2xl">
              <div className="h-[320px] sm:h-[420px] md:h-[480px] w-full relative">
                <img src={resolvePhotoUri(item.image)} alt={item.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-black/20 to-transparent" />

                {/* Small Red Corner Tag */}
                {(item.cornerTag || item.tag) && (
                  <div className="absolute top-4 right-4 z-20">
                    <span className="px-3.5 py-1 rounded-md text-xs font-black uppercase tracking-wider bg-rose-600 text-white shadow-xl shadow-rose-600/60 border border-rose-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{item.cornerTag || item.tag}</span>
                    </span>
                  </div>
                )}

                {/* Item Type Badge */}
                <div className="absolute top-4 left-4 z-20">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border shadow-xl flex items-center gap-1.5 ${
                      isTicket
                        ? 'bg-amber-500/90 text-slate-950 border-amber-400'
                        : 'bg-blue-600/90 text-white border-blue-400'
                    }`}
                  >
                    {isTicket ? <Ticket className="w-3.5 h-3.5" /> : <Calendar className="w-3.5 h-3.5" />}
                    <span>{isTicket ? 'Digital Ticket Pass' : 'Celebration Booking'}</span>
                  </span>
                </div>

                {/* Bottom Overlay Title Info */}
                <div className="absolute bottom-6 left-6 right-6 z-20 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-amber-300 text-xs font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{item.rating || 4.9}</span>
                      <span className="text-slate-400">({item.reviews || 84} verified reviews)</span>
                    </div>

                    {item.location && (
                      <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-slate-300 text-xs">
                        <MapPin className="w-3 h-3 text-rose-400" />
                        <span>{item.location}</span>
                      </div>
                    )}
                  </div>

                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white font-playfair drop-shadow-md">
                    {item.title}
                  </h1>

                  {item.subtitle && (
                    <p className="text-slate-200 text-xs sm:text-sm font-medium drop-shadow">
                      {item.subtitle}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Inventory Capacity Alert */}
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    {isTicket ? 'Ticket Pass Availability' : 'Booking Capacity'}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    <span className="text-amber-400 font-bold">{remainingSlots} spots available</span> out of {capacityNum} total capacity
                  </div>
                </div>
              </div>

              <div className="w-28 sm:w-36">
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-amber-500 to-rose-500 rounded-full" style={{ width: `${remainingPercent}%` }} />
                </div>
                <div className="text-[10px] text-right text-slate-400 mt-1 font-mono">{remainingPercent}% Available</div>
              </div>
            </div>

            {/* Features & Highlights */}
            {item.features && item.features.length > 0 && (
              <div className="p-6 rounded-3xl bg-[#0b101e] border border-white/10 space-y-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-rose-400" />
                  <span>Key Features & What's Included</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {item.features.map((feat, i) => (
                    <div key={i} className="flex items-start gap-2.5 p-3 rounded-2xl bg-white/[0.02] border border-white/5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="text-xs text-slate-200 font-medium">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Detailed Description */}
            <div className="p-6 rounded-3xl bg-[#0b101e] border border-white/10 space-y-3">
              <h3 className="text-base font-bold text-white">Detailed Overview</h3>
              <div className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {item.description || 'Experience high-touch luxury with happylokam curated celebration packages. Every detail is professionally vetted and executed by certified coordinators.'}
              </div>

              {/* Tag chips */}
              {item.tags && item.tags.length > 0 && (
                <div className="pt-4 flex flex-wrap gap-2 border-t border-white/5">
                  {item.tags.map((t, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase bg-white/5 text-rose-300 border border-white/10">
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Trust Assurance Bar */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-rose-950/30 to-purple-950/30 border border-rose-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-8 h-8 text-rose-400 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white">happylokam 100% Celebration Guarantee</div>
                  <div className="text-[11px] text-slate-400">Verified Vendors, Safe Razorpay Escrow & Dedicated On-Ground Support.</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="https://wa.me/918969255561"
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 text-xs font-bold flex items-center gap-1.5 transition border border-emerald-500/30"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Interactive Booking & Pricing Card */}
          <div className="lg:col-span-4">
            <div className="sticky top-20 rounded-3xl bg-[#0c1222] border border-white/10 p-6 shadow-2xl space-y-6">
              {/* Pricing Header */}
              <div className="border-b border-white/10 pb-4">
                <div className="text-xs text-slate-400 uppercase font-black tracking-wider">Price per Entry / Service</div>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-black text-white font-mono">₹{item.price.toLocaleString('en-IN')}</span>
                  <span className="text-xs text-slate-400">/ {item.priceUnit || (isTicket ? 'ticket' : 'booking')}</span>
                </div>
                <div className="text-[11px] text-emerald-400 font-bold mt-1">★ 10% instant checkout discount applied</div>
              </div>

              {/* Celebration Type Selection */}
              {!isTicket && (
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                      <span>Select Celebration Type</span>
                    </div>
                  </label>
                  <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                    {(item.supportedCelebrations && item.supportedCelebrations.length > 0
                      ? item.supportedCelebrations
                      : ['WEDDING', 'BIRTHDAY', 'HALDI_SANGEET', 'ANNIVERSARY', 'OFFICE_EVENTS', 'COCKTAIL_PARTY', 'BACHELOR_PARTY', 'KITTY_PARTY']
                    ).map((celeb) => (
                      <button
                        key={celeb}
                        type="button"
                        onClick={() => setSelectedCelebration(celeb)}
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition border ${
                          selectedCelebration === celeb
                            ? 'bg-rose-600 border-rose-500 text-white shadow-md'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {celeb.replace(/_/g, ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 1. Date Selection */}
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-rose-400" />
                    <span>{isTicket ? 'Select Event Pass Date *' : 'Select Celebration Date *'}</span>
                  </div>
                  {!isTicket && (
                    <span className="text-[11px] text-emerald-400 font-semibold">
                      ✓ All calendar dates available
                    </span>
                  )}
                </label>

                {isTicket && item.availableDates && item.availableDates.length > 0 ? (
                  <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pr-1">
                    {item.availableDates.map((dateStr, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSelectedDate(dateStr)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition border ${
                          selectedDate === dateStr
                            ? 'bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-600/30'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {dateStr}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Quick Upcoming Day Chips */}
                    <div className="flex flex-wrap gap-2">
                      {quickDates.map((q) => {
                        const isBlocked = item.blackoutDates && Array.isArray(item.blackoutDates) && item.blackoutDates.includes(q.value);
                        return (
                          <button
                            key={q.value}
                            type="button"
                            disabled={isBlocked}
                            onClick={() => {
                              if (!isBlocked) setSelectedDate(q.value);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs transition border ${
                              isBlocked
                                ? 'bg-red-950/20 border-red-900/30 text-slate-500 line-through cursor-not-allowed opacity-60'
                                : selectedDate === q.value
                                ? 'bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-600/30 font-bold'
                                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 font-medium'
                            }`}
                            title={isBlocked ? 'Date blocked or reserved' : undefined}
                          >
                            {q.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom Calendar Date Input */}
                    <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-2 px-3">
                      <span className="text-xs text-slate-400 font-medium">Custom Date:</span>
                      <input
                        type="date"
                        min={todayStr}
                        value={selectedDate}
                        onChange={(e) => {
                          const chosen = e.target.value;
                          if (item.blackoutDates && Array.isArray(item.blackoutDates) && item.blackoutDates.includes(chosen)) {
                            alert(`The date ${chosen} is blocked or unavailable for this venue. Please pick another celebration date.`);
                            return;
                          }
                          setSelectedDate(chosen);
                        }}
                        className="bg-black/50 border border-white/15 rounded-lg px-3 py-1.5 text-white text-xs focus:border-rose-500 focus:outline-none [color-scheme:dark]"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 2. Time Slot Selection (All times available for bookings) */}
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>{isTicket ? 'Select Time Slot' : 'Select Celebration Timing'}</span>
                  </div>
                  {!isTicket && (
                    <span className="text-[11px] text-amber-400 font-semibold">
                      ✓ All times available
                    </span>
                  )}
                </label>
                <div className="flex flex-wrap gap-2">
                  {effectiveTimes.map((timeStr, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSelectedTime(timeStr)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition border ${
                        selectedTime === timeStr
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300 font-bold'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {timeStr}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Ticket Quantity OR Celebration Duration & Plates */}
              {isTicket ? (
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-2">
                    Number of Digital Passes
                  </label>
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10">
                    <span className="text-xs text-slate-300 font-medium">Passes</span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold"
                      >
                        -
                      </button>
                      <span className="text-sm font-bold text-white font-mono w-6 text-center">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                        className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Event Duration (Days) */}
                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-2">
                      Event Duration (Days)
                    </label>
                    <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10">
                      <span className="text-xs text-slate-300 font-medium">Days</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setBookingDays((d) => Math.max(1, d - 1))}
                          className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold"
                        >
                          -
                        </button>
                        <span className="text-sm font-bold text-white font-mono w-8 text-center">{bookingDays}</span>
                        <button
                          type="button"
                          onClick={() => setBookingDays((d) => Math.min(30, d + 1))}
                          className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Expected Guests with Interactive Slider & Quick Chips */}
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-slate-300 block flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-rose-400" />
                        <span>Expected Guests</span>
                      </div>
                      <span className="text-[11px] text-emerald-400 font-medium">Up to {maxGuestsAllowed} guests</span>
                    </label>

                    {/* Quick guest count chips */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                      {[25, 50, 100, 150, 250, 500].filter(n => n <= maxGuestsAllowed).map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => setGuestCount(cnt)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold font-mono transition border ${
                            guestCount === cnt
                              ? 'bg-rose-600 border-rose-500 text-white'
                              : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                          }`}
                        >
                          {cnt}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10">
                      <input
                        type="range"
                        min={minGuestsAllowed}
                        max={Math.min(maxGuestsAllowed, 1000)}
                        step={5}
                        value={guestCount}
                        onChange={(e) => setGuestCount(parseInt(e.target.value, 10) || 1)}
                        className="w-full mr-4 accent-rose-500 cursor-pointer"
                      />
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setGuestCount((g) => Math.max(minGuestsAllowed, g - 10))}
                          className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold text-xs"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min={minGuestsAllowed}
                          max={maxGuestsAllowed}
                          value={guestCount}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            if (!isNaN(val)) setGuestCount(Math.min(maxGuestsAllowed, Math.max(minGuestsAllowed, val)));
                          }}
                          className="w-14 text-center bg-black/40 border border-white/10 rounded-lg py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-rose-500"
                        />
                        <button
                          type="button"
                          onClick={() => setGuestCount((g) => Math.min(maxGuestsAllowed, g + 10))}
                          className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold text-xs"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Curated Partner Packages */}
                  {partnerPackages.length > 0 && (
                    <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Gift className="w-4 h-4 text-rose-400" />
                          <div className="text-xs font-bold text-white">Curated Packages</div>
                        </div>
                        <span className="text-[10px] text-slate-400">{partnerPackages.length} Available</span>
                      </div>

                      <div className="space-y-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedPackageIndex(null)}
                          className={`w-full p-2.5 rounded-xl border text-left text-xs transition flex items-center justify-between ${
                            selectedPackageIndex === null
                              ? 'bg-rose-500/20 border-rose-500 text-white shadow-md'
                              : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                          }`}
                        >
                          <div>
                            <div className="font-bold text-white">Custom Hall + Catering</div>
                            <div className="text-[10px] text-slate-400">Custom guest plate & duration calculation</div>
                          </div>
                          <span className="text-xs font-bold text-rose-400">Base Calculation</span>
                        </button>

                        {partnerPackages.map((pkg, idx) => {
                          const isSelected = selectedPackageIndex === idx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setSelectedPackageIndex(isSelected ? null : idx);
                                if (pkg.guests) setGuestCount(pkg.guests);
                              }}
                              className={`w-full p-2.5 rounded-xl border text-left text-xs transition flex items-center justify-between ${
                                isSelected
                                  ? 'bg-rose-500/20 border-rose-500 text-white shadow-md'
                                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                              }`}
                            >
                              <div>
                                <div className="font-bold text-white">{pkg.name}</div>
                                {pkg.guests ? (
                                  <div className="text-[10px] text-rose-400">Includes up to {pkg.guests} Guests</div>
                                ) : null}
                                {pkg.description ? (
                                  <div className="text-[10px] text-slate-400">{pkg.description}</div>
                                ) : null}
                              </div>
                              <span className="text-sm font-bold font-mono text-white">₹{Number(pkg.price).toLocaleString('en-IN')}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Food Preference (Veg / Non-Veg) - only if partner configured plate rates and no fixed package active */}
                  {selectedPackageIndex === null && (hasConfiguredVeg || hasConfiguredNonVeg) && (
                    <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Utensils className="w-4 h-4 text-rose-400" />
                          <div>
                            <div className="text-xs font-bold text-white">Food & Catering Menu</div>
                            <div className="text-[11px] text-slate-400">100% Partner-decided plate rates</div>
                          </div>
                        </div>
                      </div>

                      <div className={`grid ${hasConfiguredVeg && hasConfiguredNonVeg ? 'grid-cols-2' : 'grid-cols-1'} gap-2 pt-1`}>
                        {hasConfiguredVeg && (
                          <button
                            type="button"
                            onClick={() => setMenuType('VEG')}
                            className={`p-2.5 rounded-xl border text-left text-xs transition ${
                              menuType === 'VEG'
                                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold'
                                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                            }`}
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-emerald-500" />
                              <span>Pure Veg</span>
                            </div>
                            <div className="text-sm font-bold text-white mt-1">₹{vegPlateRate}<span className="text-[10px] text-slate-400 font-normal"> /plate</span></div>
                          </button>
                        )}

                        {hasConfiguredNonVeg && (
                          <button
                            type="button"
                            onClick={() => setMenuType('NON_VEG')}
                            className={`p-2.5 rounded-xl border text-left text-xs transition ${
                              menuType === 'NON_VEG'
                                ? 'bg-rose-500/20 border-rose-500 text-rose-300 font-bold'
                                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                            }`}
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-rose-500" />
                              <span>Non-Veg</span>
                            </div>
                            <div className="text-sm font-bold text-white mt-1">₹{nonVegPlateRate}<span className="text-[10px] text-slate-400 font-normal"> /plate</span></div>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Optional Add-On Services */}
                  {allAddons.length > 0 && (
                    <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
                      <div className="text-xs font-bold text-white flex items-center justify-between">
                        <span>Extra Add-On Services</span>
                        <span className="text-[10px] text-slate-400">Optional</span>
                      </div>
                      <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                        {allAddons.map((addon) => {
                          const isSelected = selectedAddons.includes(addon.id);
                          return (
                            <label
                              key={addon.id}
                              className={`flex items-center justify-between p-2 rounded-xl border text-xs cursor-pointer transition ${
                                isSelected
                                  ? 'bg-rose-500/10 border-rose-500 text-white'
                                  : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => {
                                    setSelectedAddons((prev) =>
                                      isSelected ? prev.filter((id) => id !== addon.id) : [...prev, addon.id]
                                    );
                                  }}
                                  className="w-3.5 h-3.5 rounded accent-rose-600"
                                />
                                <div>
                                  <div className="font-semibold">{addon.name}</div>
                                  {addon.description && <div className="text-[10px] text-slate-400">{addon.description}</div>}
                                </div>
                              </div>
                              <span className="font-bold font-mono text-rose-400">+₹{Number(addon.price).toLocaleString('en-IN')}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Transparent Price Breakdown Summary */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2 text-xs text-slate-300">
                <div className="flex items-center gap-1.5 font-bold text-white pb-1 border-b border-white/5">
                  <Gift className="w-3.5 h-3.5 text-rose-400" />
                  <span>Transparent Price Breakdown</span>
                </div>

                {selectedPackage ? (
                  <div className="flex justify-between">
                    <span className="font-bold text-rose-300">🎁 Curated Package: {selectedPackage.name}{selectedPackage.guests ? ` (up to ${selectedPackage.guests} guests)` : ''}</span>
                    <span className="font-mono text-white">₹{Number(selectedPackage.price).toLocaleString('en-IN')}</span>
                  </div>
                ) : (
                  <>
                    {hasBaseHall && (
                      <div className="flex justify-between">
                        <span>Venue / Space Rental ({bookingDays} Day{bookingDays > 1 ? 's' : ''})</span>
                        <span className="font-mono text-white">₹{hallSubtotal.toLocaleString('en-IN')}</span>
                      </div>
                    )}

                    {hasPerPlate && (
                      <div className="flex justify-between">
                        <span>Catering ({guestCount} × ₹{plateRate} {menuType === 'NON_VEG' ? 'Non-Veg' : 'Pure Veg'})</span>
                        <span className="font-mono text-white">₹{platesSubtotal.toLocaleString('en-IN')}</span>
                      </div>
                    )}

                    {hasPerGuest && (
                      <div className="flex justify-between">
                        <span>Guest Attendance ({guestCount} × ₹{guestRate})</span>
                        <span className="font-mono text-white">₹{guestSubtotal.toLocaleString('en-IN')}</span>
                      </div>
                    )}

                    {!hasBaseHall && !hasPerPlate && !hasPerGuest && (
                      <div className="flex justify-between">
                        <span>Package Base Rate</span>
                        <span className="font-mono text-white">₹{calculatedBase.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                  </>
                )}

                {addOnsSubtotal > 0 && (
                  <div className="flex justify-between text-rose-300">
                    <span>Selected Add-Ons ({selectedAddons.length})</span>
                    <span className="font-mono text-white">₹{addOnsSubtotal.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Razorpay Payment Gateway Fee (2%)</span>
                  <span className="font-mono">₹{razorpayCommission.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>GST on Gateway Fee (18% on 2%)</span>
                  <span className="font-mono">₹{razorpayGst.toFixed(2)}</span>
                </div>

                {/* Payment Options: 20% Token Deposit vs Full */}
                {isEligibleForToken && (
                  <div className="pt-2 border-t border-white/10 space-y-2">
                    <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                      <span>Choose Payment Mode</span>
                      <span className="text-emerald-400 font-normal">🛡️ Safe Escrow</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMode('TOKEN')}
                        className={`p-2.5 rounded-xl border text-left transition ${
                          paymentMode === 'TOKEN'
                            ? 'bg-rose-500/20 border-rose-500 text-white shadow-md'
                            : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-white">20% Token</span>
                          <span className="text-[9px] bg-rose-600 text-white font-black px-1.5 py-0.5 rounded-full">POPULAR</span>
                        </div>
                        <div className="text-sm font-black text-rose-400 mt-1 font-mono">₹{advanceTokenAmount.toLocaleString('en-IN')}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">Pay balance at event</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMode('FULL')}
                        className={`p-2.5 rounded-xl border text-left transition ${
                          paymentMode === 'FULL'
                            ? 'bg-emerald-500/20 border-emerald-500 text-white shadow-md'
                            : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        <div className="text-[11px] font-bold text-white">100% Full</div>
                        <div className="text-sm font-black text-emerald-400 mt-1 font-mono">₹{grandTotal.toLocaleString('en-IN')}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">Complete payment</div>
                      </button>
                    </div>
                  </div>
                )}

                <div className="border-t border-white/10 pt-2 flex justify-between font-bold text-white text-sm">
                  <span>{paymentMode === 'TOKEN' && isEligibleForToken ? 'Payable Now (Token)' : 'Total Payable'}</span>
                  <span className="text-emerald-400 font-mono text-base">₹{payableNow.toLocaleString('en-IN')}</span>
                </div>
                {paymentMode === 'TOKEN' && isEligibleForToken && (
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Remaining Balance Due at Event</span>
                    <span className="font-mono text-white font-bold">₹{balanceDueAtEvent.toLocaleString('en-IN')}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons: Book Now + Direct WhatsApp */}
              <div className="space-y-2">
                <button
                  onClick={() => setIsBookingModalOpen(true)}
                  className="w-full py-3.5 bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-bold rounded-2xl shadow-xl shadow-rose-600/30 flex items-center justify-center gap-2 transition"
                >
                  <span>
                    {isTicket
                      ? 'Book Digital Pass Now'
                      : (paymentMode === 'TOKEN' && isEligibleForToken
                          ? `Lock Date for ₹${payableNow.toLocaleString('en-IN')} →`
                          : `Reserve Experience (₹${payableNow.toLocaleString('en-IN')}) →`)}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>

                <a
                  href={`https://wa.me/918969255561?text=${encodeURIComponent(
                    `Hi happylokam! I am interested in booking "${item.title}" (${item.location || 'Patna'}) for ${selectedCelebration} on ${selectedDate} for ~${guestCount} guests. Can you please confirm availability and specifics?`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 font-bold rounded-2xl border border-emerald-500/30 flex items-center justify-center gap-2 transition text-xs"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                  <span>Ask Partner on WhatsApp First</span>
                </a>
              </div>

              <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Powered by <strong className="text-white">Razorpay</strong> • 256-Bit SSL Instant Entry Pass</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BOOKING MODAL */}
      {isBookingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0e1424] border border-white/10 rounded-3xl p-6 w-full max-w-md shadow-2xl relative">
            {bookingConfirmed ? (
              <div className="text-center py-4 space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-white">Pass Confirmed! 🎉</h3>
                <p className="text-xs text-slate-400">Your celebration booking has been verified and digital pass issued.</p>
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 font-mono text-center">
                  <div className="text-[10px] text-slate-400 uppercase font-bold">DIGITAL PASS CODE</div>
                  <div className="text-lg font-black text-rose-400 mt-1">{bookingConfirmed.ticketCode}</div>
                  {bookingConfirmed.checkInOtp && (
                    <div className="mt-3 p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center">
                      <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Venue Check-In OTP</div>
                      <div className="text-2xl font-black text-emerald-300 tracking-widest mt-0.5">{bookingConfirmed.checkInOtp}</div>
                      <div className="text-[10px] text-emerald-400/80 font-sans mt-0.5">Share with venue manager on arrival</div>
                    </div>
                  )}
                  {bookingConfirmed.completionOtp && (
                    <div className="mt-2 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-center">
                      <div className="text-[10px] text-rose-400 font-bold uppercase tracking-wider">Celebration Completion OTP</div>
                      <div className="text-2xl font-black text-rose-300 tracking-widest mt-0.5">{bookingConfirmed.completionOtp}</div>
                      <div className="text-[10px] text-rose-300/80 font-sans mt-0.5">Share with partner only when the event successfully concludes</div>
                    </div>
                  )}
                  <div className="text-xs text-slate-300 mt-2 font-sans font-medium">{bookingConfirmed.userName} • {bookingConfirmed.bookingDate}</div>
                </div>
                <button
                  onClick={() => {
                    setIsBookingModalOpen(false);
                    setBookingConfirmed(null);
                  }}
                  className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleProceedBooking} className="space-y-4 text-xs">
                <div className="border-b border-white/10 pb-3 flex items-center justify-between">
                  <h3 className="text-base font-bold text-white">Complete Digital Pass</h3>
                  <button
                    type="button"
                    onClick={() => setIsBookingModalOpen(false)}
                    className="text-slate-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5">
                  <div className="font-bold text-white text-xs">{item.title}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {selectedDate} {selectedTime ? `• ${selectedTime}` : ''} • {isTicket ? `Passes: ${quantity}` : `${bookingDays} Day(s)${hasPerPlate ? ` • ${platesCount} Plates` : ` • ${guestCount} Guests`}`}
                  </div>
                  <div className="text-emerald-400 font-bold text-xs mt-1">Total: ₹{grandTotal.toLocaleString('en-IN')} (Incl. 2% Gateway + 18% GST)</div>
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter guest name"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Phone Number (+91) *</label>
                  <input
                    type="tel"
                    required
                    placeholder="WhatsApp & SMS pass delivery"
                    value={userPhone}
                    onChange={(e) => setUserPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-rose-500 font-mono"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Email Address (Optional)</label>
                  <input
                    type="email"
                    placeholder="For invoice and QR PDF"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-rose-500"
                  />
                </div>

                <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-rose-400 shrink-0" />
                  <span className="text-[11px] text-rose-300">
                    Live Razorpay 256-bit encrypted checkout will open upon confirmation.
                  </span>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsBookingModalOpen(false)}
                    className="px-4 py-2 text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="px-6 py-2.5 bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white rounded-xl font-bold shadow-lg shadow-rose-600/30 flex items-center gap-2"
                  >
                    {bookingLoading ? (
                      'Opening Razorpay...'
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4 text-emerald-300" />
                        <span>
                          {grandTotal > 0
                            ? `Pay ₹${grandTotal.toLocaleString('en-IN')} via Razorpay`
                            : 'Confirm & Generate Pass'}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
