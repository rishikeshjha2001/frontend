'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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
  Image as ImageIcon
} from 'lucide-react';
import { toast } from 'sonner';

const CATEGORIES = [
  { id: 'VENUE', label: '🏰 Banquet Hall / Venue' },
  { id: 'CATERING', label: '🍽️ Food & Catering' },
  { id: 'DECORATION', label: '🌸 Stage & Theme Decor' },
  { id: 'DJ_MUSIC', label: '🎶 DJ, Sound & Lights' },
  { id: 'PHOTOGRAPHY', label: '📸 Photography & Video' },
  { id: 'MAKEUP', label: '💄 Bridal Makeup & Mehndi' },
  { id: 'PRIEST_PANDIT', label: '🪔 Vedic Priest & Pandit' },
  { id: 'OTHER', label: '✨ Other Celebration Service' },
];

const CELEBRATION_TYPES = [
  { id: 'BACHELOR_PARTY', label: '🎉 Bachelor / Bachelorette Party', icon: '🎉' },
  { id: 'KITTY_PARTY', label: '☕ Kitty Party', icon: '☕' },
  { id: 'POOL_PARTY', label: '🏊‍♂️ Pool Party', icon: '🏊‍♂️' },
  { id: 'HALDI_SANGEET', label: '💛 Haldi & Sangeet', icon: '💛' },
  { id: 'WEDDING', label: '💍 Wedding & Reception', icon: '💍' },
  { id: 'BIRTHDAY', label: '🎂 Birthday Party', icon: '🎂' },
  { id: 'ANNIVERSARY', label: '💑 Anniversary', icon: '💑' },
  { id: 'ROMANTIC_DATE', label: '🌹 Romantic Date / Proposal', icon: '🌹' },
  { id: 'BABY_SHOWER', label: '👶 Baby Shower', icon: '👶' },
  { id: 'NAMING_CEREMONY', label: '🍼 Naming Ceremony', icon: '🍼' },
  { id: 'OFFICE_EVENTS', label: '🏢 Corporate / Office Events', icon: '🏢' },
  { id: 'COCKTAIL_PARTY', label: '🍸 Cocktail & DJ Night', icon: '🍸' },
  { id: 'FESTIVE', label: '🪔 Festive Puja / Katha', icon: '🪔' },
  { id: 'REUNION', label: '🤝 Reunion & Farewell', icon: '🤝' },
];

const STANDARD_ADDONS = [
  { id: 'add_dj', name: 'DJ & Sound System Setup', defaultPrice: 12000, description: 'Dual JBL subs + wireless mics' },
  { id: 'add_decor', name: 'Grand Floral Stage & Theme Decor', defaultPrice: 25000, description: 'Fresh floral entrance + ambient lights' },
  { id: 'add_drone', name: '4K Drone & Candid Photography', defaultPrice: 18000, description: 'Full day coverage with reel cuts' },
  { id: 'add_av', name: '4K Projector & AV Screen Setup', defaultPrice: 5000, description: 'High lumen projector for videos & slides' },
  { id: 'add_valet', name: 'Dedicated Valet Parking Team', defaultPrice: 4000, description: 'Uniformed attendants & parking tags' },
  { id: 'add_generator', name: 'Heavy-Duty 100% DG Genset Backup', defaultPrice: 6000, description: 'Continuous uninterrupted power' },
];

const LISTING_PRESETS = [
  {
    label: '🏰 Royal Banquet Hall',
    data: {
      name: 'Grand Royal Banquet Hall & Lawn',
      category: 'VENUE',
      subCategory: 'Luxury AC Banquet & Lawn',
      description: 'Premier grand banquet hall with centralized AC, stage lighting, dedicated bridal suite, and full power backup for lavish weddings and celebrations.',
      price: '35000',
      baseHallPrice: '35000',
      minGuests: '50',
      maxGuests: '600',
      pricePerPlateVeg: '850',
      pricePerPlateNonVeg: '1150',
      celebrationPricing: {
        WEDDING: { baseHallPrice: '35000', pricePerPlateVeg: '850', pricePerPlateNonVeg: '1150' },
        BIRTHDAY: { baseHallPrice: '18000', pricePerPlateVeg: '650', pricePerPlateNonVeg: '950' },
        OFFICE_EVENTS: { baseHallPrice: '25000', pricePerPlateVeg: '750', pricePerPlateNonVeg: '1050' },
        HALDI_SANGEET: { baseHallPrice: '22000', pricePerPlateVeg: '800', pricePerPlateNonVeg: '1100' },
        ANNIVERSARY: { baseHallPrice: '18000', pricePerPlateVeg: '700', pricePerPlateNonVeg: '1000' },
      },
      images: [
        'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80',
      ],
    },
  },
  {
    label: '🍽️ Royal Feast Catering',
    data: {
      name: 'Royal Heritage Feast Catering',
      category: 'CATERING',
      subCategory: 'Buffet & Live Food Counters',
      description: 'Exquisite multi-cuisine buffet catering with live chaat, tandoor counter, and artisan desserts for weddings and special occasions.',
      price: '45000',
      baseHallPrice: '0',
      minGuests: '50',
      maxGuests: '1000',
      pricePerPlateVeg: '750',
      pricePerPlateNonVeg: '1050',
      cateringCuisines: ['North Indian', 'South Indian', 'Mughlai', 'Live Chaat', 'Desserts'],
      images: [
        'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80',
      ],
    },
  },
  {
    label: '📸 4K Wedding Cinema & Drone',
    data: {
      name: '4K Cinematic Wedding & Drone Photography',
      category: 'PHOTOGRAPHY',
      subCategory: 'Candid & Pre-Wedding Cinema',
      description: 'Comprehensive 4K cinematic wedding film, candid photography, licensed drone aerials, and 40-sheet designer photo album.',
      price: '35000',
      baseHallPrice: '0',
      minGuests: '1',
      maxGuests: '500',
      pricePerPlateVeg: '0',
      pricePerPlateNonVeg: '0',
      photoTeamSize: '2 Photographers + 1 Cinematographer + 1 Drone Pilot',
      photoDeliveryWeeks: '3 Weeks',
      photoAlbumPages: '40 Sheets (80 Pages)',
      photoHas4kTeaser: true,
      photoHasDrone: true,
      images: [
        'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=800&q=80',
      ],
    },
  },
  {
    label: '🎶 High-Voltage DJ & Sound',
    data: {
      name: 'High-Voltage DJ & Stage Sound Setup',
      category: 'DJ_MUSIC',
      subCategory: 'Dual Bass Subs & Cold Pyro Sparklers',
      description: 'Rocking sound setup featuring JBL tops and dual subs, digital mixer, intelligent moving beam lights, dry ice fog machine, and cold pyro sparklers.',
      price: '18000',
      baseHallPrice: '0',
      minGuests: '1',
      maxGuests: '500',
      pricePerPlateVeg: '0',
      pricePerPlateNonVeg: '0',
      djSoundTier: 'Grand Banquet Setup (Dual Tops + Dual Subs)',
      djIncludedHours: '4 Hours',
      djColdPyroPrice: '4000',
      djDryIcePrice: '5000',
      images: [
        'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80',
      ],
    },
  },
  {
    label: '🌸 Royal Mandap & Theme Decor',
    data: {
      name: 'Royal Floral Stage & Mandap Decor',
      category: 'DECORATION',
      subCategory: 'Exotic Fresh Flowers & Neon Sign',
      description: 'Luxury customized stage decor with fresh imported flowers, customized neon typography, fairy light canopy, and royal carpet entrance.',
      price: '28000',
      baseHallPrice: '0',
      minGuests: '1',
      maxGuests: '500',
      pricePerPlateVeg: '0',
      pricePerPlateNonVeg: '0',
      decorFloralType: 'Fresh Exotic Flowers',
      decorStageDimensions: '24 ft × 12 ft Stage Backdrop',
      decorHasNeonSign: true,
      images: [
        'https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=800&q=80',
      ],
    },
  },
  {
    label: '💄 Luxury HD Bridal Makeover',
    data: {
      name: 'Luxury HD Bridal Makeover & Hair Styling',
      category: 'MAKEUP',
      subCategory: 'HD / Airbrush Bridal Styling',
      description: 'Complete bridal transformation including premium HD makeup, floral hair styling, heavy dupatta draping, and complimentary touch-up kit.',
      price: '15000',
      baseHallPrice: '0',
      minGuests: '1',
      maxGuests: '50',
      pricePerPlateVeg: '0',
      pricePerPlateNonVeg: '0',
      makeupTechnique: 'HD Bridal Makeup',
      makeupFamilyRate: '2500',
      images: [
        'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=800&q=80',
      ],
    },
  },
];

