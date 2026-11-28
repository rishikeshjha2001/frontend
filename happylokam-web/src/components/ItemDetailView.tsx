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
  ChevronLeft,
  Info,
  MessageCircle,
  Utensils,
  Gift,
  X,
  Camera,
  ZoomIn,
  Maximize2,
} from 'lucide-react';
import { resolvePhotoUri } from '@/utils/photo';

export interface GalleryPhoto {
  uri: string;
  caption: string;
  tag: string;
}

function normalizeCategory(cat: string = '', amenitiesPolicy?: any): 'VENUE' | 'CATERING' | 'PHOTOGRAPHY' | 'DJ_MUSIC' | 'DECORATION' | 'MAKEUP' | 'PRIEST_PANDIT' | 'OTHER' {
  // 1. First priority: Exact and substring matching on explicit category string
  const c = String(cat).toUpperCase();
  if (c.includes('VENUE') || c.includes('BANQUET') || c.includes('HALL') || c.includes('RESORT') || c.includes('LAWN') || c.includes('PALACE') || c.includes('HOTEL')) return 'VENUE';
  if (c.includes('CATER') || c.includes('BUFFET') || c.includes('FOOD') || c.includes('DINING') || c.includes('FEAST')) return 'CATERING';
  if (c.includes('PHOTO') || c.includes('CINEMA') || c.includes('VIDEO') || c.includes('CAM') || c.includes('SHOOT')) return 'PHOTOGRAPHY';
  if (c.includes('DJ') || c.includes('MUSIC') || c.includes('SOUND') || c.includes('AUDIO')) return 'DJ_MUSIC';
  if (c.includes('DECOR') || c.includes('FLORAL') || c.includes('MANDAP') || c.includes('STAGE') || c.includes('LIGHTING')) return 'DECORATION';
  if (c.includes('MAKEUP') || c.includes('BEAUTY') || c.includes('MEHENDI') || c.includes('MEHNDI') || c.includes('SALON') || c.includes('COSMET')) return 'MAKEUP';
  if (c.includes('PRIEST') || c.includes('PANDIT') || c.includes('PUJA') || c.includes('PUROHIT') || c.includes('VEDIC')) return 'PRIEST_PANDIT';

  // 2. Second priority: Structural field fingerprints from partner amenitiesPolicy ONLY if category was empty or unspecified
  let p: any = {};
  if (amenitiesPolicy) {
    p = typeof amenitiesPolicy === 'string' ? (() => { try { return JSON.parse(amenitiesPolicy); } catch { return {}; } })() : amenitiesPolicy;
  }
  if (p && typeof p === 'object') {
    if (p.bridalRoomWithAC !== undefined || (p.parkingCapacityCars && Number(p.parkingCapacityCars) > 0) || p.outsideCateringAllowed !== undefined) return 'VENUE';
    if (p.isPureVegOnly !== undefined || p.serviceStyle || (Array.isArray(p.cuisines) && p.cuisines.length > 0) || (p.minDiningGuests && Number(p.minDiningGuests) > 0)) return 'CATERING';
    if (p.teamSizePhoto || p.deliveryWeeksPhoto || (Array.isArray(p.deliverablesPhoto) && p.deliverablesPhoto.length > 0)) return 'PHOTOGRAPHY';
    if (p.soundSetupTier || p.soundSystemTier || p.eventHoursDJ || (p.specialFxRates && typeof p.specialFxRates === 'object' && Object.keys(p.specialFxRates).length > 0)) return 'DJ_MUSIC';
    if (p.floralType || p.stageDimensions || (p.customNeonText && p.customNeonText.trim().length > 0)) return 'DECORATION';
    if (p.bridalMakeupType || p.makeupTechnique || (p.familyMakeupRatePerPerson && Number(p.familyMakeupRatePerPerson) > 0) || p.isDoorstepAvailable !== undefined) return 'MAKEUP';
    if (p.vedicTradition || (p.hawanSamagriPrice && Number(p.hawanSamagriPrice) > 0) || p.hawanSamagriIncluded !== undefined) return 'PRIEST_PANDIT';
  }

  return 'OTHER';
}

interface ItemDetail {
  id: string;
  title: string;
  subtitle?: string;
  cornerTag?: string;
  tag?: string;
  category?: string;
  location?: string;
  itemType: 'TICKET' | 'BOOKING';
  venueBookingMode?: 'PER_PLATE' | 'FULL_VENUE' | 'BOTH';
  hallIncludedWithPlates?: boolean;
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
  amenitiesPolicy?: any;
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
  images?: string[];
  imageUrl?: string;
  tags: string[];
  description?: string;
  section?: {
    id: string;
    title: string;
    subtitle?: string;
  };
}

