'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Loader2,
  ArrowRight,
  ArrowLeft,
  MapPin,
  Car,
  Utensils,
  Sparkles,
  Building2,
  ShieldCheck,
  CheckCircle2,
  Navigation,
  Trash2,
  Image as ImageIcon,
  ChevronLeft
} from 'lucide-react';




import { toast } from 'sonner';
import { authFetch } from '@/lib/auth-fetch';
import { PARTNER_CATEGORIES } from '@/constants/partnerTaxonomy';
import { PartnerClassificationSection } from '@/components/PartnerClassificationSection';

const CATEGORIES = PARTNER_CATEGORIES.map((c) => ({ id: c.id, label: `${c.icon} ${c.label}` }));

const CELEBRATION_TYPES = [
  { id: 'WEDDING', label: '💍 Wedding & Engagement', icon: '💍' },
  { id: 'BIRTHDAY', label: '🎂 Birthday & Milestone Party', icon: '🎂' },
  { id: 'OFFICE_EVENTS', label: '🏢 Corporate & Office Events', icon: '🏢' },
  { id: 'ANNIVERSARY', label: '🥂 Anniversary & Romance', icon: '🥂' },
  { id: 'COCKTAIL_PARTY', label: '🎶 Cocktail & Social Night', icon: '🎶' },
  { id: 'FESTIVE', label: '🌸 Festive & Religious Puja', icon: '🌸' },
  { id: 'REUNION', label: '🎓 Farewell & Reunion', icon: '🎓' },
  { id: 'BABY_SHOWER', label: '👶 Baby Shower & Naming', icon: '👶' },
];