export default function NewListingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [detectingGps, setDetectingGps] = useState(false);
  const [partnerId, setPartnerId] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [newCustomName, setNewCustomName] = useState('');
  const [newCustomPrice, setNewCustomPrice] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    category: 'VENUE',
    subCategory: '',
    description: '',
    city: 'Patna',
    location: '',
    mapUrl: '',
    latitude: '',
    longitude: '',
    price: '25000',
    minGuests: '1',
    maxGuests: '500',
    pricePerPlateVeg: '750',
    pricePerPlateNonVeg: '1050',
    baseHallPrice: '25000',
    images: [] as string[],
    supportedCelebrations: ['WEDDING', 'BIRTHDAY', 'OFFICE_EVENTS', 'HALDI_SANGEET', 'ANNIVERSARY'] as string[],
    celebrationPricing: {
      WEDDING: { baseHallPrice: '25000', pricePerPlateVeg: '850', pricePerPlateNonVeg: '1150' },
      BIRTHDAY: { baseHallPrice: '15000', pricePerPlateVeg: '650', pricePerPlateNonVeg: '950' },
      OFFICE_EVENTS: { baseHallPrice: '20000', pricePerPlateVeg: '750', pricePerPlateNonVeg: '1050' },
      HALDI_SANGEET: { baseHallPrice: '20000', pricePerPlateVeg: '800', pricePerPlateNonVeg: '1100' },
      ANNIVERSARY: { baseHallPrice: '15000', pricePerPlateVeg: '700', pricePerPlateNonVeg: '1000' },
    } as Record<string, { baseHallPrice?: string; pricePerPlateVeg?: string; pricePerPlateNonVeg?: string }>,
    addOnServices: [] as { id: string; name: string; price: number; description?: string }[],
    customServices: [] as { id: string; name: string; price: number; description?: string }[],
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
    // Category-specific configurations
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
  });

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch('/api/v1/auth/me', { credentials: 'include' });
        if (!res.ok) throw new Error('Auth failed');
        const data = await res.json();
        setPartnerId(data.user.id);
      } catch (err) {
        toast.error('Could not authenticate partner session');
      }
    };
    fetchUser();
  }, []);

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

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser.');
      return;
    }
    setDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const gMaps = `https://www.google.com/maps?q=${lat},${lon}`;
        setFormData((prev) => ({
          ...prev,
          latitude: lat.toFixed(6),
          longitude: lon.toFixed(6),
          mapUrl: prev.mapUrl || gMaps,
        }));
        toast.success(`GPS coordinates captured: ${lat.toFixed(4)}, ${lon.toFixed(4)}`);
        setDetectingGps(false);
      },
      (err) => {
        toast.error(`GPS Error: ${err.message}`);
        setDetectingGps(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const [uploadingImage, setUploadingImage] = useState(false);

  const handleAddImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
        const uploadRes = await fetch('/api/v1/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ image: base64Data }),
        });

        if (uploadRes.ok) {
          const resJson = await uploadRes.json();
          const uploadedUrl = resJson.url || resJson.relativePath || base64Data;
          setFormData((prev) => ({
            ...prev,
            images: [...prev.images, uploadedUrl],
          }));
          toast.success(`Uploaded ${file.name}`);
        } else {
          setFormData((prev) => ({ ...prev, images: [...prev.images, base64Data] }));
        }
      } catch (uploadErr) {
        setFormData((prev) => ({ ...prev, images: [...prev.images, base64Data] }));
      }
    }
    setUploadingImage(false);
    e.target.value = '';
  };

  const handleSubmit = async () => {
    if (!partnerId) {
      toast.error('Partner session missing');
      return;
    }
    if (!formData.name.trim()) {
      toast.error('Please enter a listing or venue name');
      return;
    }
    setLoading(true);
    try {
      const numericCelebPricing: Record<string, any> = {};
      Object.entries(formData.celebrationPricing).forEach(([k, v]) => {
        numericCelebPricing[k] = {
          baseHallPrice: v.baseHallPrice ? parseFloat(v.baseHallPrice) : undefined,
          pricePerPlateVeg: v.pricePerPlateVeg ? parseFloat(v.pricePerPlateVeg) : undefined,
          pricePerPlateNonVeg: v.pricePerPlateNonVeg ? parseFloat(v.pricePerPlateNonVeg) : undefined,
        };
      });

      let effectivePrice = Number(formData.price || 0);
      let pVeg: number | null = null;
      let pNonVeg: number | null = null;
      let bHall: number | null = null;

      if (formData.category === 'VENUE') {
        bHall = formData.baseHallPrice ? parseFloat(formData.baseHallPrice) : 25000;
        pVeg = formData.pricePerPlateVeg ? parseFloat(formData.pricePerPlateVeg) : 750;
        pNonVeg = formData.pricePerPlateNonVeg ? parseFloat(formData.pricePerPlateNonVeg) : 1050;
        effectivePrice = bHall > 0 ? bHall : pVeg * (parseInt(formData.minGuests) || 50);
      } else if (formData.category === 'CATERING') {
        pVeg = formData.pricePerPlateVeg ? parseFloat(formData.pricePerPlateVeg) : 650;
        pNonVeg = formData.pricePerPlateNonVeg ? parseFloat(formData.pricePerPlateNonVeg) : 850;
        bHall = 0;
        effectivePrice = pVeg * (parseInt(formData.minGuests) || 50);
      } else {
        bHall = 0;
        effectivePrice = Number(formData.price || 15000);
      }

      const payload = {
        partnerId,
        name: formData.name.trim(),
        category: formData.category,
        subCategory: formData.subCategory.trim() || null,
        description: formData.description.trim(),
        city: formData.city.trim(),
        location: formData.location.trim() || formData.city.trim(),
        mapUrl: formData.mapUrl.trim() || null,
        latitude: formData.latitude ? parseFloat(formData.latitude) : null,
        longitude: formData.longitude ? parseFloat(formData.longitude) : null,
        price: effectivePrice,
        capacity: formData.maxGuests ? parseInt(formData.maxGuests) : null,
        minGuests: formData.minGuests ? parseInt(formData.minGuests) : 1,
        maxGuests: formData.maxGuests ? parseInt(formData.maxGuests) : null,
        pricePerPlateVeg: pVeg,
        pricePerPlateNonVeg: pNonVeg,
        baseHallPrice: bHall,
        supportedCelebrations: formData.supportedCelebrations,
        celebrationPricing: numericCelebPricing,
        amenitiesPolicy: {
          ...formData.amenities,
          category: formData.category,
          cuisines: formData.cateringCuisines,
          photoTeamSize: formData.photoTeamSize,
          photoAlbumPages: formData.photoAlbumPages,
          photoHas4kTeaser: formData.photoHas4kTeaser,
          photoHasDrone: formData.photoHasDrone,
          djSoundTier: formData.djSoundTier,
          djIncludedHours: formData.djIncludedHours,
          specialFxRates: {
            coldPyroPrice: parseFloat(formData.djColdPyroPrice) || 4000,
            dryIcePrice: parseFloat(formData.djDryIcePrice) || 5000,
          },
          floralType: formData.decorFloralType,
          stageDimensions: formData.decorStageDimensions,
          hasCustomNeonSign: formData.decorHasNeonSign,
          makeupTechnique: formData.makeupTechnique,
          familyMakeupRatePerPerson: parseFloat(formData.makeupFamilyRate) || 2500,
          isDoorstepAvailable: formData.makeupDoorstep,
          supportedCeremonies: formData.panditCeremonies,
          hawanSamagriPrice: parseFloat(formData.panditHawanKitPrice) || 2500,
          hawanSamagriIncluded: formData.panditHawanKitIncluded,
        },
        addOnServices: formData.addOnServices,
        customServices: formData.customServices,
        images: formData.images.filter(Boolean),
      };

      const res = await fetch('/api/v1/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || 'Failed to create listing');
      }

      toast.success('🎉 Celebration Venue / Service Listing Created Successfully!');
      router.push('/partner/listings');
    } catch (err: any) {
      toast.error(err.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Add Celebration Venue / Service</h1>
        <p className="text-sm text-gray-500 mt-1">Configure your banquet hall, custom rates, amenities, and GPS maps location.</p>
        
        {/* Step Indicator */}
        <div className="flex items-center gap-2 mt-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex-1">
              <div className={`h-2 rounded-full transition-all ${step >= i ? 'bg-rose-600' : 'bg-gray-200'}`} />
            </div>
          ))}
        </div>
        <div className="flex justify-between text-xs font-semibold text-gray-500 mt-2">
          <span className={step === 1 ? 'text-rose-600' : ''}>1. Essentials</span>
          <span className={step === 2 ? 'text-rose-600' : ''}>2. Location & GPS</span>
          <span className={step === 3 ? 'text-rose-600' : ''}>3. Celebrations & Rates</span>
          <span className={step === 4 ? 'text-rose-600' : ''}>
            {formData.category === 'VENUE' ? '4. Amenities & Parking' : '4. Service Specifications'}
          </span>
          <span className={step === 5 ? 'text-rose-600' : ''}>5. Photos & Review</span>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-xl shadow-gray-100/50">
        {/* STEP 1: ESSENTIALS */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 border-b pb-3">
              <Building2 className="w-5 h-5 text-rose-600" />
              <h2 className="text-lg font-bold text-gray-900">Service & Venue Essentials</h2>
            </div>

            {/* 1-Tap Quick-Fill Presets */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-rose-50 to-amber-50 border border-rose-200/60">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-rose-950">
                  <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                  <span>1-Tap Fast Presets (Click to autofill all fields & pricing)</span>
                </div>
                <span className="text-[10px] bg-rose-600 text-white font-black px-1.5 py-0.5 rounded-full">FAST</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {LISTING_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setFormData((prev) => ({
                        ...prev,
                        ...preset.data,
                      }));
                      toast.success(`Loaded "${preset.label}" preset with full specs!`);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-xs font-bold text-gray-800 border border-rose-200 transition shadow-sm hover:border-rose-400"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Listing Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-rose-500 outline-none"
                placeholder="e.g. Royal Grand Palace & Banquet"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-rose-500 outline-none bg-white font-medium"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Theme / Specialization</label>
                <input
                  type="text"
                  value={formData.subCategory}
                  onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                  className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-rose-500 outline-none"
                  placeholder="e.g. Luxury AC Indoor Hall & Lawn"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">City / Region *</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-rose-500 outline-none"
                placeholder="e.g. Patna, Bihar"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Detailed Description *</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-rose-500 outline-none h-28"
                placeholder="Describe your venue space, ambiance, guest capacity, and key highlights..."
              />
            </div>
          </div>
        )}

        {/* STEP 2: LOCATION & GPS */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-rose-600" />
                <h2 className="text-lg font-bold text-gray-900">Venue Location & GPS Navigation</h2>
              </div>
              <button
                type="button"
                onClick={handleDetectGps}
                disabled={detectingGps}
                className="flex items-center gap-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg transition-colors"
              >
                {detectingGps ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
                Auto-Detect Current GPS
              </button>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Full Street Address / Landmark</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-rose-500 outline-none"
                placeholder="e.g. Bailey Road, Near Saguna More, Danapur, Patna"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Google Maps URL / Share Link</label>
              <input
                type="url"
                value={formData.mapUrl}
                onChange={(e) => setFormData({ ...formData, mapUrl: e.target.value })}
                className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-blue-600"
                placeholder="https://maps.google.com/?q=..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Latitude</label>
                <input
                  type="text"
                  value={formData.latitude}
                  onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg bg-white text-sm"
                  placeholder="e.g. 25.609324"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Longitude</label>
                <input
                  type="text"
                  value={formData.longitude}
                  onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg bg-white text-sm"
                  placeholder="e.g. 85.123528"
                />
              </div>
            </div>
            <p className="text-xs text-gray-400">
              Accurate coordinates allow customer apps to launch turn-by-turn Google Maps driving directions directly to your gate.
            </p>
          </div>
        )}

        {/* STEP 3: CELEBRATIONS & PRICING MATRIX */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 border-b pb-3">
              <Sparkles className="w-5 h-5 text-rose-600" />
              <h2 className="text-lg font-bold text-gray-900">Supported Celebrations & Rates Matrix</h2>
            </div>

            {/* Category-Specific Pricing Block */}
            {formData.category === 'VENUE' && (
              <div className="bg-rose-50/50 border border-rose-100 p-4 rounded-xl space-y-3">
                <h3 className="text-sm font-bold text-gray-900">Banquet & Hall Base Pricing</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Base Hall Rental (₹)</label>
                    <input
                      type="number"
                      value={formData.baseHallPrice}
                      onChange={(e) => setFormData({ ...formData, baseHallPrice: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm focus:ring-1 focus:ring-rose-500 font-semibold"
                      placeholder="25000"
                    />
                    <span className="text-[10px] text-gray-500">₹0 if complimentary with food</span>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Veg Price / Plate (₹) *</label>
                    <input
                      type="number"
                      value={formData.pricePerPlateVeg}
                      onChange={(e) => setFormData({ ...formData, pricePerPlateVeg: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm focus:ring-1 focus:ring-rose-500 font-semibold text-emerald-700"
                      placeholder="750"
                    />
                    <span className="text-[10px] text-gray-500">Pure Veg plate price</span>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Non-Veg Price / Plate (₹)</label>
                    <input
                      type="number"
                      value={formData.pricePerPlateNonVeg}
                      onChange={(e) => setFormData({ ...formData, pricePerPlateNonVeg: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm focus:ring-1 focus:ring-rose-500 font-semibold text-rose-700"
                      placeholder="1050"
                    />
                    <span className="text-[10px] text-gray-500">Non-Veg plate price</span>
                  </div>
                </div>
              </div>
            )}

            {formData.category === 'CATERING' && (
              <div className="bg-amber-50/60 border border-amber-200 p-4 rounded-xl space-y-3">
                <h3 className="text-sm font-bold text-gray-900">Food & Catering Per-Plate Rates</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Veg Price / Plate (₹) *</label>
                    <input
                      type="number"
                      value={formData.pricePerPlateVeg}
                      onChange={(e) => setFormData({ ...formData, pricePerPlateVeg: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm font-semibold text-emerald-700"
                      placeholder="650"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Non-Veg Price / Plate (₹)</label>
                    <input
                      type="number"
                      value={formData.pricePerPlateNonVeg}
                      onChange={(e) => setFormData({ ...formData, pricePerPlateNonVeg: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm font-semibold text-rose-700"
                      placeholder="850"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Minimum Order Guests *</label>
                    <input
                      type="number"
                      value={formData.minGuests}
                      onChange={(e) => setFormData({ ...formData, minGuests: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm font-semibold"
                      placeholder="50"
                    />
                  </div>
                </div>
              </div>
            )}

            {formData.category === 'PHOTOGRAPHY' && (
              <div className="bg-sky-50/60 border border-sky-200 p-4 rounded-xl space-y-3">
                <h3 className="text-sm font-bold text-gray-900">Photography & Cinema Package Rates</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Base Shoot Package (₹) *</label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm font-bold text-sky-700"
                      placeholder="35000"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Album Sheets / Pages</label>
                    <input
                      type="text"
                      value={formData.photoAlbumPages}
                      onChange={(e) => setFormData({ ...formData, photoAlbumPages: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm"
                      placeholder="40 Sheets (80 Pages)"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Delivery Timeline</label>
                    <input
                      type="text"
                      value={formData.photoDeliveryWeeks}
                      onChange={(e) => setFormData({ ...formData, photoDeliveryWeeks: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm"
                      placeholder="3 Weeks"
                    />
                  </div>
                </div>
              </div>
            )}

            {formData.category === 'DJ_MUSIC' && (
              <div className="bg-pink-50/60 border border-pink-200 p-4 rounded-xl space-y-3">
                <h3 className="text-sm font-bold text-gray-900">DJ Sound & Special FX Setup Rates</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Base DJ Sound Setup (₹) *</label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm font-bold text-pink-700"
                      placeholder="15000"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Included Hours</label>
                    <input
                      type="text"
                      value={formData.djIncludedHours}
                      onChange={(e) => setFormData({ ...formData, djIncludedHours: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm"
                      placeholder="4 Hours"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Sound Hardware Tier</label>
                    <input
                      type="text"
                      value={formData.djSoundTier}
                      onChange={(e) => setFormData({ ...formData, djSoundTier: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm"
                      placeholder="Grand Banquet Setup"
                    />
                  </div>
                </div>
              </div>
            )}

            {formData.category === 'DECORATION' && (
              <div className="bg-purple-50/60 border border-purple-200 p-4 rounded-xl space-y-3">
                <h3 className="text-sm font-bold text-gray-900">Stage & Theme Decor Base Rates</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Base Theme Setup (₹) *</label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm font-bold text-purple-700"
                      placeholder="25000"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Floral Styling</label>
                    <input
                      type="text"
                      value={formData.decorFloralType}
                      onChange={(e) => setFormData({ ...formData, decorFloralType: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm"
                      placeholder="Fresh Exotic Flowers"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Stage Dimensions</label>
                    <input
                      type="text"
                      value={formData.decorStageDimensions}
                      onChange={(e) => setFormData({ ...formData, decorStageDimensions: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm"
                      placeholder="24 ft × 12 ft Stage"
                    />
                  </div>
                </div>
              </div>
            )}

            {formData.category === 'MAKEUP' && (
              <div className="bg-rose-50/60 border border-rose-200 p-4 rounded-xl space-y-3">
                <h3 className="text-sm font-bold text-gray-900">Bridal Makeover & Guest Rates</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Bridal Package (₹) *</label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm font-bold text-rose-700"
                      placeholder="15000"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Family Makeup / Person (₹)</label>
                    <input
                      type="number"
                      value={formData.makeupFamilyRate}
                      onChange={(e) => setFormData({ ...formData, makeupFamilyRate: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm font-semibold"
                      placeholder="2500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Technique Style</label>
                    <input
                      type="text"
                      value={formData.makeupTechnique}
                      onChange={(e) => setFormData({ ...formData, makeupTechnique: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm"
                      placeholder="HD Bridal Makeup"
                    />
                  </div>
                </div>
              </div>
            )}

            {formData.category === 'PRIEST_PANDIT' && (
              <div className="bg-orange-50/60 border border-orange-200 p-4 rounded-xl space-y-3">
                <h3 className="text-sm font-bold text-gray-900">Vedic Ceremony Dakshina & Kit</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Ceremony Dakshina (₹) *</label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm font-bold text-orange-700"
                      placeholder="5100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Pure Ghee Hawan Kit (₹)</label>
                    <input
                      type="number"
                      value={formData.panditHawanKitPrice}
                      onChange={(e) => setFormData({ ...formData, panditHawanKitPrice: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm"
                      placeholder="2500"
                    />
                  </div>
                </div>
              </div>
            )}

            {formData.category === 'OTHER' && (
              <div className="bg-gray-50 border p-4 rounded-xl space-y-3">
                <h3 className="text-sm font-bold text-gray-900">Service Base Pricing</h3>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Base Price (₹) *</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg bg-white text-sm font-bold text-gray-800"
                    placeholder="10000"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Select Celebrations Hosted *</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {CELEBRATION_TYPES.map((celeb) => {
                  const isSelected = formData.supportedCelebrations.includes(celeb.id);
                  return (
                    <button
                      key={celeb.id}
                      type="button"
                      onClick={() => toggleCelebration(celeb.id)}
                      className={`p-3 rounded-xl border text-left text-xs font-bold flex flex-col gap-1 transition-all ${
                        isSelected
                          ? 'border-rose-500 bg-rose-50/80 text-rose-700 shadow-sm'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      <span className="text-lg">{celeb.icon}</span>
                      <span>{celeb.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4 pt-2">
              <label className="block text-sm font-bold text-gray-900">Custom Rates Breakdown by Celebration</label>
              {formData.supportedCelebrations.map((celebId) => {
                const celebInfo = CELEBRATION_TYPES.find((c) => c.id === celebId);
                const pricing = formData.celebrationPricing[celebId] || {};
                const isVenue = formData.category === 'VENUE';
                const isCatering = formData.category === 'CATERING';

                return (
                  <div key={celebId} className="bg-gray-50 border border-gray-200/80 p-4 rounded-xl space-y-3">
                    <div className="flex items-center gap-2 font-bold text-sm text-gray-800">
                      <span>{celebInfo?.icon || '✨'}</span>
                      <span>{celebInfo?.label || celebId}</span>
                    </div>

                    {isVenue && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Base Hall Price (₹)</label>
                          <input
                            type="number"
                            value={pricing.baseHallPrice || ''}
                            onChange={(e) => updateCelebPrice(celebId, 'baseHallPrice', e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg bg-white text-sm focus:ring-1 focus:ring-rose-500"
                            placeholder="e.g. 25000"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Veg Plate Rate (₹)</label>
                          <input
                            type="number"
                            value={pricing.pricePerPlateVeg || ''}
                            onChange={(e) => updateCelebPrice(celebId, 'pricePerPlateVeg', e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg bg-white text-sm focus:ring-1 focus:ring-rose-500"
                            placeholder="e.g. 750"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Non-Veg Plate Rate (₹)</label>
                          <input
                            type="number"
                            value={pricing.pricePerPlateNonVeg || ''}
                            onChange={(e) => updateCelebPrice(celebId, 'pricePerPlateNonVeg', e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg bg-white text-sm focus:ring-1 focus:ring-rose-500"
                            placeholder="e.g. 1050"
                          />
                        </div>
                      </div>
                    )}

                    {isCatering && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Veg Plate Rate (₹)</label>
                          <input
                            type="number"
                            value={pricing.pricePerPlateVeg || ''}
                            onChange={(e) => updateCelebPrice(celebId, 'pricePerPlateVeg', e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg bg-white text-sm focus:ring-1 focus:ring-rose-500"
                            placeholder="e.g. 650"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Non-Veg Plate Rate (₹)</label>
                          <input
                            type="number"
                            value={pricing.pricePerPlateNonVeg || ''}
                            onChange={(e) => updateCelebPrice(celebId, 'pricePerPlateNonVeg', e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg bg-white text-sm focus:ring-1 focus:ring-rose-500"
                            placeholder="e.g. 850"
                          />
                        </div>
                      </div>
                    )}

                    {!isVenue && !isCatering && (
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                          {formData.category === 'PHOTOGRAPHY' ? 'Photo & Cinema Package Rate for this Celebration (₹)' :
                           formData.category === 'DJ_MUSIC' ? 'DJ & Sound Setup Rate for this Celebration (₹)' :
                           formData.category === 'DECORATION' ? 'Decor Theme Package Rate for this Celebration (₹)' :
                           formData.category === 'MAKEUP' ? 'Bridal / Event Makeup Rate for this Celebration (₹)' :
                           formData.category === 'PRIEST_PANDIT' ? 'Ceremony Dakshina for this Celebration (₹)' :
                           'Service Rate for this Celebration (₹)'}
                        </label>
                        <input
                          type="number"
                          value={pricing.baseHallPrice || ''}
                          onChange={(e) => updateCelebPrice(celebId, 'baseHallPrice', e.target.value)}
                          className="w-full max-w-xs px-3 py-2 border rounded-lg bg-white text-sm font-bold text-rose-600 focus:ring-1 focus:ring-rose-500"
                          placeholder="e.g. 15000"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Standard Add-On Services */}
            <div className="space-y-3 pt-2 border-t">
              <label className="block text-sm font-bold text-gray-900">Standard Add-On Services (Optional Extras for Guests)</label>
              <div className="space-y-2">
                {STANDARD_ADDONS.map((addon) => {
                  const existing = formData.addOnServices.find((a) => a.id === addon.id);
                  const isChecked = Boolean(existing);
                  return (
                    <div key={addon.id} className="flex items-center justify-between p-3 border rounded-xl bg-white hover:border-gray-300">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData({
                                ...formData,
                                addOnServices: [...formData.addOnServices, { id: addon.id, name: addon.name, price: addon.defaultPrice, description: addon.description }],
                              });
                            } else {
                              setFormData({
                                ...formData,
                                addOnServices: formData.addOnServices.filter((a) => a.id !== addon.id),
                              });
                            }
                          }}
                          className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500"
                        />
                        <div>
                          <p className="text-xs font-bold text-gray-800">{addon.name}</p>
                          <p className="text-[11px] text-gray-500">{addon.description}</p>
                        </div>
                      </label>
                      {isChecked && (
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-gray-500 font-bold">₹</span>
                          <input
                            type="number"
                            value={existing?.price || ''}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value) || 0;
                              setFormData({
                                ...formData,
                                addOnServices: formData.addOnServices.map((a) => (a.id === addon.id ? { ...a, price: val } : a)),
                              });
                            }}
                            className="w-24 px-2 py-1 text-xs border rounded-lg text-right font-bold text-gray-900"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Custom Partner Services Builder */}
            <div className="space-y-3 pt-2 border-t">
              <label className="block text-sm font-bold text-gray-900">Custom Services & Add-Ons (+ Live Stalls, Entry, Booths)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Live Tandoor Stall / Violinist / 360 Selfie Booth"
                  value={newCustomName}
                  onChange={(e) => setNewCustomName(e.target.value)}
                  className="flex-1 px-3 py-2 border rounded-xl text-xs"
                />
                <input
                  type="number"
                  placeholder="Price (₹)"
                  value={newCustomPrice}
                  onChange={(e) => setNewCustomPrice(e.target.value)}
                  className="w-28 px-3 py-2 border rounded-xl text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newCustomName.trim() || !newCustomPrice) {
                      toast.error('Enter service name and price');
                      return;
                    }
                    const newId = `custom_${Date.now()}`;
                    setFormData({
                      ...formData,
                      customServices: [
                        ...formData.customServices,
                        { id: newId, name: newCustomName.trim(), price: parseFloat(newCustomPrice) || 0 },
                      ],
                    });
                    setNewCustomName('');
                    setNewCustomPrice('');
                  }}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold"
                >
                  + Add
                </button>
              </div>

              {formData.customServices.length > 0 && (
                <div className="space-y-2 mt-2">
                  {formData.customServices.map((cs) => (
                    <div key={cs.id} className="flex items-center justify-between p-2.5 bg-gray-50 border rounded-xl text-xs">
                      <span className="font-semibold text-gray-800">{cs.name}</span>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-rose-600">₹{cs.price.toLocaleString('en-IN')}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              customServices: formData.customServices.filter((s) => s.id !== cs.id),
                            })
                          }
                          className="text-gray-400 hover:text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 4: CATEGORY-SCOPED AMENITIES / SPECIFICATIONS */}
        {step === 4 && (
          <div className="space-y-6">
            {formData.category === 'VENUE' && (
              <>
                <div className="flex items-center gap-2 border-b pb-3">
                  <Car className="w-5 h-5 text-rose-600" />
                  <h2 className="text-lg font-bold text-gray-900">Banquet Amenities & Parking Policies</h2>
                </div>

                <div className="bg-emerald-50 border border-emerald-200/80 p-3.5 rounded-xl text-xs text-emerald-900">
                  <p className="font-bold">✨ Max Capacity Focused (Zero Barrier):</p>
                  <p className="mt-0.5 text-emerald-800">
                    Max Guest Capacity defines the physical limit of your venue. HappyLokam does not lock users into rigid minimum guest barriers, maximizing your bookings from intimate gatherings to grand celebrations.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Recommended Default Guests</label>
                    <input
                      type="number"
                      value={formData.minGuests}
                      onChange={(e) => setFormData({ ...formData, minGuests: e.target.value })}
                      className="w-full px-4 py-2 border rounded-xl"
                      placeholder="100"
                    />
                    <span className="text-[10px] text-gray-400">Loads as default in booking stepper</span>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Max Venue Capacity *</label>
                    <input
                      type="number"
                      value={formData.maxGuests}
                      onChange={(e) => setFormData({ ...formData, maxGuests: e.target.value })}
                      className="w-full px-4 py-2 border rounded-xl font-bold"
                      placeholder="500"
                    />
                    <span className="text-[10px] text-gray-400">Maximum guests your space accommodates</span>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl border space-y-4">
                  <h3 className="text-sm font-bold text-gray-900">Parking Capacity & Valet</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Two-Wheeler (Bikes) Spots</label>
                      <input
                        type="number"
                        value={formData.amenities.twoWheelerParking}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            amenities: { ...formData.amenities, twoWheelerParking: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 border rounded-lg bg-white text-sm"
                        placeholder="e.g. 50"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Four-Wheeler (Cars) Spots</label>
                      <input
                        type="number"
                        value={formData.amenities.fourWheelerParking}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            amenities: { ...formData.amenities, fourWheelerParking: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 border rounded-lg bg-white text-sm"
                        placeholder="e.g. 30"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    {[
                      { key: 'hasValetParking', label: 'Valet Parking Available' },
                      { key: 'hasAc', label: 'Full Central AC / Climate' },
                      { key: 'hasPowerBackup', label: '100% Generator Backup' },
                      { key: 'hasDjSound', label: 'In-House DJ & Sound System' },
                      { key: 'hasBridalRoom', label: 'Bridal / Dressing Room' },
                      { key: 'outsideCateringAllowed', label: 'Outside Catering Allowed' },
                    ].map((item) => (
                      <label key={item.key} className="flex items-center gap-2 cursor-pointer text-xs font-medium text-gray-700">
                        <input
                          type="checkbox"
                          checked={(formData.amenities as any)[item.key]}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              amenities: { ...formData.amenities, [item.key]: e.target.checked },
                            })
                          }
                          className="rounded border-gray-300 text-rose-600 focus:ring-rose-500 w-4 h-4"
                        />
                        <span>{item.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </>
            )}

            {formData.category === 'CATERING' && (
              <>
                <div className="flex items-center gap-2 border-b pb-3">
                  <Utensils className="w-5 h-5 text-amber-600" />
                  <h2 className="text-lg font-bold text-gray-900">Catering Cuisines & Dining Arrangements</h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Supported Cuisines</label>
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
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                              isChecked
                                ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                                : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            {isChecked ? '✓ ' : '+ '}
                            {c}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Minimum Order Guests</label>
                      <input
                        type="number"
                        value={formData.minGuests}
                        onChange={(e) => setFormData({ ...formData, minGuests: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl text-sm"
                        placeholder="50"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Max Dining Capacity (Plates)</label>
                      <input
                        type="number"
                        value={formData.maxGuests}
                        onChange={(e) => setFormData({ ...formData, maxGuests: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl text-sm"
                        placeholder="2000"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            {formData.category === 'PHOTOGRAPHY' && (
              <>
                <div className="flex items-center gap-2 border-b pb-3">
                  <Sparkles className="w-5 h-5 text-sky-600" />
                  <h2 className="text-lg font-bold text-gray-900">Photography Team, Deliverables & Inclusions</h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Camera Crew Size</label>
                    <input
                      type="text"
                      value={formData.photoTeamSize}
                      onChange={(e) => setFormData({ ...formData, photoTeamSize: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl text-sm"
                      placeholder="e.g. 2 Photographers + 1 Cinematographer + 1 Drone Pilot"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Album Sheets / Pages</label>
                      <input
                        type="text"
                        value={formData.photoAlbumPages}
                        onChange={(e) => setFormData({ ...formData, photoAlbumPages: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl text-sm"
                        placeholder="40 Sheets (80 Pages)"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Delivery Timeline</label>
                      <input
                        type="text"
                        value={formData.photoDeliveryWeeks}
                        onChange={(e) => setFormData({ ...formData, photoDeliveryWeeks: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl text-sm"
                        placeholder="3 Weeks"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-gray-700">
                      <input
                        type="checkbox"
                        checked={formData.photoHas4kTeaser}
                        onChange={(e) => setFormData({ ...formData, photoHas4kTeaser: e.target.checked })}
                        className="rounded border-gray-300 text-sky-600 focus:ring-sky-500 w-4 h-4"
                      />
                      <span>4K Cinematic Teaser Included</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-gray-700">
                      <input
                        type="checkbox"
                        checked={formData.photoHasDrone}
                        onChange={(e) => setFormData({ ...formData, photoHasDrone: e.target.checked })}
                        className="rounded border-gray-300 text-sky-600 focus:ring-sky-500 w-4 h-4"
                      />
                      <span>Drone 4K Aerial Cinematography</span>
                    </label>
                  </div>
                </div>
              </>
            )}

            {formData.category === 'DJ_MUSIC' && (
              <>
                <div className="flex items-center gap-2 border-b pb-3">
                  <Sparkles className="w-5 h-5 text-pink-600" />
                  <h2 className="text-lg font-bold text-gray-900">Sound Hardware, Lighting & Special FX</h2>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Sound Hardware Tier</label>
                      <input
                        type="text"
                        value={formData.djSoundTier}
                        onChange={(e) => setFormData({ ...formData, djSoundTier: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl text-sm"
                        placeholder="Grand Banquet Setup (Dual Tops + Dual Subs)"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Included Hours</label>
                      <input
                        type="text"
                        value={formData.djIncludedHours}
                        onChange={(e) => setFormData({ ...formData, djIncludedHours: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl text-sm"
                        placeholder="4 Hours"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Cold Pyro Sparkler Rate (₹)</label>
                      <input
                        type="number"
                        value={formData.djColdPyroPrice}
                        onChange={(e) => setFormData({ ...formData, djColdPyroPrice: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl text-sm"
                        placeholder="4000"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Dry Ice Cloud Fog Rate (₹)</label>
                      <input
                        type="number"
                        value={formData.djDryIcePrice}
                        onChange={(e) => setFormData({ ...formData, djDryIcePrice: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl text-sm"
                        placeholder="5000"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            {formData.category === 'DECORATION' && (
              <>
                <div className="flex items-center gap-2 border-b pb-3">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <h2 className="text-lg font-bold text-gray-900">Decoration Specifications & Assets</h2>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Floral Styling Material</label>
                      <input
                        type="text"
                        value={formData.decorFloralType}
                        onChange={(e) => setFormData({ ...formData, decorFloralType: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl text-sm"
                        placeholder="Fresh Exotic Flowers"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Stage Backdrop Dimensions</label>
                      <input
                        type="text"
                        value={formData.decorStageDimensions}
                        onChange={(e) => setFormData({ ...formData, decorStageDimensions: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl text-sm"
                        placeholder="24 ft × 12 ft Stage Backdrop"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-gray-700">
                    <input
                      type="checkbox"
                      checked={formData.decorHasNeonSign}
                      onChange={(e) => setFormData({ ...formData, decorHasNeonSign: e.target.checked })}
                      className="rounded border-gray-300 text-purple-600 focus:ring-purple-500 w-4 h-4"
                    />
                    <span>Custom Couple Neon Sign / Name Board Included</span>
                  </label>
                </div>
              </>
            )}

            {formData.category === 'MAKEUP' && (
              <>
                <div className="flex items-center gap-2 border-b pb-3">
                  <Sparkles className="w-5 h-5 text-rose-600" />
                  <h2 className="text-lg font-bold text-gray-900">Bridal Makeover & Styling Policies</h2>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Makeup Technique</label>
                      <input
                        type="text"
                        value={formData.makeupTechnique}
                        onChange={(e) => setFormData({ ...formData, makeupTechnique: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl text-sm"
                        placeholder="HD Bridal Makeup / Airbrush"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Family Party Makeup Rate (₹ / person)</label>
                      <input
                        type="number"
                        value={formData.makeupFamilyRate}
                        onChange={(e) => setFormData({ ...formData, makeupFamilyRate: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl text-sm"
                        placeholder="2500"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-gray-700">
                    <input
                      type="checkbox"
                      checked={formData.makeupDoorstep}
                      onChange={(e) => setFormData({ ...formData, makeupDoorstep: e.target.checked })}
                      className="rounded border-gray-300 text-rose-600 focus:ring-rose-500 w-4 h-4"
                    />
                    <span>Doorstep / Venue Visit Available (Artist travels to bride)</span>
                  </label>
                </div>
              </>
            )}

            {formData.category === 'PRIEST_PANDIT' && (
              <>
                <div className="flex items-center gap-2 border-b pb-3">
                  <Sparkles className="w-5 h-5 text-orange-600" />
                  <h2 className="text-lg font-bold text-gray-900">Vedic Ceremonies & Hawan Samagri Kit</h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-2">Supported Ceremonies</label>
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
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                              isChecked
                                ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
                                : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            {isChecked ? '✓ ' : '+ '}
                            {ceremony}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Pure Ghee Hawan Kit Price (₹)</label>
                      <input
                        type="number"
                        value={formData.panditHawanKitPrice}
                        onChange={(e) => setFormData({ ...formData, panditHawanKitPrice: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl text-sm"
                        placeholder="2500"
                      />
                    </div>
                    <div className="flex items-center pt-5">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-gray-700">
                        <input
                          type="checkbox"
                          checked={formData.panditHawanKitIncluded}
                          onChange={(e) => setFormData({ ...formData, panditHawanKitIncluded: e.target.checked })}
                          className="rounded border-gray-300 text-orange-600 focus:ring-orange-500 w-4 h-4"
                        />
                        <span>Panditji Brings Complete Hawan Samagri Kit</span>
                      </label>
                    </div>
                  </div>
                </div>
              </>
            )}

            {formData.category === 'OTHER' && (
              <>
                <div className="flex items-center gap-2 border-b pb-3">
                  <Sparkles className="w-5 h-5 text-gray-600" />
                  <h2 className="text-lg font-bold text-gray-900">Celebration Service Specifications</h2>
                </div>
                <p className="text-xs text-gray-500">
                  Custom equipment, setup instructions, and deliverables can be listed in your description and add-on services.
                </p>
              </>
            )}
          </div>
        )}

        {/* STEP 5: PHOTOS & REVIEW */}
        {step === 5 && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 border-b pb-3">
              <ImageIcon className="w-5 h-5 text-rose-600" />
              <h2 className="text-lg font-bold text-gray-900">Photos, Base Pricing & Submission</h2>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Starting / Base Price (₹) *</label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-lg font-bold text-gray-900"
                placeholder="e.g. 25000"
              />
              <p className="text-xs text-gray-400 mt-1">Starting base package price displayed on cards in exploration feeds.</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Upload Venue & Service Photos</label>
              <label className="block w-full cursor-pointer">
                <div className="border-2 border-dashed border-gray-300 rounded-2xl p-6 text-center hover:border-rose-400 transition-colors bg-gray-50/50">
                  <ImageIcon className="w-8 h-8 text-gray-400 mx-auto mb-1.5" />
                  <p className="font-semibold text-sm text-gray-700">Click to upload photos</p>
                  <p className="text-xs text-gray-400 mt-0.5">JPG, PNG up to 5MB each</p>
                </div>
                <input type="file" accept="image/*" multiple onChange={handleAddImage} className="hidden" />
              </label>
            </div>

            {formData.images.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {formData.images.map((url, idx) => (
                  <div key={idx} className="relative aspect-video rounded-xl overflow-hidden border group">
                    <img src={url} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          images: prev.images.filter((_, i) => i !== idx),
                        }))
                      }
                      className="absolute top-2 right-2 w-6 h-6 bg-red-600 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Final Review Box */}
            <div className="bg-rose-50/60 border border-rose-200/60 p-4 rounded-xl space-y-2 text-xs text-gray-700">
              <h4 className="font-bold text-sm text-rose-950 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-rose-600" />
                Ready to Publish Listing
              </h4>
              <p><strong>Name:</strong> {formData.name || 'Untitled Service'}</p>
              <p><strong>Category:</strong> {formData.category} • <strong>City:</strong> {formData.city}</p>
              <p><strong>Celebrations:</strong> {formData.supportedCelebrations.join(', ')}</p>
              <p><strong>Starting Price:</strong> ₹{formData.price || '0'}</p>
              <p><strong>GPS:</strong> {formData.latitude && formData.longitude ? `${formData.latitude}, ${formData.longitude}` : 'Manual entry'}</p>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-100">
          <button
            type="button"
            onClick={handlePrev}
            disabled={step === 1 || loading}
            className="flex items-center gap-2 px-5 py-2.5 text-gray-600 font-semibold text-sm disabled:opacity-50 hover:bg-gray-50 rounded-xl"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>

          {step < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex items-center gap-2 bg-gray-900 hover:bg-black text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-all shadow-md shadow-gray-200"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-8 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg shadow-rose-200 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Publish Listing 🚀'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