export default function ItemDetailView({ overrideId }: { overrideId?: string }) {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = overrideId || (params?.id as string) || (params?.slug as string);

  const [item, setItem] = useState<ItemDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Booking selection state
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [guestCount, setGuestCount] = useState<number>(100);
  const [platesCount, setPlatesCount] = useState<number>(0);
  const [bookingDays, setBookingDays] = useState<number>(1);
  const [customPlatesEnabled, setCustomPlatesEnabled] = useState<boolean>(false);
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [selectedCelebration, setSelectedCelebration] = useState<string>('WEDDING');
  const [selectedPackageIndex, setSelectedPackageIndex] = useState<number | null>(null);
  const [selectedVenueOption, setSelectedVenueOption] = useState<'PER_PLATE' | 'FULL_VENUE'>('PER_PLATE');
  const [vegPlatesCount, setVegPlatesCount] = useState<number>(60);
  const [nonVegPlatesCount, setNonVegPlatesCount] = useState<number>(40);
  const [menuType, setMenuType] = useState<'VEG' | 'NON_VEG'>('VEG');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [paymentMode, setPaymentMode] = useState<'TOKEN' | 'FULL'>('TOKEN');

  // Photo Gallery & Lightbox State
  const [activePhotoIndex, setActivePhotoIndex] = useState<number>(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);
  const [lightboxIndex, setLightboxIndex] = useState<number>(0);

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
        const encoded = encodeURIComponent(id);
        let data: any = null;
        try {
          const res = await fetch(`${apiUrl}/sections/items/${encoded}`);
          if (res.ok) data = await res.json();
        } catch {}
        if (!data?.success || !data?.data) {
          try {
            const listRes = await fetch(`${apiUrl}/listings/${encoded}`);
            if (listRes.ok) data = await listRes.json();
          } catch {}
        }
        const resolved = data?.data || data?.listing;
        if (data?.success && resolved) {
          const fetchedItem = {
            ...resolved,
            title: resolved.title || resolved.name || 'Celebration Service',
          };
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
          const initG = (qGuests && parseInt(qGuests, 10) > 0)
            ? parseInt(qGuests, 10)
            : fetchedItem.capacity
              ? Math.min(fetchedItem.capacity, 100)
              : fetchedItem.minGuests
                ? Math.max(Number(fetchedItem.minGuests), 10)
                : 100;
          setGuestCount(initG);

          if (hasVeg && hasNonVeg) {
            const vegShare = Math.round(initG * 0.6);
            setVegPlatesCount(vegShare);
            setNonVegPlatesCount(initG - vegShare);
          } else if (hasVeg) {
            setVegPlatesCount(initG);
            setNonVegPlatesCount(0);
          } else if (hasNonVeg) {
            setVegPlatesCount(0);
            setNonVegPlatesCount(initG);
          } else {
            setVegPlatesCount(0);
            setNonVegPlatesCount(0);
          }

          const rawVMode = String(fetchedItem.venueBookingMode || fetchedItem.amenitiesPolicy?.venueBookingMode || '').toUpperCase();
          if (rawVMode === 'FULL_VENUE') {
            setSelectedVenueOption('FULL_VENUE');
          } else if (rawVMode === 'PER_PLATE' || rawVMode === 'BOTH') {
            setSelectedVenueOption('PER_PLATE');
          } else if (!hasVeg && !hasNonVeg && Number(fetchedItem.baseHallPrice || fetchedItem.price || 0) > 0) {
            setSelectedVenueOption('FULL_VENUE');
          } else {
            setSelectedVenueOption('PER_PLATE');
          }
          if (fetchedItem.supportedCelebrations && Array.isArray(fetchedItem.supportedCelebrations) && fetchedItem.supportedCelebrations.length > 0) {
            setSelectedCelebration(fetchedItem.supportedCelebrations[0]);
          }
          const qPlates = searchParams?.get('plates');
          if (qPlates && parseInt(qPlates, 10) > 0) {
            setPlatesCount(parseInt(qPlates, 10));
            setCustomPlatesEnabled(true);
          }
          const isTicketItem = resolved.itemType === 'TICKET';
          if (isTicketItem && resolved.availableDates?.length > 0) {
            setSelectedDate(resolved.availableDates[0]);
          } else {
            let nextValid = new Date();
            nextValid.setDate(nextValid.getDate() + 1);
            const blackout = Array.isArray(resolved.blackoutDates) ? resolved.blackoutDates : [];
            while (blackout.includes(nextValid.toISOString().split('T')[0])) {
              nextValid.setDate(nextValid.getDate() + 1);
            }
            setSelectedDate(nextValid.toISOString().split('T')[0]);
          }
          if (resolved.availableTimes?.length > 0) {
            setSelectedTime(resolved.availableTimes[0]);
          } else {
            setSelectedTime('Evening (06:00 PM - 11:30 PM)');
          }
        } else {
          setError(data?.error || 'Experience or listing not found');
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

  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsLightboxOpen(false);
      if (e.key === 'ArrowLeft') setLightboxIndex((prev) => Math.max(0, prev - 1));
      if (e.key === 'ArrowRight') setLightboxIndex((prev) => prev + 1);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen]);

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
    const targetItemId = item?.id || id;
    const effectiveMode = (paymentMode === 'TOKEN' && isEligibleForToken) ? 'TOKEN' : 'FULL';

    try {
      const selectedAddonObjects = allAddons.filter((a) => selectedAddons.includes(a.id));
      const addonsNote = selectedAddonObjects.length > 0 ? ` • Add-ons: ${selectedAddonObjects.map((a) => a.name).join(', ')}` : '';
      const paymentNote = effectiveMode === 'TOKEN'
        ? ` • 20% Date Lock Token Paid: ₹${payableNow.toLocaleString('en-IN')} (Balance Due at Event: ₹${balanceDueAtEvent.toLocaleString('en-IN')})`
        : ` • 100% Full Payment Paid`;

      const bookingResError = () => {
        if (isVenueListing && !isVenueFullOnly && hasPerPlate && totalPlatesSelected < minGuestsAllowed) {
          throw new Error(`Please select at least ${minGuestsAllowed} catering plate(s) for Per-Plate venue booking.`);
        }
        if (calculatedBase <= 0) {
          throw new Error('Selected booking option has ₹0 base rate. Please choose plates, guests, or full venue option.');
        }
      };
      bookingResError();

      // 1. Create booking record FIRST so payment order is strictly bound to server-computed DB record
      const bookRes = await fetch(`${apiUrl}/sections/items/${targetItemId}/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          bookingDate: selectedDate,
          bookingTime: selectedTime || undefined,
          quantity: isTicket ? quantity : 1,
          guestCount: guestCount || 1,
          bookingOption: isVenueListing ? (isVenueFullOnly ? 'FULL_VENUE' : 'PER_PLATE') : (selectedPackage ? 'PACKAGE' : undefined),
          platesCount: isVenueFullOnly ? 0 : (hasPerPlate ? (totalPlatesSelected > 0 ? totalPlatesSelected : guestCount) : 0),
          vegPlatesCount: (!isVenueFullOnly && hasPerPlate && hasConfiguredVeg) ? effectiveVegPlates : 0,
          nonVegPlatesCount: (!isVenueFullOnly && hasPerPlate && hasConfiguredNonVeg) ? effectiveNonVegPlates : 0,
          bookingDays: bookingDays || 1,
          paymentMode: effectiveMode,
          userName: userName.trim(),
          userPhone: userPhone.trim(),
          userEmail: userEmail.trim() || undefined,
          celebrationType: selectedCelebration,
          menuType: (!isVenueFullOnly && nonVegPlatesCount > 0 && vegPlatesCount > 0) ? 'MIXED' : menuType,
          selectedPackageId: selectedPackage?.id,
          selectedPackageName: selectedPackage?.name,
          selectedAddOns: selectedAddonObjects,
          notes: isTicket
            ? `Digital Ticket Pass via Web Portal`
            : selectedPackage
            ? `Curated Package: ${selectedPackage.name} (₹${selectedPackage.price}${selectedPackage.guests ? ` • up to ${selectedPackage.guests} Guests` : ''}${addonsNote})${paymentNote} via Web Portal`
            : isVenueListing && isVenueFullOnly
            ? `Celebration: ${selectedCelebration} (${bookingDays} Day(s) • Full Venue Space Booking • ${guestCount} Guests${addonsNote})${paymentNote} via Web Portal`
            : `Celebration: ${selectedCelebration} (${bookingDays} Day(s)${hasPerPlate ? ` • ${vegPlatesCount} Veg + ${nonVegPlatesCount} Non-Veg Plates` : ` • ${guestCount} Guests`}${addonsNote})${paymentNote} via Web Portal`,
        }),
      });

      const bookData = await bookRes.json();
      const confirmedBookingId = bookData?.data?.id || bookData?.id;
      if (!bookRes.ok || !confirmedBookingId) {
        throw new Error(bookData?.error || 'Could not initialize booking on server.');
      }

      const serverPayable = Number(bookData?.data?.totalAmount ?? payableNow);
      if (serverPayable > 0) {
        // 2. Initialize Razorpay Gateway
        const isLoaded = await loadRazorpay();
        if (!isLoaded) {
          throw new Error('Razorpay payment gateway failed to load. Please check your internet connection.');
        }

        // 3. Create Razorpay Order bound strictly to booking record
        const orderRes = await fetch(`${apiUrl}/payments/create-order`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            sectionBookingId: confirmedBookingId,
            purpose: 'SECTION',
          }),
        });
        const orderData = await orderRes.json();
        const orderId = orderData?.data?.id;
        if (!orderRes.ok || !orderId) {
          throw new Error(orderData?.error || 'Failed to create Razorpay payment order.');
        }

        const rzpKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';
        if (!rzpKey) {
          throw new Error('Razorpay public key is not configured.');
        }

        // 4. Open Razorpay Checkout Modal
        const options = {
          key: rzpKey,
          amount: orderData.data.amount || Math.round(serverPayable * 100),
          currency: 'INR',
          name: 'happylokam Celebrations',
          description: `${item?.title || 'Celebration Booking'} (${effectiveMode === 'TOKEN' ? '20% Date Lock Token' : 'Full Payment'})`,
          image: 'https://happylokam.com/favicon.png',
          order_id: orderId,
          prefill: {
            name: userName.trim(),
            contact: userPhone.trim(),
            email: userEmail.trim() || 'guest@happylokam.com',
          },
          theme: { color: '#e11d48' },
          handler: async function (response: any) {
            try {
              // 5. Cryptographically verify payment on backend
              const verifyRes = await fetch(`${apiUrl}/payments/verify`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id || orderId,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  sectionBookingId: confirmedBookingId,
                }),
              });

              const verifyData = await verifyRes.json();
              if (!verifyRes.ok || !verifyData.success) {
                throw new Error(verifyData?.error || 'Payment verification failed on server.');
              }

              const verifiedBooking = verifyData.booking || {};
              setBookingConfirmed({
                ...bookData.data,
                ...verifiedBooking,
                userName: userName.trim(),
                bookingDate: selectedDate,
                ticketCode: verifiedBooking.ticketId || verifiedBooking.ticketCode || bookData.data?.ticketCode,
                checkInOtp: verifiedBooking.checkInOtp || bookData.data?.checkInOtp,
                completionOtp: verifiedBooking.completionOtp || bookData.data?.completionOtp,
                status: 'CONFIRMED',
                paymentStatus: 'PAID',
              });
            } catch (postErr: any) {
              alert('Error verifying payment: ' + postErr.message);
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

      // If amount is 0 (free pass or 100% covered)
      if (bookData.success && bookData.data) {
        setBookingConfirmed(bookData.data);
      } else {
        alert(bookData.error || 'Booking could not be completed.');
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

  // Photo Gallery Resolution with Category-Specific Photography Defaults
  const mainPhoto = resolvePhotoUri(item.image || item.imageUrl || '');
  const rawGallery = Array.isArray(item.images) ? item.images : [];
  const partnerPhotos: string[] = [];
  if (mainPhoto) partnerPhotos.push(mainPhoto);
  rawGallery.forEach((img: any) => {
    const u = resolvePhotoUri(img);
    if (u && !partnerPhotos.includes(u)) partnerPhotos.push(u);
  });

  const normCat = normalizeCategory(item.category || item.tag || '', item.amenitiesPolicy);

  // Build unified fullGallery strictly from real partner-uploaded photos:
  const fullGallery: GalleryPhoto[] = [];
  partnerPhotos.forEach((uri, idx) => {
    fullGallery.push({
      uri,
      caption: idx === 0 ? (item.title || 'Main Showcase') : `${item.title || 'Celebration'} - Photo ${idx + 1}`,
      tag: idx === 0 ? 'Primary' : `Photo ${idx + 1}`,
    });
  });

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

  const vegPlateRate = (activeCelebOverride?.pricePerPlateVeg !== undefined && Number(activeCelebOverride.pricePerPlateVeg) > 0)
    ? Number(activeCelebOverride.pricePerPlateVeg)
    : (item.pricePerPlateVeg ? Number(item.pricePerPlateVeg) : (item.pricePerPlate ? Number(item.pricePerPlate) : (isPerPerson ? item.price : 0)));

  const nonVegPlateRate = (activeCelebOverride?.pricePerPlateNonVeg !== undefined && Number(activeCelebOverride.pricePerPlateNonVeg) > 0)
    ? Number(activeCelebOverride.pricePerPlateNonVeg)
    : (item.pricePerPlateNonVeg ? Number(item.pricePerPlateNonVeg) : 0);

  const parsedPolicyMeta: any = typeof item.amenitiesPolicy === 'string'
    ? (() => { try { return JSON.parse(item.amenitiesPolicy); } catch { return {}; } })()
    : (item.amenitiesPolicy || {});

  const isVenueListing = normalizeCategory(item.category || '', parsedPolicyMeta) === 'VENUE';
  const hallRate = isVenueListing
    ? ((activeCelebOverride?.baseHallPrice !== undefined && Number(activeCelebOverride.baseHallPrice) > 0)
        ? Number(activeCelebOverride.baseHallPrice)
        : (item.baseHallPrice ? Number(item.baseHallPrice) : (!hasConfiguredVeg && !hasConfiguredNonVeg && !isPerPerson ? item.price : 0)))
    : 0;
  const rawBookingMode = String(item.venueBookingMode || parsedPolicyMeta?.venueBookingMode || '').toUpperCase();
  const effectiveVenueMode: 'PER_PLATE' | 'FULL_VENUE' | 'BOTH' =
    rawBookingMode === 'PER_PLATE' || rawBookingMode === 'FULL_VENUE' || rawBookingMode === 'BOTH'
      ? rawBookingMode
      : hallRate > 0 && (vegPlateRate > 0 || nonVegPlateRate > 0)
        ? 'BOTH'
        : vegPlateRate > 0 || nonVegPlateRate > 0
          ? 'PER_PLATE'
          : 'FULL_VENUE';

  const hallIncludedWithPlates =
    typeof parsedPolicyMeta?.hallIncludedWithPlates === 'boolean'
      ? parsedPolicyMeta.hallIncludedWithPlates
      : effectiveVenueMode === 'PER_PLATE' && hallRate === 0;

  const isVenueFullOnly = isVenueListing && (effectiveVenueMode === 'FULL_VENUE' || (effectiveVenueMode === 'BOTH' && selectedVenueOption === 'FULL_VENUE'));
  const isFoodCategory =
    isVenueListing ||
    normalizeCategory(item.category || '', parsedPolicyMeta) === 'CATERING' ||
    String(item.category || '').toUpperCase().includes('RESTAUR') ||
    isPerPerson;
  const hasDefaultPerPlate = isFoodCategory && (hasConfiguredVeg || hasConfiguredNonVeg || Boolean(isPerPerson));
  const hasPerPlate = !isVenueFullOnly && hasDefaultPerPlate;
  const hasPerGuest = Boolean(item.pricePerGuest && Number(item.pricePerGuest) > 0);
  const effectiveHallRate = isVenueListing && !isVenueFullOnly && hallIncludedWithPlates ? 0 : hallRate;
  const hasBaseHall = effectiveHallRate > 0;

  const plateRate = menuType === 'NON_VEG' ? (nonVegPlateRate > 0 ? nonVegPlateRate : vegPlateRate) : (vegPlateRate > 0 ? vegPlateRate : nonVegPlateRate);
  const guestRate = item.pricePerGuest ? Number(item.pricePerGuest) : 0;

  const minGuestsAllowed = Math.max(1, Number((item as any).minGuests || parsedPolicyMeta?.minGuests || 1));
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
  const hallSubtotal = effectiveHallRate * bookingDays;
  const effectiveVegPlates = !customPlatesEnabled
    ? (hasConfiguredVeg && hasConfiguredNonVeg
        ? Math.round(guestCount * 0.6)
        : (hasConfiguredVeg ? guestCount : 0))
    : vegPlatesCount;

  const effectiveNonVegPlates = !customPlatesEnabled
    ? (hasConfiguredVeg && hasConfiguredNonVeg
        ? (guestCount - Math.round(guestCount * 0.6))
        : (hasConfiguredNonVeg ? guestCount : 0))
    : nonVegPlatesCount;

  const totalPlatesSelected = (hasConfiguredVeg ? effectiveVegPlates : 0) + (hasConfiguredNonVeg ? effectiveNonVegPlates : 0);
  const platesPerDaySubtotal = hasPerPlate
    ? ((hasConfiguredVeg || hasConfiguredNonVeg)
        ? (vegPlateRate * (hasConfiguredVeg ? effectiveVegPlates : 0)) + (nonVegPlateRate * (hasConfiguredNonVeg ? effectiveNonVegPlates : 0))
        : plateRate * guestCount)
    : 0;
  const platesSubtotal = platesPerDaySubtotal * bookingDays;
  const guestSubtotal = hasPerGuest ? guestRate * guestCount * bookingDays : 0;

  const calculatedBase = selectedPackage
    ? (Number(selectedPackage.price) * bookingDays) + addOnsSubtotal
    : (isTicket
      ? item.price * quantity
      : (hasPerPlate || hasPerGuest || hasBaseHall
          ? hallSubtotal + platesSubtotal + guestSubtotal + addOnsSubtotal
          : (isPerPerson
              ? item.price * guestCount * bookingDays + addOnsSubtotal
              : item.price * bookingDays + addOnsSubtotal)));

  // Advance Token (20% pre-gateway, min ₹500 when > ₹1,500) vs Full Payment.
  // Gateway charge (2% + 18% GST = 2.36%) applies ONLY to the portion actually charged online now.
  const isEligibleForToken = !isTicket && calculatedBase > 1500;
  const tokenBeforeGateway = isEligibleForToken ? Math.min(calculatedBase, Math.max(500, Math.round(calculatedBase * 0.20))) : calculatedBase;
  const payableBeforeGateway = (paymentMode === 'TOKEN' && isEligibleForToken) ? tokenBeforeGateway : calculatedBase;
  const balanceDueAtEvent = (paymentMode === 'TOKEN' && isEligibleForToken) ? Math.max(0, Math.round((calculatedBase - tokenBeforeGateway) * 100) / 100) : 0;

  const razorpayCommission = Math.round(payableBeforeGateway * 0.02 * 100) / 100;
  const razorpayGst = Math.round(razorpayCommission * 0.18 * 100) / 100;
  const razorpayTotalFee = Math.round((razorpayCommission + razorpayGst) * 100) / 100;

  const fullGatewayFee = Math.round((calculatedBase * 0.0236) * 100) / 100;
  const grandTotal = Math.round((calculatedBase + fullGatewayFee) * 100) / 100;
  const advanceTokenAmount = Math.round((tokenBeforeGateway + (isEligibleForToken ? Math.round(tokenBeforeGateway * 0.0236 * 100) / 100 : fullGatewayFee)) * 100) / 100;
  const payableNow = Math.round((payableBeforeGateway + razorpayTotalFee) * 100) / 100;

  const handleUpdateGuestCount = (newCount: number) => {
    const bounded = Math.max(minGuestsAllowed, Math.min(maxGuestsAllowed, newCount));
    setGuestCount(bounded);
    setPlatesCount(bounded);
    if (!customPlatesEnabled) {
      if (hasConfiguredVeg && hasConfiguredNonVeg) {
        const v = Math.round(bounded * 0.6);
        setVegPlatesCount(v);
        setNonVegPlatesCount(bounded - v);
      } else if (hasConfiguredVeg) {
        setVegPlatesCount(bounded);
        setNonVegPlatesCount(0);
      } else if (hasConfiguredNonVeg) {
        setVegPlatesCount(0);
        setNonVegPlatesCount(bounded);
      }
    }
  };

  const handleUpdateVegPlates = (val: number) => {
    const v = Math.max(0, val);
    setVegPlatesCount(v);
    setCustomPlatesEnabled(true);
    const combined = v + effectiveNonVegPlates;
    if (combined > 0) {
      setGuestCount(combined);
      setPlatesCount(combined);
    }
  };

  const handleUpdateNonVegPlates = (val: number) => {
    const nv = Math.max(0, val);
    setNonVegPlatesCount(nv);
    setCustomPlatesEnabled(true);
    const combined = effectiveVegPlates + nv;
    if (combined > 0) {
      setGuestCount(combined);
      setPlatesCount(combined);
    }
  };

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
      <div className="border-b border-white/5 bg-[#0b101e]/80 backdrop-blur-md sticky top-16 md:top-20 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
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
            <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-[#0c1222] shadow-2xl group">
              <div 
                className="h-[320px] sm:h-[420px] md:h-[480px] w-full relative cursor-pointer"
                onClick={() => {
                  setLightboxIndex(activePhotoIndex);
                  setIsLightboxOpen(true);
                }}
              >
                {fullGallery[activePhotoIndex]?.uri ? (
                  <img
                    src={fullGallery[activePhotoIndex].uri}
                    alt={fullGallery[activePhotoIndex]?.caption || item.title}
                    className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-[#101829] to-rose-950/40 text-slate-400">
                    <Sparkles className="w-10 h-10 text-rose-500/70 mb-2" />
                    <span className="text-sm font-semibold">Partner Showcase</span>
                    <span className="text-xs text-slate-500 mt-1">Verified HappyLokam Listing</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-black/25 to-transparent" />

                {/* Left/Right Prev/Next Floating Chevrons */}
                {fullGallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePhotoIndex((prev) => (prev > 0 ? prev - 1 : fullGallery.length - 1));
                      }}
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/60 hover:bg-rose-600 text-white backdrop-blur-md border border-white/10 flex items-center justify-center opacity-80 sm:opacity-0 group-hover:opacity-100 transition shadow-lg"
                      title="Previous Photo"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePhotoIndex((prev) => (prev < fullGallery.length - 1 ? prev + 1 : 0));
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/60 hover:bg-rose-600 text-white backdrop-blur-md border border-white/10 flex items-center justify-center opacity-80 sm:opacity-0 group-hover:opacity-100 transition shadow-lg"
                      title="Next Photo"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                {/* Small Red Corner Tag & Click to Zoom Pill */}
                <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-black/60 backdrop-blur-md border border-white/15 text-white/90 flex items-center gap-1.5 shadow-md">
                    <ZoomIn className="w-3.5 h-3.5 text-rose-400" />
                    <span>Zoom</span>
                  </span>
                  {(item.cornerTag || item.tag) && (
                    <span className="px-3.5 py-1 rounded-md text-xs font-black uppercase tracking-wider bg-rose-600 text-white shadow-xl shadow-rose-600/60 border border-rose-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{item.cornerTag || item.tag}</span>
                    </span>
                  )}
                </div>

                {/* Item Type Badge & Photo Counter */}
                <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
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

                  <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-600/90 text-white border border-emerald-400 shadow-xl flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Verified Host</span>
                  </span>

                  {fullGallery.length > 1 && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-black/60 backdrop-blur-md border border-white/15 text-rose-300">
                      📸 {activePhotoIndex + 1} / {fullGallery.length}
                    </span>
                  )}
                </div>

                {/* Bottom Overlay Title Info */}
                <div className="absolute bottom-6 left-6 right-6 z-20 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-amber-300 text-xs font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{item.rating || 4.9}</span>
                      <span className="text-slate-400">
                        ({item.reviews && item.reviews > 0 ? `${item.reviews} verified reviews` : 'Verified Host'})
                      </span>
                    </div>

                    {(item as any).subCategory && (
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-bold">
                        {(item as any).subCategory}
                      </span>
                    )}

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

                  {Array.isArray(item.tags) && item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {item.tags.slice(0, 5).map((t: string) => (
                        <span key={t} className="px-2 py-0.5 rounded-md bg-white/10 backdrop-blur-sm border border-white/10 text-[10px] font-semibold text-slate-200">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}

                  {item.subtitle && (
                    <p className="text-slate-200 text-xs sm:text-sm font-medium drop-shadow">
                      {item.subtitle}
                    </p>
                  )}
                </div>
              </div>

              {/* Horizontal Thumbnail Navigation Strip */}
              {fullGallery.length > 1 && (
                <div className="p-3 bg-[#0a0f1d] border-t border-white/5 flex items-center justify-between gap-3 overflow-x-auto scrollbar-thin">
                  <div className="flex items-center gap-2.5">
                    {fullGallery.map((photo, pIdx) => {
                      const isActive = activePhotoIndex === pIdx;
                      return (
                        <button
                          key={pIdx}
                          type="button"
                          onClick={() => setActivePhotoIndex(pIdx)}
                          className={`relative w-16 h-12 rounded-xl overflow-hidden border-2 transition shrink-0 ${
                            isActive
                              ? 'border-rose-500 scale-105 shadow-md shadow-rose-500/30'
                              : 'border-white/10 opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={photo.uri} alt={photo.caption} className="w-full h-full object-cover" />
                          <span className="absolute bottom-0 inset-x-0 bg-black/80 text-[9px] text-slate-200 truncate px-1 text-center font-semibold">
                            {photo.tag}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setLightboxIndex(activePhotoIndex);
                      setIsLightboxOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-rose-500/20 text-rose-400 border border-white/10 hover:border-rose-500/40 text-xs font-bold transition flex items-center gap-1.5 shrink-0"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>View All ({fullGallery.length})</span>
                  </button>
                </div>
              )}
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

            {/* 📸 Dedicated Photo Gallery & Ambience Section: Only when partner uploaded multiple photos */}
            {fullGallery.length > 1 && (
              <div className="p-6 rounded-3xl bg-[#0b101e] border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Camera className="w-4 h-4 text-rose-400" />
                      <span>Photo Gallery & Ambience</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Verified photography of stage, dining, lighting and celebration setups
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLightboxIndex(0);
                      setIsLightboxOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Full Screen ({fullGallery.length})</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {fullGallery.slice(0, 6).map((photo, pIdx) => (
                    <div
                      key={pIdx}
                      onClick={() => {
                        setLightboxIndex(pIdx);
                        setIsLightboxOpen(true);
                      }}
                      className={`group relative rounded-2xl overflow-hidden border border-white/10 cursor-pointer ${
                        pIdx === 0 ? 'col-span-2 sm:col-span-2 h-48' : 'h-48'
                      }`}
                    >
                      <img
                        src={photo.uri}
                        alt={photo.caption}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-[10px] font-bold text-white border border-white/10">
                        {photo.tag}
                      </span>
                      <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between text-white">
                        <span className="text-xs font-bold truncate drop-shadow">{photo.caption}</span>
                        <ZoomIn className="w-3.5 h-3.5 text-rose-400 opacity-0 group-hover:opacity-100 transition shrink-0 ml-1" />
                      </div>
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
                <div className="text-xs text-slate-400 uppercase font-black tracking-wider">Starting Partner Rate</div>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-black text-white font-mono">₹{item.price.toLocaleString('en-IN')}</span>
                  <span className="text-xs text-slate-400">/ {item.priceUnit || (isTicket ? 'ticket' : 'booking')}</span>
                </div>
                <div className="text-[11px] text-emerald-400 font-bold mt-1">✓ ₹0 HappyLokam Platform Fee • Verified Pricing</div>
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
                          onClick={() => handleUpdateGuestCount(cnt)}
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
                        onChange={(e) => handleUpdateGuestCount(parseInt(e.target.value, 10) || 1)}
                        className="w-full mr-4 accent-rose-500 cursor-pointer"
                      />
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleUpdateGuestCount(Math.max(minGuestsAllowed, guestCount - 10))}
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
                            if (!isNaN(val)) handleUpdateGuestCount(Math.min(maxGuestsAllowed, Math.max(minGuestsAllowed, val)));
                          }}
                          className="w-14 text-center bg-black/40 border border-white/10 rounded-lg py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-rose-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleUpdateGuestCount(Math.min(maxGuestsAllowed, guestCount + 10))}
                          className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold text-xs"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Venue Booking Mode: Per-Plate vs Full Venue */}
                  {isVenueListing && selectedPackageIndex === null && (
                    <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">Venue Booking Type</span>
                        {effectiveVenueMode === 'PER_PLATE' && hallIncludedWithPlates && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            Hall Free w/ Plates
                          </span>
                        )}
                      </div>

                      {effectiveVenueMode === 'BOTH' ? (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedVenueOption('PER_PLATE')}
                            className={`p-2.5 rounded-xl border text-left transition ${
                              selectedVenueOption === 'PER_PLATE'
                                ? 'bg-rose-500/20 border-rose-500 text-white shadow-md'
                                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                            }`}
                          >
                            <div className="text-xs font-bold">🍽️ Per-Plate</div>
                            <div className="text-[10px] text-slate-300 mt-0.5">
                              From ₹{(vegPlateRate || nonVegPlateRate).toLocaleString('en-IN')}/plate
                            </div>
                            <div className="text-[9.5px] text-emerald-400 font-semibold mt-0.5">
                              {hallIncludedWithPlates ? 'Hall included free' : `+ ₹${hallRate.toLocaleString('en-IN')} hall`}
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedVenueOption('FULL_VENUE')}
                            className={`p-2.5 rounded-xl border text-left transition ${
                              selectedVenueOption === 'FULL_VENUE'
                                ? 'bg-rose-500/20 border-rose-500 text-white shadow-md'
                                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                            }`}
                          >
                            <div className="text-xs font-bold">🏛️ Full Venue Only</div>
                            <div className="text-[10px] text-slate-300 mt-0.5">
                              ₹{hallRate.toLocaleString('en-IN')}/day space
                            </div>
                            <div className="text-[9.5px] text-slate-400 mt-0.5">No food plates billed</div>
                          </button>
                        </div>
                      ) : (
                        <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300">
                          {effectiveVenueMode === 'FULL_VENUE'
                            ? `🏛️ Full Venue Space Rental • ₹${hallRate.toLocaleString('en-IN')}/day`
                            : `🍽️ Per-Plate Catering • ${hallIncludedWithPlates ? 'Venue hall complimentary with plates' : `+ ₹${hallRate.toLocaleString('en-IN')} hall rental`}`}
                        </div>
                      )}
                    </div>
                  )}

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

                  {/* Food Preference (Split Pure Veg + Non-Veg Plates) */}
                  {selectedPackageIndex === null && !isVenueFullOnly && (hasConfiguredVeg || hasConfiguredNonVeg) && (
                    <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Utensils className="w-4 h-4 text-rose-400" />
                          <div>
                            <div className="text-xs font-bold text-white">Food &amp; Catering Plates</div>
                            <div className="text-[11px] text-slate-400">Customize Veg &amp; Non-Veg plate count</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (hasConfiguredVeg && hasConfiguredNonVeg) {
                              const vShare = Math.round(guestCount * 0.6);
                              setVegPlatesCount(vShare);
                              setNonVegPlatesCount(guestCount - vShare);
                            } else if (hasConfiguredVeg) {
                              setVegPlatesCount(guestCount);
                            } else {
                              setNonVegPlatesCount(guestCount);
                            }
                          }}
                          className="text-[10px] font-bold px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-rose-300 transition shrink-0"
                        >
                          Match {guestCount} Guests
                        </button>
                      </div>

                      <div className="space-y-2.5 pt-1">
                        {hasConfiguredVeg && (
                          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                                <span>Pure Veg (₹{vegPlateRate}/plate)</span>
                              </div>
                              <div className="text-[10px] text-slate-300 mt-0.5 font-mono">
                                ₹{(vegPlateRate * effectiveVegPlates).toLocaleString('en-IN')}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleUpdateVegPlates(effectiveVegPlates - 25)}
                                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-xs"
                              >
                                -
                              </button>
                              <input
                                type="number"
                                min={0}
                                value={effectiveVegPlates}
                                onChange={(e) => handleUpdateVegPlates(Math.max(0, parseInt(e.target.value, 10) || 0))}
                                className="w-14 text-center bg-black/50 border border-white/15 rounded-lg py-1 text-xs font-mono font-bold text-white"
                              />
                              <button
                                type="button"
                                onClick={() => handleUpdateVegPlates(effectiveVegPlates + 25)}
                                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-xs"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        )}

                        {hasConfiguredNonVeg && (
                          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 text-xs font-bold text-rose-300">
                                <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                                <span>Non-Veg (₹{nonVegPlateRate}/plate)</span>
                              </div>
                              <div className="text-[10px] text-slate-300 mt-0.5 font-mono">
                                ₹{(nonVegPlateRate * effectiveNonVegPlates).toLocaleString('en-IN')}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleUpdateNonVegPlates(effectiveNonVegPlates - 25)}
                                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-xs"
                              >
                                -
                              </button>
                              <input
                                type="number"
                                min={0}
                                value={effectiveNonVegPlates}
                                onChange={(e) => handleUpdateNonVegPlates(Math.max(0, parseInt(e.target.value, 10) || 0))}
                                className="w-14 text-center bg-black/50 border border-white/15 rounded-lg py-1 text-xs font-mono font-bold text-white"
                              />
                              <button
                                type="button"
                                onClick={() => handleUpdateNonVegPlates(effectiveNonVegPlates + 25)}
                                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-xs"
                              >
                                +
                              </button>
                            </div>
                          </div>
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
                    <span className="font-bold text-rose-300">🎁 Curated Package: {selectedPackage.name}{selectedPackage.guests ? ` (up to ${selectedPackage.guests} guests)` : ''}{bookingDays > 1 ? ` × ${bookingDays} Days` : ''}</span>
                    <span className="font-mono text-white">₹{(Number(selectedPackage.price) * bookingDays).toLocaleString('en-IN')}</span>
                  </div>
                ) : (
                  <>
                    {hasBaseHall ? (
                      <div className="flex justify-between">
                        <span>Venue / Space Rental ({bookingDays} Day{bookingDays > 1 ? 's' : ''})</span>
                        <span className="font-mono text-white">₹{hallSubtotal.toLocaleString('en-IN')}</span>
                      </div>
                    ) : (isVenueListing && !isVenueFullOnly && hallIncludedWithPlates) ? (
                      <div className="flex justify-between text-emerald-400">
                        <span>Venue / Hall Space ({bookingDays} Day{bookingDays > 1 ? 's' : ''})</span>
                        <span className="font-mono font-bold">FREE w/ Plates</span>
                      </div>
                    ) : null}

                    {hasPerPlate && (hasConfiguredVeg || hasConfiguredNonVeg) && (
                      <>
                        {hasConfiguredVeg && effectiveVegPlates > 0 && (
                          <div className="flex justify-between text-emerald-300">
                            <span>Pure Veg ({effectiveVegPlates} × ₹{vegPlateRate}{bookingDays > 1 ? ` × ${bookingDays} Days` : ''})</span>
                            <span className="font-mono text-white">₹{(vegPlateRate * effectiveVegPlates * bookingDays).toLocaleString('en-IN')}</span>
                          </div>
                        )}
                        {hasConfiguredNonVeg && effectiveNonVegPlates > 0 && (
                          <div className="flex justify-between text-rose-300">
                            <span>Non-Veg ({effectiveNonVegPlates} × ₹{nonVegPlateRate}{bookingDays > 1 ? ` × ${bookingDays} Days` : ''})</span>
                            <span className="font-mono text-white">₹{(nonVegPlateRate * effectiveNonVegPlates * bookingDays).toLocaleString('en-IN')}</span>
                          </div>
                        )}
                      </>
                    )}
                    {hasPerPlate && !hasConfiguredVeg && !hasConfiguredNonVeg && (
                      <div className="flex justify-between">
                        <span>Catering ({guestCount} × ₹{plateRate}{bookingDays > 1 ? ` × ${bookingDays} Days` : ''})</span>
                        <span className="font-mono text-white">₹{platesSubtotal.toLocaleString('en-IN')}</span>
                      </div>
                    )}

                    {hasPerGuest && (
                      <div className="flex justify-between">
                        <span>Guest Attendance ({guestCount} × ₹{guestRate}{bookingDays > 1 ? ` × ${bookingDays} Days` : ''})</span>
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

                <div className="flex justify-between text-[11px] text-emerald-400">
                  <span>HappyLokam Platform Fee</span>
                  <span className="font-mono font-bold">₹0 (Free)</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Online Gateway Fee (2% on ₹{payableBeforeGateway.toLocaleString('en-IN')})</span>
                  <span className="font-mono">₹{razorpayCommission.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>GST on Gateway Fee (18% on 2%)</span>
                  <span className="font-mono">₹{razorpayGst.toFixed(2)}</span>
                </div>
                <div className="text-[10px] text-slate-400 pt-1">
                  Cancellation Policy: <strong className="text-slate-200">{(item as any).cancellationPolicy || 'FLEXIBLE'}</strong> (up to 100% wallet refund on eligible cancellations).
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
                    {selectedDate} {selectedTime ? `• ${selectedTime}` : ''} • {isTicket ? `Passes: ${quantity}` : isVenueFullOnly ? `${bookingDays} Day(s) • Full Venue • ${guestCount} Guests` : `${bookingDays} Day(s)${hasPerPlate ? ` • ${totalPlatesSelected || platesCount} Plates` : ` • ${guestCount} Guests`}`}
                  </div>
                  <div className="text-emerald-400 font-bold text-xs mt-1">
                    {paymentMode === 'TOKEN' && isEligibleForToken
                      ? `20% Lock Now: ₹${payableNow.toLocaleString('en-IN')} • Total: ₹${grandTotal.toLocaleString('en-IN')} (Balance at venue: ₹${balanceDueAtEvent.toLocaleString('en-IN')})`
                      : `Total: ₹${grandTotal.toLocaleString('en-IN')} (Incl. 2% Gateway + 18% GST)`}
                  </div>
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
                          {payableNow > 0
                            ? `Pay ₹${payableNow.toLocaleString('en-IN')} via Razorpay`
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
      {/* Fullscreen Photo Lightbox Modal */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col justify-between"
          onClick={() => setIsLightboxOpen(false)}
        >
          {/* Top Bar */}
          <div
            className="p-4 border-b border-white/10 flex items-center justify-between max-w-7xl mx-auto w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40 text-xs font-bold">
                {lightboxIndex + 1} / {fullGallery.length}
              </span>
              <span className="text-white text-sm font-bold truncate max-w-md">
                {item.title}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
              title="Close (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Main Photo Area */}
          <div
            className="relative flex-1 flex items-center justify-center p-4 max-w-6xl mx-auto w-full select-none"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={fullGallery[lightboxIndex]?.uri}
              alt={fullGallery[lightboxIndex]?.caption || item.title}
              className="max-h-[72vh] max-w-full object-contain rounded-2xl shadow-2xl border border-white/10 animate-in fade-in zoom-in-95 duration-300"
            />

            {/* Left Prev Arrow */}
            {lightboxIndex > 0 && (
              <button
                type="button"
                onClick={() => setLightboxIndex((prev) => prev - 1)}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/70 hover:bg-rose-600 text-white backdrop-blur-md border border-white/10 transition shadow-xl"
                title="Previous (Arrow Left)"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            {/* Right Next Arrow */}
            {lightboxIndex < fullGallery.length - 1 && (
              <button
                type="button"
                onClick={() => setLightboxIndex((prev) => prev + 1)}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/70 hover:bg-rose-600 text-white backdrop-blur-md border border-white/10 transition shadow-xl"
                title="Next (Arrow Right)"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Bottom Caption & Thumbnail Strip */}
          <div
            className="p-4 border-t border-white/10 bg-black/40 max-w-7xl mx-auto w-full space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-rose-600 text-white font-bold uppercase text-[10px]">
                  {fullGallery[lightboxIndex]?.tag || 'Celebration'}
                </span>
                <span className="text-slate-200 font-medium">
                  {fullGallery[lightboxIndex]?.caption}
                </span>
              </div>
              <span className="text-slate-400 text-[11px] hidden sm:inline">
                Use ← / → keys to browse • Esc to close
              </span>
            </div>

            <div className="flex items-center justify-center gap-2 overflow-x-auto py-1">
              {fullGallery.map((photo, tIdx) => (
                <button
                  key={tIdx}
                  type="button"
                  onClick={() => setLightboxIndex(tIdx)}
                  className={`w-14 h-10 rounded-lg overflow-hidden border-2 transition shrink-0 ${
                    lightboxIndex === tIdx
                      ? 'border-rose-500 scale-110 shadow-lg shadow-rose-500/40'
                      : 'border-white/10 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={photo.uri} alt={photo.caption} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Sticky Bottom Reservation Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0b101e]/95 backdrop-blur-xl border-t border-white/10 px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            {paymentMode === 'TOKEN' && isEligibleForToken ? '20% Date Lock Token' : 'Total Payable'}
          </div>
          <div className="text-lg font-black text-emerald-400 font-mono truncate">
            ₹{payableNow.toLocaleString('en-IN')}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsBookingModalOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 text-white font-extrabold text-sm shadow-lg shadow-rose-600/30 shrink-0"
        >
          {isTicket ? 'Book Pass' : 'Reserve Now'} →
        </button>
      </div>
    </div>
  );
}