export default function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const listingId = resolvedParams.id;

  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [detectingGps, setDetectingGps] = useState(false);
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    name: '',
    category: 'VENUE',
    subCategory: '',
    tags: [] as string[],
    description: '',
    city: 'Patna',
    location: '',
    mapUrl: '',
    latitude: '',
    longitude: '',
    price: '',
    venueBookingMode: 'BOTH' as 'PER_PLATE' | 'FULL_VENUE' | 'BOTH',
    hallIncludedWithPlates: true,
    baseHallPrice: '',
    pricePerPlateVeg: '',
    pricePerPlateNonVeg: '',
    minGuests: '50',
    maxGuests: '500',
    images: [] as string[],
    supportedCelebrations: ['WEDDING', 'BIRTHDAY', 'OFFICE_EVENTS'] as string[],
    celebrationPricing: {
      WEDDING: { baseHallPrice: '25000', pricePerPlateVeg: '850', pricePerPlateNonVeg: '1150' },
      BIRTHDAY: { baseHallPrice: '15000', pricePerPlateVeg: '650', pricePerPlateNonVeg: '950' },
      OFFICE_EVENTS: { baseHallPrice: '20000', pricePerPlateVeg: '750', pricePerPlateNonVeg: '1050' },
    } as Record<string, { baseHallPrice?: string; pricePerPlateVeg?: string; pricePerPlateNonVeg?: string }>,
    amenities: {
      twoWheelerParking: '50',
      fourWheelerParking: '25',
      hasValetParking: true,
      hasAc: true,
      hasPowerBackup: true,
      hasDjSound: true,
      hasBridalRoom: true,
      outsideCateringAllowed: false,
    },
    cateringCuisines: ['North Indian', 'South Indian', 'Mughlai', 'Live Chaat', 'Desserts'] as string[],
    photoTeamSize: '2 Photographers + 1 Cinematographer + 1 Drone Pilot',
    photoDeliveryWeeks: '3 Weeks',
    photoAlbumPages: '40 Sheets (80 Pages)',
    photoHas4kTeaser: true,
    photoHasDrone: true,
    djSoundTier: 'Grand Banquet Setup (Dual Tops + Dual Subs)',
    djIncludedHours: '4 Hours',
    djColdPyroPrice: '4000',
    djDryIcePrice: '5000',
    decorFloralType: 'Fresh Exotic Flowers',
    decorStageDimensions: '24 ft × 12 ft Stage Backdrop',
    decorHasNeonSign: true,
    makeupTechnique: 'HD Bridal Makeup',
    makeupFamilyRate: '2500',
    makeupDoorstep: true,
    panditCeremonies: ['Vivah Sanskar (Wedding)', 'Satyanarayan Katha', 'Griha Pravesh'] as string[],
    panditHawanKitPrice: '2500',
    panditHawanKitIncluded: true,
    addOnServices: [] as any[],
    customServices: [] as any[],
    packages: [] as any[],
  });

  useEffect(() => {
    const fetchListing = async () => {
      try {
        setInitialLoading(true);
        const res = await authFetch(`/api/v1/listings/${listingId}`);
        if (!res.ok) throw new Error('Failed to load listing details');
        const json = await res.json();
        const data = json.data || json;

        if (data) {
          const ap = data.amenitiesPolicy || {};
          setFormData({
            name: data.name || data.title || '',
            category: data.category || 'VENUE',
            subCategory: data.subCategory || ap.subCategory || '',
            tags: Array.isArray(data.tags) && data.tags.length > 0 ? data.tags : (Array.isArray(ap.tags) ? ap.tags : []),
            description: data.description || '',
            city: data.city || data.location || 'Patna',
            location: data.location || data.city || '',
            mapUrl: data.mapUrl || '',
            latitude: data.latitude ? String(data.latitude) : '',
            longitude: data.longitude ? String(data.longitude) : '',
            price: data.price !== undefined ? String(data.price) : (data.pricing ? String(data.pricing) : ''),
            venueBookingMode: (() => {
              const rawM = String(data.venueBookingMode || ap.venueBookingMode || '').toUpperCase();
              if (rawM === 'PER_PLATE' || rawM === 'FULL_VENUE' || rawM === 'BOTH') return rawM as 'PER_PLATE' | 'FULL_VENUE' | 'BOTH';
              const h = Number(data.baseHallPrice || 0);
              const v = Number(data.pricePerPlateVeg || data.pricePerPlate || 0);
              if (h > 0 && v > 0) return 'BOTH';
              if (v > 0) return 'PER_PLATE';
              return 'FULL_VENUE';
            })(),
            hallIncludedWithPlates: typeof ap.hallIncludedWithPlates === 'boolean'
              ? ap.hallIncludedWithPlates
              : Number(data.baseHallPrice || 0) === 0,
            baseHallPrice: data.baseHallPrice !== undefined && data.baseHallPrice !== null ? String(data.baseHallPrice) : (data.price !== undefined ? String(data.price) : ''),
            pricePerPlateVeg: (data.pricePerPlateVeg ?? data.pricePerPlate) !== undefined && (data.pricePerPlateVeg ?? data.pricePerPlate) !== null ? String(data.pricePerPlateVeg ?? data.pricePerPlate) : '',
            pricePerPlateNonVeg: data.pricePerPlateNonVeg !== undefined && data.pricePerPlateNonVeg !== null ? String(data.pricePerPlateNonVeg) : '',
            minGuests: data.minGuests ? String(data.minGuests) : (data.capacity ? String(Math.max(10, Math.floor(data.capacity * 0.2))) : '50'),
            maxGuests: data.capacity ? String(data.capacity) : '500',
            images: Array.isArray(data.images) ? data.images : [],
            supportedCelebrations: Array.isArray(data.supportedCelebrations) && data.supportedCelebrations.length > 0
              ? data.supportedCelebrations
              : ['WEDDING', 'BIRTHDAY', 'OFFICE_EVENTS'],
            celebrationPricing: data.celebrationPricing || {
              WEDDING: { baseHallPrice: '25000', pricePerPlateVeg: '850', pricePerPlateNonVeg: '1150' },
              BIRTHDAY: { baseHallPrice: '15000', pricePerPlateVeg: '650', pricePerPlateNonVeg: '950' },
              OFFICE_EVENTS: { baseHallPrice: '20000', pricePerPlateVeg: '750', pricePerPlateNonVeg: '1050' },
            },
            amenities: {
              twoWheelerParking: ap.twoWheelerParking !== undefined && ap.twoWheelerParking !== null ? String(ap.twoWheelerParking) : '50',
              fourWheelerParking: ap.fourWheelerParking !== undefined && ap.fourWheelerParking !== null ? String(ap.fourWheelerParking) : '25',
              hasValetParking: ap.hasValetParking ?? true,
              hasAc: ap.hasAc ?? true,
              hasPowerBackup: ap.hasPowerBackup ?? true,
              hasDjSound: ap.hasDjSound ?? true,
              hasBridalRoom: ap.hasBridalRoom ?? true,
              outsideCateringAllowed: ap.outsideCateringAllowed ?? false,
            },
            cateringCuisines: Array.isArray(ap.cuisines) ? ap.cuisines : ['North Indian', 'South Indian', 'Mughlai', 'Live Chaat', 'Desserts'],
            photoTeamSize: ap.photoTeamSize ?? '2 Photographers + 1 Cinematographer + 1 Drone Pilot',
            photoDeliveryWeeks: ap.photoDeliveryWeeks ?? '3 Weeks',
            photoAlbumPages: ap.photoAlbumPages ?? '40 Sheets (80 Pages)',
            photoHas4kTeaser: ap.photoHas4kTeaser ?? true,
            photoHasDrone: ap.photoHasDrone ?? true,
            djSoundTier: ap.djSoundTier ?? 'Grand Banquet Setup (Dual Tops + Dual Subs)',
            djIncludedHours: ap.djIncludedHours ?? '4 Hours',
            djColdPyroPrice: ap.specialFxRates?.coldPyroPrice !== undefined && ap.specialFxRates?.coldPyroPrice !== null ? String(ap.specialFxRates.coldPyroPrice) : '4000',
            djDryIcePrice: ap.specialFxRates?.dryIcePrice !== undefined && ap.specialFxRates?.dryIcePrice !== null ? String(ap.specialFxRates.dryIcePrice) : '5000',
            decorFloralType: ap.floralType ?? 'Fresh Exotic Flowers',
            decorStageDimensions: ap.stageDimensions ?? '24 ft × 12 ft Stage Backdrop',
            decorHasNeonSign: ap.hasCustomNeonSign ?? true,
            makeupTechnique: ap.makeupTechnique ?? 'HD Bridal Makeup',
            makeupFamilyRate: ap.familyMakeupRatePerPerson !== undefined && ap.familyMakeupRatePerPerson !== null ? String(ap.familyMakeupRatePerPerson) : '2500',
            makeupDoorstep: ap.isDoorstepAvailable ?? true,
            panditCeremonies: Array.isArray(ap.supportedCeremonies) ? ap.supportedCeremonies : ['Vivah Sanskar (Wedding)', 'Satyanarayan Katha', 'Griha Pravesh'],
            panditHawanKitPrice: ap.hawanSamagriPrice !== undefined && ap.hawanSamagriPrice !== null ? String(ap.hawanSamagriPrice) : '2500',
            panditHawanKitIncluded: ap.hawanSamagriIncluded ?? true,
            addOnServices: Array.isArray(data.addOnServices) ? data.addOnServices : (Array.isArray(ap.addOnServices) ? ap.addOnServices : []),
            customServices: Array.isArray(data.customServices) ? data.customServices : (Array.isArray(ap.customServices) ? ap.customServices : []),
            packages: Array.isArray(data.packages) ? data.packages : (Array.isArray(ap.packages) ? ap.packages : []),
          });
        }
      } catch (err: any) {
        toast.error(err.message || 'Could not fetch listing details');
      } finally {
        setInitialLoading(false);
      }
    };

    fetchListing();
  }, [listingId]);

  const handleNext = () => setStep((s) => Math.min(5, s + 1));
  const handlePrev = () => setStep((s) => Math.max(1, s - 1));

  const toggleCelebration = (id: string) => {
    setFormData((prev) => {
      const exists = prev.supportedCelebrations.includes(id);
      const updatedCelebs = exists
        ? prev.supportedCelebrations.filter((c) => c !== id)
        : [...prev.supportedCelebrations, id];

      const updatedPricing = { ...prev.celebrationPricing };
      if (!exists && !updatedPricing[id]) {
        updatedPricing[id] = { baseHallPrice: '20000', pricePerPlateVeg: '750', pricePerPlateNonVeg: '1050' };
      }
      return { ...prev, supportedCelebrations: updatedCelebs, celebrationPricing: updatedPricing };
    });
  };

  const updateCelebPrice = (
    celebId: string,
    field: 'baseHallPrice' | 'pricePerPlateVeg' | 'pricePerPlateNonVeg',
    val: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      celebrationPricing: {
        ...prev.celebrationPricing,
        [celebId]: {
          ...(prev.celebrationPricing[celebId] || {}),
          [field]: val,
        },
      },
    }));
  };

  const detectLiveGPS = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }
    setDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        setFormData((prev) => ({
          ...prev,
          latitude: lat,
          longitude: lng,
          mapUrl: `https://www.google.com/maps?q=${lat},${lng}`,
        }));
        setDetectingGps(false);
        toast.success(`GPS Coordinates pinned: ${lat}, ${lng}`);
      },
      (err) => {
        setDetectingGps(false);
        toast.error('Failed to get current location: ' + err.message);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const [uploadingImage, setUploadingImage] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    const fileList = Array.from(files);

    for (const file of fileList) {
      if (file.size > 15 * 1024 * 1024) {
        toast.error(`"${file.name}" exceeds 15MB size limit`);
        continue;
      }

      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });

      const base64Data = await base64Promise;
      if (!base64Data) continue;

      try {
        const uploadRes = await authFetch('/api/v1/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: base64Data }),
        });

        if (uploadRes.ok) {
          const resJson = await uploadRes.json();
          const uploadedUrl = resJson.url || resJson.relativePath;
          if (!uploadedUrl) {
            toast.error(`Upload server did not return a URL for "${file.name}".`);
            continue;
          }
          setFormData((prev) => ({
            ...prev,
            images: [...prev.images, uploadedUrl],
          }));
          toast.success(`Uploaded ${file.name}`);
        } else {
          const errData = await uploadRes.json().catch(() => ({}));
          toast.error(errData.error || `Failed to upload "${file.name}".`);
        }
      } catch (uploadErr: any) {
        toast.error(uploadErr?.message || `Network error uploading "${file.name}".`);
      }
    }
    setUploadingImage(false);
    e.target.value = '';
  };

  const handleImageAdd = (url: string) => {
    if (!url.trim()) return;
    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, url.trim()],
    }));
  };

  const handleImageRemove = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error('Please enter a listing name');
      setStep(1);
      return;
    }

    try {
      setLoading(true);
      const parsedHall = formData.baseHallPrice ? parseFloat(formData.baseHallPrice) : 0;
      const parsedVeg = formData.pricePerPlateVeg ? parseFloat(formData.pricePerPlateVeg) : 0;
      const parsedNonVeg = formData.pricePerPlateNonVeg ? parseFloat(formData.pricePerPlateNonVeg) : 0;
      const isVenueCat = formData.category === 'VENUE';
      const finalBaseHall = isVenueCat
        ? (formData.venueBookingMode === 'PER_PLATE' && formData.hallIncludedWithPlates ? 0 : parsedHall)
        : 0;
      const finalVegPlate = isVenueCat && formData.venueBookingMode === 'FULL_VENUE' ? 0 : parsedVeg;
      const finalNonVegPlate = isVenueCat && formData.venueBookingMode === 'FULL_VENUE' ? 0 : parsedNonVeg;
      const effectiveBase = parseFloat(formData.price) || (finalBaseHall > 0 ? finalBaseHall : finalVegPlate * (parseInt(formData.minGuests, 10) || 50));

      const payload = {
        name: formData.name,
        category: formData.category,
        subCategory: formData.subCategory.trim() || null,
        tags: formData.tags || [],
        description: formData.description,
        city: formData.city,
        location: formData.location || `${formData.name}, ${formData.city}`,
        mapUrl: formData.mapUrl,
        latitude: formData.latitude ? parseFloat(formData.latitude) : null,
        longitude: formData.longitude ? parseFloat(formData.longitude) : null,
        price: effectiveBase,
        pricing: effectiveBase,
        baseHallPrice: isVenueCat ? finalBaseHall : undefined,
        pricePerPlateVeg: isVenueCat || formData.category === 'CATERING' ? finalVegPlate : undefined,
        pricePerPlate: isVenueCat || formData.category === 'CATERING' ? finalVegPlate : undefined,
        pricePerPlateNonVeg: isVenueCat || formData.category === 'CATERING' ? finalNonVegPlate : undefined,
        capacity: parseInt(formData.maxGuests, 10) || 500,
        maxGuests: parseInt(formData.maxGuests, 10) || 500,
        minGuests: parseInt(formData.minGuests, 10) || 1,
        images: formData.images.filter(Boolean),
        supportedCelebrations: formData.supportedCelebrations,
        celebrationPricing: formData.celebrationPricing,
        addOnServices: formData.addOnServices,
        customServices: formData.customServices,
        packages: formData.packages,
        amenitiesPolicy: {
          ...formData.amenities,
          category: formData.category,
          subCategory: formData.subCategory.trim() || undefined,
          tags: formData.tags || [],
          venueBookingMode: isVenueCat ? formData.venueBookingMode : undefined,
          hallIncludedWithPlates: isVenueCat ? formData.hallIncludedWithPlates : undefined,
          cuisines: formData.cateringCuisines,
          photoTeamSize: formData.photoTeamSize,
          photoDeliveryWeeks: formData.photoDeliveryWeeks,
          photoAlbumPages: formData.photoAlbumPages,
          photoHas4kTeaser: formData.photoHas4kTeaser,
          photoHasDrone: formData.photoHasDrone,
          djSoundTier: formData.djSoundTier,
          djIncludedHours: formData.djIncludedHours,
          specialFxRates: {
            coldPyroPrice: Number.isFinite(parseFloat(formData.djColdPyroPrice)) ? parseFloat(formData.djColdPyroPrice) : 0,
            dryIcePrice: Number.isFinite(parseFloat(formData.djDryIcePrice)) ? parseFloat(formData.djDryIcePrice) : 0,
          },
          floralType: formData.decorFloralType,
          stageDimensions: formData.decorStageDimensions,
          hasCustomNeonSign: formData.decorHasNeonSign,
          makeupTechnique: formData.makeupTechnique,
          familyMakeupRatePerPerson: Number.isFinite(parseFloat(formData.makeupFamilyRate)) ? parseFloat(formData.makeupFamilyRate) : 0,
          isDoorstepAvailable: formData.makeupDoorstep,
          supportedCeremonies: formData.panditCeremonies,
          hawanSamagriPrice: Number.isFinite(parseFloat(formData.panditHawanKitPrice)) ? parseFloat(formData.panditHawanKitPrice) : 0,
          hawanSamagriIncluded: formData.panditHawanKitIncluded,
        },
      };

      const res = await authFetch(`/api/v1/listings/${listingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || 'Failed to update listing');
      }

      toast.success('Listing updated successfully!');
      router.push('/partner/listings');
    } catch (err: any) {
      toast.error(err.message || 'Error updating listing');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-[#07090e] flex items-center justify-center text-white">
        <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07090e] text-zinc-200 pb-20 selection:bg-rose-500 selection:text-white">
      {/* Top Header */}
      <div className="border-b border-white/10 bg-[#0c1017]/80 backdrop-blur-xl sticky top-0 z-30 px-4 sm:px-6 py-3 sm:py-4">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/partner/listings"
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition"
            >
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-rose-500" />
                Edit Listing
              </h1>
              <p className="text-xs text-zinc-400">Update celebration services and venue details</p>
            </div>
          </div>

          {/* Stepper Progress */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                onClick={() => setStep(s)}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full text-xs font-bold transition flex items-center justify-center border ${step === s
                  ? 'bg-rose-600 text-white border-rose-500 shadow-[0_0_12px_rgba(225,29,72,0.5)]'
                  : step > s
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                    : 'bg-white/5 text-zinc-500 border-white/10'
                  }`}
              >
                {step > s ? '✓' : s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {/* Step Header */}
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-rose-500">
            Step {step} of 5
          </span>
          <h2 className="text-2xl font-bold text-white mt-1">
            {step === 1 && 'Basic Listing Information & GPS Location'}
            {step === 2 && 'Base Pricing & Capacity'}
            {step === 3 && (formData.category === 'VENUE' || formData.category === 'CATERING' ? 'Supported Celebrations & Per-Event Plate Rates' : 'Supported Celebrations & Event Package Rates')}
            {step === 4 && (formData.category === 'VENUE' ? 'Amenities, Parking & House Policies' : 'Service Specifications & Deliverables')}
            {step === 5 && 'Venue Photos & Media Gallery'}
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            {step === 1 && 'Set the name, category, and precise Google Maps coordinates for customers.'}
            {step === 2 && 'Define your starting price and capacity.'}
            {step === 3 && 'Customize rates for each supported celebration type.'}
            {step === 4 && (formData.category === 'VENUE' ? 'Highlight parking space, valet, air conditioning, and house policies.' : 'Highlight included equipment, deliverables, and service policies.')}
            {step === 5 && 'Showcase high-resolution photos of your setups, portfolio, and previous celebrations.'}
          </p>
        </div>

        {/* Step 1: Basics & GPS */}
        {step === 1 && (
          <div className="space-y-6 bg-zinc-900/40 p-6 sm:p-8 rounded-3xl border border-white/10 backdrop-blur-xl">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                Venue or Service Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Royal Crystal Banquet & Palace"
                className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-base focus:border-rose-500 focus:outline-none"
              />
            </div>

            <PartnerClassificationSection
              category={formData.category}
              subCategory={formData.subCategory}
              tags={formData.tags}
              onCategoryChange={(cat) => setFormData({ ...formData, category: cat })}
              onSubCategoryChange={(sub) => setFormData({ ...formData, subCategory: sub })}
              onTagsChange={(nextTags) => setFormData({ ...formData, tags: nextTags })}
              theme="dark"
            />

            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                City
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="e.g. Patna"
                className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                Full Physical Address
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g. Bailey Road, Near Saguna More, Danapur, Patna - 801503"
                className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm focus:border-rose-500 focus:outline-none"
              />
            </div>

            {/* GPS Location & Maps Card */}
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Navigation className="w-4 h-4 text-rose-500" />
                    Precise GPS Coordinates
                  </h4>
                  <p className="text-xs text-zinc-400">
                    Auto-detect your location or paste Google Maps URL so users can get 1-tap navigation
                  </p>
                </div>
                <button
                  type="button"
                  onClick={detectLiveGPS}
                  disabled={detectingGps}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-md transition disabled:opacity-50"
                >
                  {detectingGps ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <MapPin className="w-4 h-4" />
                  )}
                  {detectingGps ? 'Detecting...' : 'Pin Live GPS'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Latitude</label>
                  <input
                    type="text"
                    value={formData.latitude}
                    onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                    placeholder="25.612345"
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Longitude</label>
                  <input
                    type="text"
                    value={formData.longitude}
                    onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                    placeholder="85.145678"
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Google Maps Direct URL</label>
                <input
                  type="url"
                  value={formData.mapUrl}
                  onChange={(e) => setFormData({ ...formData, mapUrl: e.target.value })}
                  placeholder="https://maps.google.com/?q=..."
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                Detailed Description & Highlights
              </label>
              <textarea
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your venue, halls, stage decor, catering varieties, air conditioning, and why customers love celebrating here..."
                className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Step 2: Pricing & Capacity */}
        {step === 2 && (
          <div className="space-y-6 bg-zinc-900/40 p-6 sm:p-8 rounded-3xl border border-white/10 backdrop-blur-xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                  Base Starting Price (₹) *
                </label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="25000"
                  className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-base focus:border-rose-500 focus:outline-none font-semibold"
                />
                <span className="text-xs text-zinc-500 mt-1 block">Default minimum booking / hall price</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                  Maximum Guest Capacity (People) *
                </label>
                <input
                  type="number"
                  value={formData.maxGuests}
                  onChange={(e) => setFormData({ ...formData, maxGuests: e.target.value })}
                  placeholder="500"
                  className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-base focus:border-rose-500 focus:outline-none"
                />
                <span className="text-xs text-zinc-500 mt-1 block">Floating or banquet seating capacity</span>
              </div>
            </div>

            {formData.category === 'VENUE' && (
              <div className="p-4 sm:p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-white">Venue Booking Mode &amp; Per-Plate / Full-Venue Rates</h4>
                  <p className="text-xs text-zinc-400 mt-0.5">Configure whether customers book by plate, full venue space, or choose either mode.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {([
                    { id: 'PER_PLATE', title: '🍽️ Per-Plate Only', desc: 'Pay per plate' },
                    { id: 'FULL_VENUE', title: '🏛️ Full Venue Only', desc: 'Space / hall rental' },
                    { id: 'BOTH', title: '⚡ Both Options', desc: 'Customer chooses' },
                  ] as const).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          venueBookingMode: m.id,
                          hallIncludedWithPlates: m.id === 'PER_PLATE' ? true : prev.hallIncludedWithPlates,
                        }))
                      }
                      className={`p-3 rounded-xl border text-left transition ${
                        formData.venueBookingMode === m.id
                          ? 'bg-rose-600/20 border-rose-500 text-white'
                          : 'bg-white/5 border-white/10 text-zinc-400 hover:border-white/20'
                      }`}
                    >
                      <div className="text-xs font-bold">{m.title}</div>
                      <div className="text-[10px] text-zinc-400 mt-0.5">{m.desc}</div>
                    </button>
                  ))}
                </div>

                {formData.venueBookingMode !== 'FULL_VENUE' && (
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-200 cursor-pointer bg-white/5 px-3 py-2 rounded-xl border border-white/10">
                    <input
                      type="checkbox"
                      checked={formData.hallIncludedWithPlates}
                      onChange={(e) => setFormData({ ...formData, hallIncludedWithPlates: e.target.checked })}
                      className="accent-rose-500 w-4 h-4"
                    />
                    <span>Hall rental included FREE with Per-Plate booking</span>
                  </label>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(formData.venueBookingMode !== 'PER_PLATE' || !formData.hallIncludedWithPlates) && (
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                        {formData.venueBookingMode === 'FULL_VENUE' ? 'Full Venue Rental / Day (₹) *' : 'Base Hall Rental (₹)'}
                      </label>
                      <input
                        type="number"
                        value={formData.baseHallPrice}
                        onChange={(e) => setFormData({ ...formData, baseHallPrice: e.target.value })}
                        placeholder="25000"
                        className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white font-semibold"
                      />
                    </div>
                  )}
                  {formData.venueBookingMode !== 'FULL_VENUE' && (
                    <>
                      <div>
                        <label className="block text-[11px] font-semibold text-emerald-400 mb-1">Veg Price / Plate (₹) *</label>
                        <input
                          type="number"
                          value={formData.pricePerPlateVeg}
                          onChange={(e) => setFormData({ ...formData, pricePerPlateVeg: e.target.value })}
                          placeholder="750"
                          className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-emerald-400 font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-rose-400 mb-1">Non-Veg Price / Plate (₹)</label>
                        <input
                          type="number"
                          value={formData.pricePerPlateNonVeg}
                          onChange={(e) => setFormData({ ...formData, pricePerPlateNonVeg: e.target.value })}
                          placeholder="1050"
                          className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-rose-400 font-semibold"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
              <div>
                <span className="font-bold block">HappyLokam Price Transparency</span>
                Customers will see this starting price on discovery cards. Detailed per-plate catering and event packages can be customized in the next step.
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Celebrations & Custom Pricing Matrix */}
        {step === 3 && (
          <div className="space-y-6 bg-zinc-900/40 p-6 sm:p-8 rounded-3xl border border-white/10 backdrop-blur-xl">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
                Select Celebrations You Host
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {CELEBRATION_TYPES.map((celeb) => {
                  const selected = formData.supportedCelebrations.includes(celeb.id);
                  return (
                    <button
                      key={celeb.id}
                      type="button"
                      onClick={() => toggleCelebration(celeb.id)}
                      className={`p-3 rounded-2xl border text-left transition flex items-center gap-2.5 ${selected
                        ? 'bg-rose-600/20 border-rose-500 text-white shadow-[0_0_15px_rgba(225,29,72,0.2)]'
                        : 'bg-white/5 border-white/10 text-zinc-400 hover:border-white/20'
                        }`}
                    >
                      <span className="text-lg">{celeb.icon}</span>
                      <span className="text-xs font-semibold">{celeb.label.replace(/^\S+\s*/, '')}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Rates Table for selected celebrations */}
            <div className="space-y-4 pt-4 border-t border-white/10">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-rose-500" />
                {formData.category === 'VENUE' || formData.category === 'CATERING' ? 'Catering & Rates per Celebration' : 'Service Package Rates per Celebration'}
              </h3>

              <div className="space-y-3">
                {formData.supportedCelebrations.map((celebId) => {
                  const celeb = CELEBRATION_TYPES.find((c) => c.id === celebId);
                  const p = formData.celebrationPricing[celebId] || {};
                  const isVenue = formData.category === 'VENUE';
                  const isCatering = formData.category === 'CATERING';

                  return (
                    <div
                      key={celebId}
                      className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{celeb?.icon}</span>
                        <div>
                          <span className="text-sm font-bold text-white block">
                            {celeb?.label}
                          </span>
                          <span className="text-[11px] text-zinc-400">Custom pricing for this celebration</span>
                        </div>
                      </div>

                      {isVenue && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[11px] text-zinc-400 mb-1">Base Hall Price (₹)</label>
                            <input
                              type="number"
                              value={p.baseHallPrice || ''}
                              onChange={(e) => updateCelebPrice(celebId, 'baseHallPrice', e.target.value)}
                              placeholder="25000"
                              className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white font-semibold"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-zinc-400 mb-1">Veg Plate Rate (₹)</label>
                            <input
                              type="number"
                              value={p.pricePerPlateVeg || ''}
                              onChange={(e) => updateCelebPrice(celebId, 'pricePerPlateVeg', e.target.value)}
                              placeholder="750"
                              className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-emerald-400 font-semibold"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-zinc-400 mb-1">Non-Veg Plate Rate (₹)</label>
                            <input
                              type="number"
                              value={p.pricePerPlateNonVeg || ''}
                              onChange={(e) => updateCelebPrice(celebId, 'pricePerPlateNonVeg', e.target.value)}
                              placeholder="1050"
                              className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-rose-400 font-semibold"
                            />
                          </div>
                        </div>
                      )}

                      {isCatering && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] text-zinc-400 mb-1">Veg Plate Rate (₹)</label>
                            <input
                              type="number"
                              value={p.pricePerPlateVeg || ''}
                              onChange={(e) => updateCelebPrice(celebId, 'pricePerPlateVeg', e.target.value)}
                              placeholder="650"
                              className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-emerald-400 font-semibold"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-zinc-400 mb-1">Non-Veg Plate Rate (₹)</label>
                            <input
                              type="number"
                              value={p.pricePerPlateNonVeg || ''}
                              onChange={(e) => updateCelebPrice(celebId, 'pricePerPlateNonVeg', e.target.value)}
                              placeholder="850"
                              className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-rose-400 font-semibold"
                            />
                          </div>
                        </div>
                      )}

                      {!isVenue && !isCatering && (
                        <div>
                          <label className="block text-[11px] text-zinc-400 mb-1">
                            {formData.category === 'PHOTOGRAPHY' ? 'Photo & Cinema Package Rate for this Celebration (₹)' :
                              formData.category === 'DJ_MUSIC' ? 'DJ & Sound Setup Rate for this Celebration (₹)' :
                                formData.category === 'DECORATION' ? 'Decor Theme Package Rate for this Celebration (₹)' :
                                  formData.category === 'MAKEUP' ? 'Bridal / Event Makeup Rate for this Celebration (₹)' :
                                    formData.category === 'PRIEST_PANDIT' ? 'Ceremony Dakshina for this Celebration (₹)' :
                                      'Service Rate for this Celebration (₹)'}
                          </label>
                          <input
                            type="number"
                            value={p.baseHallPrice || ''}
                            onChange={(e) => updateCelebPrice(celebId, 'baseHallPrice', e.target.value)}
                            placeholder="15000"
                            className="w-full max-w-xs bg-zinc-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-rose-400 font-bold"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Category-Scoped Amenities & Specifications */}
        {step === 4 && (
          <div className="space-y-6 bg-zinc-900/40 p-6 sm:p-8 rounded-3xl border border-white/10 backdrop-blur-xl">
            {formData.category === 'VENUE' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                      <Car className="w-4 h-4 inline mr-1 text-rose-500" />
                      Two-Wheeler Parking (Slots)
                    </label>
                    <input
                      type="number"
                      value={formData.amenities.twoWheelerParking}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          amenities: { ...formData.amenities, twoWheelerParking: e.target.value },
                        })
                      }
                      placeholder="50"
                      className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                      <Car className="w-4 h-4 inline mr-1 text-rose-500" />
                      Four-Wheeler Parking (Cars)
                    </label>
                    <input
                      type="number"
                      value={formData.amenities.fourWheelerParking}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          amenities: { ...formData.amenities, fourWheelerParking: e.target.value },
                        })
                      }
                      placeholder="25"
                      className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {[
                    { key: 'hasValetParking', label: 'Valet Parking Available' },
                    { key: 'hasAc', label: 'Central Air Conditioning (AC)' },
                    { key: 'hasPowerBackup', label: '100% Generator Power Backup' },
                    { key: 'hasDjSound', label: 'In-House Sound & DJ Console' },
                    { key: 'hasBridalRoom', label: 'Complimentary Bridal Dressing Room' },
                    { key: 'outsideCateringAllowed', label: 'Outside Catering Allowed' },
                  ].map(({ key, label }) => {
                    const checked = (formData.amenities as any)[key];
                    return (
                      <label
                        key={key}
                        className={`p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition ${checked
                          ? 'bg-rose-500/10 border-rose-500/40 text-white'
                          : 'bg-white/5 border-white/10 text-zinc-400'
                          }`}
                      >
                        <span className="text-xs font-medium">{label}</span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              amenities: { ...formData.amenities, [key]: e.target.checked },
                            })
                          }
                          className="w-4 h-4 text-rose-600 rounded"
                        />
                      </label>
                    );
                  })}
                </div>
              </>
            )}

            {formData.category === 'CATERING' && (
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-white">Supported Cuisines</h4>
                <div className="flex flex-wrap gap-2">
                  {['North Indian', 'South Indian', 'Mughlai', 'Live Chaat', 'Chinese', 'Continental', 'Desserts & Sweets'].map((c) => {
                    const isChecked = formData.cateringCuisines.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          const updated = isChecked
                            ? formData.cateringCuisines.filter((x) => x !== c)
                            : [...formData.cateringCuisines, c];
                          setFormData({ ...formData, cateringCuisines: updated });
                        }}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${isChecked
                          ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                          : 'bg-white/5 text-zinc-400 border-white/10 hover:border-white/20'
                          }`}
                      >
                        {isChecked ? '✓ ' : '+ '}
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {formData.category === 'PHOTOGRAPHY' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                    Camera Crew Size
                  </label>
                  <input
                    type="text"
                    value={formData.photoTeamSize}
                    onChange={(e) => setFormData({ ...formData, photoTeamSize: e.target.value })}
                    className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm"
                    placeholder="e.g. 2 Photographers + 1 Cinematographer + 1 Drone Pilot"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                      Album Sheets / Pages
                    </label>
                    <input
                      type="text"
                      value={formData.photoAlbumPages}
                      onChange={(e) => setFormData({ ...formData, photoAlbumPages: e.target.value })}
                      className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm"
                      placeholder="40 Sheets (80 Pages)"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                      Delivery Timeline
                    </label>
                    <input
                      type="text"
                      value={formData.photoDeliveryWeeks}
                      onChange={(e) => setFormData({ ...formData, photoDeliveryWeeks: e.target.value })}
                      className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm"
                      placeholder="3 Weeks"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <label className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between cursor-pointer">
                    <span className="text-xs text-white">4K Cinematic Teaser Included</span>
                    <input
                      type="checkbox"
                      checked={formData.photoHas4kTeaser}
                      onChange={(e) => setFormData({ ...formData, photoHas4kTeaser: e.target.checked })}
                      className="w-4 h-4 text-sky-500 rounded"
                    />
                  </label>
                  <label className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between cursor-pointer">
                    <span className="text-xs text-white">Drone 4K Aerial Cinematography</span>
                    <input
                      type="checkbox"
                      checked={formData.photoHasDrone}
                      onChange={(e) => setFormData({ ...formData, photoHasDrone: e.target.checked })}
                      className="w-4 h-4 text-sky-500 rounded"
                    />
                  </label>
                </div>
              </div>
            )}

            {formData.category === 'DJ_MUSIC' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                      Sound Hardware Tier
                    </label>
                    <input
                      type="text"
                      value={formData.djSoundTier}
                      onChange={(e) => setFormData({ ...formData, djSoundTier: e.target.value })}
                      className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm"
                      placeholder="Grand Banquet Setup (Dual Tops + Dual Subs)"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                      Included Hours
                    </label>
                    <input
                      type="text"
                      value={formData.djIncludedHours}
                      onChange={(e) => setFormData({ ...formData, djIncludedHours: e.target.value })}
                      className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm"
                      placeholder="4 Hours"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                      Cold Pyro Entry Rate (₹)
                    </label>
                    <input
                      type="number"
                      value={formData.djColdPyroPrice}
                      onChange={(e) => setFormData({ ...formData, djColdPyroPrice: e.target.value })}
                      className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm"
                      placeholder="4000"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                      Dry Ice Fog Rate (₹)
                    </label>
                    <input
                      type="number"
                      value={formData.djDryIcePrice}
                      onChange={(e) => setFormData({ ...formData, djDryIcePrice: e.target.value })}
                      className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm"
                      placeholder="5000"
                    />
                  </div>
                </div>
              </div>
            )}

            {formData.category === 'DECORATION' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                      Floral Material
                    </label>
                    <input
                      type="text"
                      value={formData.decorFloralType}
                      onChange={(e) => setFormData({ ...formData, decorFloralType: e.target.value })}
                      className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm"
                      placeholder="Fresh Exotic Flowers"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                      Stage Backdrop Dimensions
                    </label>
                    <input
                      type="text"
                      value={formData.decorStageDimensions}
                      onChange={(e) => setFormData({ ...formData, decorStageDimensions: e.target.value })}
                      className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm"
                      placeholder="24 ft × 12 ft Stage Backdrop"
                    />
                  </div>
                </div>

                <label className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between cursor-pointer">
                  <span className="text-xs text-white">Custom Couple Neon Sign / Name Board Included</span>
                  <input
                    type="checkbox"
                    checked={formData.decorHasNeonSign}
                    onChange={(e) => setFormData({ ...formData, decorHasNeonSign: e.target.checked })}
                    className="w-4 h-4 text-purple-500 rounded"
                  />
                </label>
              </div>
            )}

            {formData.category === 'MAKEUP' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                      Makeup Technique
                    </label>
                    <input
                      type="text"
                      value={formData.makeupTechnique}
                      onChange={(e) => setFormData({ ...formData, makeupTechnique: e.target.value })}
                      className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm"
                      placeholder="HD Bridal Makeup / Airbrush"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                      Family Member Party Rate (₹ / head)
                    </label>
                    <input
                      type="number"
                      value={formData.makeupFamilyRate}
                      onChange={(e) => setFormData({ ...formData, makeupFamilyRate: e.target.value })}
                      className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm"
                      placeholder="2500"
                    />
                  </div>
                </div>

                <label className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between cursor-pointer">
                  <span className="text-xs text-white">Doorstep / Venue Visit Available</span>
                  <input
                    type="checkbox"
                    checked={formData.makeupDoorstep}
                    onChange={(e) => setFormData({ ...formData, makeupDoorstep: e.target.checked })}
                    className="w-4 h-4 text-rose-500 rounded"
                  />
                </label>
              </div>
            )}

            {formData.category === 'PRIEST_PANDIT' && (
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-white">Supported Ceremonies</h4>
                <div className="flex flex-wrap gap-2">
                  {['Vivah Sanskar (Wedding)', 'Satyanarayan Katha', 'Griha Pravesh', 'Engagement / Roka', 'Namkaran Sanskar'].map((ceremony) => {
                    const isChecked = formData.panditCeremonies.includes(ceremony);
                    return (
                      <button
                        key={ceremony}
                        type="button"
                        onClick={() => {
                          const updated = isChecked
                            ? formData.panditCeremonies.filter((x) => x !== ceremony)
                            : [...formData.panditCeremonies, ceremony];
                          setFormData({ ...formData, panditCeremonies: updated });
                        }}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${isChecked
                          ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
                          : 'bg-white/5 text-zinc-400 border-white/10 hover:border-white/20'
                          }`}
                      >
                        {isChecked ? '✓ ' : '+ '}
                        {ceremony}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                      Pure Ghee Hawan Kit Price (₹)
                    </label>
                    <input
                      type="number"
                      value={formData.panditHawanKitPrice}
                      onChange={(e) => setFormData({ ...formData, panditHawanKitPrice: e.target.value })}
                      className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm"
                      placeholder="2500"
                    />
                  </div>
                  <div className="flex items-center pt-5">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-white">
                      <input
                        type="checkbox"
                        checked={formData.panditHawanKitIncluded}
                        onChange={(e) => setFormData({ ...formData, panditHawanKitIncluded: e.target.checked })}
                        className="w-4 h-4 text-orange-500 rounded"
                      />
                      <span>Panditji Brings Complete Hawan Kit</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {formData.category === 'OTHER' && (
              <p className="text-xs text-zinc-400">
                Custom equipment, deliverables, and service arrangements can be detailed in your description and media gallery.
              </p>
            )}
          </div>
        )}

        {/* Step 5: Photos & Gallery */}
        {step === 5 && (
          <div className="space-y-6 bg-zinc-900/40 p-6 sm:p-8 rounded-3xl border border-white/10 backdrop-blur-xl">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                Upload Venue & Service Photos
              </label>
              <label className="block w-full cursor-pointer">
                <div className="border-2 border-dashed border-white/20 rounded-2xl p-6 text-center hover:border-rose-400 transition-colors bg-white/5">
                  <ImageIcon className="w-8 h-8 text-zinc-400 mx-auto mb-1.5" />
                  <p className="font-semibold text-sm text-white">
                    {uploadingImage ? 'Uploading image...' : 'Click to upload photos from device'}
                  </p>
                  <p className="text-xs text-zinc-400 mt-0.5">JPG, PNG, WebP up to 15MB each</p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploadingImage}
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                Or Add Photo by Web URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  id="imgUrlInput"
                  placeholder="https://api.happylokam.com/uploads/..."
                  className="flex-1 bg-black/50 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm outline-none focus:border-rose-500"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleImageAdd((e.target as HTMLInputElement).value);
                      (e.target as HTMLInputElement).value = '';
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('imgUrlInput') as HTMLInputElement;
                    if (el) {
                      handleImageAdd(el.value);
                      el.value = '';
                    }
                  }}
                  className="px-6 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition"
                >
                  Add URL
                </button>
              </div>
            </div>

            {/* Gallery Grid */}
            <div>
              <span className="text-xs font-semibold text-zinc-400 block mb-3">
                Uploaded Photos ({formData.images.length})
              </span>
              {formData.images.length === 0 ? (
                <div className="p-8 border border-dashed border-white/10 rounded-3xl text-center text-zinc-500">
                  <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-xs">No photos uploaded yet. Upload above to showcase to customers.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {formData.images.map((img, i) => (
                    <div
                      key={i}
                      className="relative aspect-video rounded-2xl overflow-hidden border border-white/10 group"
                    >
                      <img src={img} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => handleImageRemove(i)}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 text-red-400 opacity-0 group-hover:opacity-100 transition hover:bg-red-600 hover:text-white"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step Navigation Buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/10">
          {step > 1 ? (
            <button
              type="button"
              onClick={handlePrev}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-white text-sm font-semibold transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold shadow-[0_0_20px_rgba(225,29,72,0.4)] transition"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center gap-2 px-10 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white text-sm font-bold shadow-[0_0_30px_rgba(225,29,72,0.6)] transition disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
              {loading ? 'Saving Changes...' : 'Save & Update Listing'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
