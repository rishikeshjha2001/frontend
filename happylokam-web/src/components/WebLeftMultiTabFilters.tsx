'use client';

import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Layers,
  IndianRupee,
  MapPin,
  Star,
  Users,
  ShieldCheck,
  Tag,
  ArrowUpDown,
  RotateCcw,
  Check,
  Search,
  X,
} from 'lucide-react';
import {
  PRIMARY_CELEBRATION_TABS,
  OCCASION_HIERARCHIES,
  DEFAULT_ALL_SUBCATEGORIES,
  detectOccasion,
} from '@/constants/celebrationHierarchy';

export interface WebFilterTabProps {
  category: string;
  setCategory: (val: string) => void;
  selectedSubCategory: string;
  setSelectedSubCategory: (val: string) => void;
  priceRange: number;
  setPriceRange: (val: number) => void;
  minPrice: number;
  setMinPrice: (val: number) => void;
  location: string;
  setLocation: (val: string) => void;
  ratingFilter: number;
  setRatingFilter: (val: number) => void;
  capacityFilter: string;
  setCapacityFilter: (val: string) => void;
  foodFilter: string;
  setFoodFilter: (val: string) => void;
  valetOnly: boolean;
  setValetOnly: (v: boolean) => void;
  acOnly: boolean;
  setAcOnly: (v: boolean) => void;
  droneOnly: boolean;
  setDroneOnly: (v: boolean) => void;
  albumOnly: boolean;
  setAlbumOnly: (v: boolean) => void;
  coldPyroOnly: boolean;
  setColdPyroOnly: (v: boolean) => void;
  dryIceOnly: boolean;
  setDryIceOnly: (v: boolean) => void;
  freshFlowersOnly: boolean;
  setFreshFlowersOnly: (v: boolean) => void;
  neonSignOnly: boolean;
  setNeonSignOnly: (v: boolean) => void;
  doorstepOnly: boolean;
  setDoorstepOnly: (v: boolean) => void;
  airbrushOnly: boolean;
  setAirbrushOnly: (v: boolean) => void;
  hawanKitOnly: boolean;
  setHawanKitOnly: (v: boolean) => void;
  verifiedOnly: boolean;
  setVerifiedOnly: (v: boolean) => void;
  selectedTags: string[];
  setSelectedTags: (val: string[]) => void;
  sortBy: string;
  setSortBy: (val: string) => void;
  onResetAll: () => void;
  onCloseMobile?: () => void;
  totalResults: number;
}

type LeftTabKey =
  | 'category'
  | 'subcategory'
  | 'budget'
  | 'location'
  | 'rating'
  | 'capacity'
  | 'amenities'
  | 'tags'
  | 'sort';

const POPULAR_CITIES = [
  'Patna',
  'Gaya',
  'Muzaffarpur',
  'Bhagalpur',
  'Darbhanga',
  'Delhi NCR',
  'Varanasi',
  'Lucknow',
  'Kolkata',
  'Mumbai',
  'Jaipur',
];

const POPULAR_TAGS = [
  '20% Token Lock',
  'Verified Partner',
  'Central AC Hall',
  'Open Lawn',
  'Valet Parking',
  'Rooftop Dining',
  'Poolside',
  'Live Chaat Counters',
  'Live Tandoor',
  '4K Teaser Reel',
  'Licensed Drone',
  'Punjabi Dhol',
  'Cold Pyro',
  'Floral Mandap',
  'Balloon Arch',
  'Airbrush Bridal',
  'Private Cabin',
  'Budget Friendly',
  'Luxury Premium',
];

export function WebLeftMultiTabFilters(props: WebFilterTabProps) {
  const {
    category,
    setCategory,
    selectedSubCategory,
    setSelectedSubCategory,
    priceRange,
    setPriceRange,
    minPrice,
    setMinPrice,
    location,
    setLocation,
    ratingFilter,
    setRatingFilter,
    capacityFilter,
    setCapacityFilter,
    foodFilter,
    setFoodFilter,
    valetOnly,
    setValetOnly,
    acOnly,
    setAcOnly,
    droneOnly,
    setDroneOnly,
    albumOnly,
    setAlbumOnly,
    coldPyroOnly,
    setColdPyroOnly,
    dryIceOnly,
    setDryIceOnly,
    freshFlowersOnly,
    setFreshFlowersOnly,
    neonSignOnly,
    setNeonSignOnly,
    doorstepOnly,
    setDoorstepOnly,
    airbrushOnly,
    setAirbrushOnly,
    hawanKitOnly,
    setHawanKitOnly,
    verifiedOnly,
    setVerifiedOnly,
    selectedTags,
    setSelectedTags,
    sortBy,
    setSortBy,
    onResetAll,
    onCloseMobile,
    totalResults,
  } = props;

  const [activeTab, setActiveTab] = useState<LeftTabKey>('category');
  const [tagQuery, setTagQuery] = useState('');

  const dynamicSubCategories = useMemo(() => {
    const clean = (category || 'ALL').toUpperCase();
    if (clean !== 'ALL' && OCCASION_HIERARCHIES[clean]) {
      return OCCASION_HIERARCHIES[clean].subCategories;
    }
    const detected = detectOccasion('', category);
    if (detected) return detected.subCategories;
    return DEFAULT_ALL_SUBCATEGORIES;
  }, [category]);

  const toggleTag = (t: string) => {
    const exists = selectedTags.some((x) => x.toLowerCase() === t.toLowerCase());
    if (exists) {
      setSelectedTags(selectedTags.filter((x) => x.toLowerCase() !== t.toLowerCase()));
    } else {
      setSelectedTags([...selectedTags, t]);
    }
  };

  const countAmenities =
    (foodFilter !== 'all' ? 1 : 0) +
    [
      valetOnly,
      acOnly,
      droneOnly,
      albumOnly,
      coldPyroOnly,
      dryIceOnly,
      freshFlowersOnly,
      neonSignOnly,
      doorstepOnly,
      airbrushOnly,
      hawanKitOnly,
    ].filter(Boolean).length;

  const tabCount = (k: LeftTabKey): number => {
    switch (k) {
      case 'category':
        return category !== 'ALL' && category !== 'All' ? 1 : 0;
      case 'subcategory':
        return selectedSubCategory !== 'ALL' ? 1 : 0;
      case 'budget':
        return (priceRange < 500000 ? 1 : 0) + (minPrice > 0 ? 1 : 0);
      case 'location':
        return location.trim() ? 1 : 0;
      case 'rating':
        return (ratingFilter > 0 ? 1 : 0) + (verifiedOnly ? 1 : 0);
      case 'capacity':
        return capacityFilter !== 'all' ? 1 : 0;
      case 'amenities':
        return countAmenities;
      case 'tags':
        return selectedTags.length;
      case 'sort':
        return sortBy !== 'Relevance' ? 1 : 0;
    }
  };

  const totalActive =
    tabCount('category') +
    tabCount('subcategory') +
    tabCount('budget') +
    tabCount('location') +
    tabCount('rating') +
    tabCount('capacity') +
    tabCount('amenities') +
    tabCount('tags') +
    tabCount('sort');

  const LEFT_TABS: { key: LeftTabKey; label: string; Icon: any }[] = [
    { key: 'category', label: 'Celebrations', Icon: Sparkles },
    { key: 'subcategory', label: 'Sub-Types', Icon: Layers },
    { key: 'budget', label: 'Price & Budget', Icon: IndianRupee },
    { key: 'location', label: 'Location', Icon: MapPin },
    { key: 'rating', label: 'Rating & Trust', Icon: Star },
    { key: 'capacity', label: 'Guests', Icon: Users },
    { key: 'amenities', label: 'Food & Specs', Icon: ShieldCheck },
    { key: 'tags', label: 'Tags', Icon: Tag },
    { key: 'sort', label: 'Sort By', Icon: ArrowUpDown },
  ];

  const amenityItems: { label: string; checked: boolean; toggle: () => void }[] = [
    { label: 'Valet Parking', checked: valetOnly, toggle: () => setValetOnly(!valetOnly) },
    { label: 'Central AC Hall', checked: acOnly, toggle: () => setAcOnly(!acOnly) },
    { label: '4K Drone Shoot', checked: droneOnly, toggle: () => setDroneOnly(!droneOnly) },
    { label: 'Hardcover Album', checked: albumOnly, toggle: () => setAlbumOnly(!albumOnly) },
    { label: 'Cold Pyro FX', checked: coldPyroOnly, toggle: () => setColdPyroOnly(!coldPyroOnly) },
    { label: 'Dry Ice Stage Fog', checked: dryIceOnly, toggle: () => setDryIceOnly(!dryIceOnly) },
    { label: 'Fresh Exotic Flowers', checked: freshFlowersOnly, toggle: () => setFreshFlowersOnly(!freshFlowersOnly) },
    { label: 'Custom Neon Sign', checked: neonSignOnly, toggle: () => setNeonSignOnly(!neonSignOnly) },
    { label: 'Doorstep Makeover', checked: doorstepOnly, toggle: () => setDoorstepOnly(!doorstepOnly) },
    { label: 'Airbrush Makeup', checked: airbrushOnly, toggle: () => setAirbrushOnly(!airbrushOnly) },
    { label: 'Vedic Hawan Kit', checked: hawanKitOnly, toggle: () => setHawanKitOnly(!hawanKitOnly) },
  ];

  return (
    <div className="bg-white rounded-2xl lg:rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-900/5 overflow-hidden flex flex-col h-full lg:h-auto">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
        <div className="flex items-center gap-2">
          <span className="text-sm font-black text-slate-900">Filter &amp; Refine</span>
          {totalActive > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black">
              {totalActive}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetAll}
            className="flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-700 px-2 py-1 rounded-lg hover:bg-rose-50 transition"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg bg-slate-200/70 text-slate-700 lg:hidden"
              aria-label="Close filters"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Split Layout: Left Multi-Tab Navigation + Right Active Options Pane */}
      <div className="flex flex-1 min-h-0 lg:min-h-[460px] lg:max-h-[600px]">
        {/* Left Vertical Tab Rail */}
        <div className="w-[92px] sm:w-[108px] shrink-0 bg-slate-50 border-r border-slate-200/80 overflow-y-auto">
          {LEFT_TABS.map(({ key, label, Icon }) => {
            const active = activeTab === key;
            const badge = tabCount(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`w-full px-2.5 py-3 text-left border-b border-slate-200/60 relative transition-all flex flex-col gap-1 ${
                  active
                    ? 'bg-white text-slate-900 font-black'
                    : 'text-slate-600 hover:bg-slate-100/70 font-semibold'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 bg-rose-600 rounded-r-full" />
                )}
                <div className="flex items-center justify-between w-full">
                  <Icon className={`w-3.5 h-3.5 ${active ? 'text-rose-600' : 'text-slate-400'}`} />
                  {badge > 0 && (
                    <span className="min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-black flex items-center justify-center">
                      {badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] leading-tight">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Options Pane */}
        <div className="flex-1 p-3.5 overflow-y-auto custom-scrollbar space-y-3 bg-white">
          {/* CATEGORY / CELEBRATION TAB */}
          {activeTab === 'category' && (
            <div className="space-y-2">
              <div className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Occasion &amp; Category
              </div>
              <div className="space-y-1.5">
                {PRIMARY_CELEBRATION_TABS.map((t) => {
                  const selected = category.toUpperCase() === t.id.toUpperCase();
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setCategory(t.id);
                        setSelectedSubCategory('ALL');
                      }}
                      className={`w-full px-2.5 py-2 rounded-xl border text-left text-xs font-bold flex items-center gap-2 transition ${
                        selected
                          ? 'bg-rose-50 border-rose-500 text-rose-800 shadow-xs'
                          : 'bg-slate-50/70 border-slate-200/70 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span>{t.icon}</span>
                      <span className="flex-1 truncate">{t.label}</span>
                      {selected && <Check className="w-3.5 h-3.5 text-rose-600" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SUB-CATEGORY TAB */}
          {activeTab === 'subcategory' && (
            <div className="space-y-2">
              <div className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Sub-Categories &amp; Specialties
              </div>
              <div className="space-y-1.5">
                {dynamicSubCategories.map((sub) => {
                  const isAllItem = sub.id.startsWith('all-');
                  const targetKey = isAllItem ? 'ALL' : sub.id;
                  const active = selectedSubCategory === targetKey;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSelectedSubCategory(targetKey)}
                      className={`w-full px-2.5 py-2 rounded-xl border text-left text-xs font-bold flex items-center gap-2 transition ${
                        active
                          ? 'bg-rose-50 border-rose-500 text-rose-800'
                          : 'bg-slate-50/70 border-slate-200/70 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span>{sub.icon}</span>
                      <span className="flex-1">{sub.label}</span>
                      {active && <Check className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* BUDGET TAB */}
          {activeTab === 'budget' && (
            <div className="space-y-4">
              <div className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Price &amp; Budget Range
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-500">Max Budget:</span>
                  <span className="text-rose-600 font-black">
                    {priceRange >= 500000 ? 'Any Budget (₹5L+)' : `Up to ₹${priceRange.toLocaleString('en-IN')}`}
                  </span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={500000}
                  step={1000}
                  value={priceRange}
                  onChange={(e) => setPriceRange(Number(e.target.value))}
                  className="w-full accent-rose-600 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Min Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={minPrice || ''}
                    onChange={(e) => setMinPrice(Math.max(0, Number(e.target.value) || 0))}
                    placeholder="0"
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Max Price (₹)</label>
                  <input
                    type="number"
                    min={500}
                    value={priceRange}
                    onChange={(e) => setPriceRange(Number(e.target.value) || 500000)}
                    placeholder="500000"
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-800"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Under ₹15K', min: 0, max: 15000 },
                  { label: '₹15K – ₹50K', min: 15000, max: 50000 },
                  { label: '₹50K – ₹1.5L', min: 50000, max: 150000 },
                  { label: '₹1.5L+', min: 150000, max: 500000 },
                ].map((p) => {
                  const active = minPrice === p.min && priceRange === p.max;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setMinPrice(p.min);
                        setPriceRange(p.max);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* LOCATION TAB */}
          {activeTab === 'location' && (
            <div className="space-y-3">
              <div className="text-xs font-black text-slate-900 uppercase tracking-wider">
                City &amp; Neighborhood
              </div>
              <div className="relative">
                <MapPin className="w-3.5 h-3.5 text-rose-500 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Type city or area..."
                  className="w-full pl-8 pr-7 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 outline-none focus:border-rose-500"
                />
                {location && (
                  <button
                    type="button"
                    onClick={() => setLocation('')}
                    className="absolute right-2 top-2 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setLocation('')}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border ${
                    !location.trim()
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  🌍 All Cities
                </button>
                {POPULAR_CITIES.map((c) => {
                  const active = location.trim().toLowerCase() === c.toLowerCase();
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setLocation(c)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border ${
                        active
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-rose-300'
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* RATING & TRUST TAB */}
          {activeTab === 'rating' && (
            <div className="space-y-3">
              <div className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Minimum Rating &amp; Trust
              </div>
              <div className="space-y-1.5">
                {[0, 3.5, 4.0, 4.5, 4.8].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRatingFilter(r)}
                    className={`w-full px-3 py-2 rounded-xl border text-left text-xs font-bold flex items-center justify-between transition ${
                      ratingFilter === r
                        ? 'bg-amber-50 border-amber-500 text-amber-900'
                        : 'bg-slate-50/70 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <Star
                        className={`w-3.5 h-3.5 ${
                          r > 0 ? 'fill-amber-500 text-amber-500' : 'text-slate-400'
                        }`}
                      />
                      <span>{r === 0 ? 'Any Rating' : `${r}★ & Above`}</span>
                    </span>
                    {ratingFilter === r && <Check className="w-3.5 h-3.5 text-amber-600" />}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setVerifiedOnly(!verifiedOnly)}
                className={`w-full px-3 py-2.5 rounded-xl border text-left text-xs font-bold flex items-center justify-between transition ${
                  verifiedOnly
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                    : 'bg-slate-50/70 border-slate-200 text-slate-700'
                }`}
              >
                <span>🛡️ KYC Verified Hosts Only</span>
                {verifiedOnly && <Check className="w-3.5 h-3.5 text-emerald-600" />}
              </button>
            </div>
          )}

          {/* CAPACITY TAB */}
          {activeTab === 'capacity' && (
            <div className="space-y-2">
              <div className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Guest Capacity
              </div>
              <div className="space-y-1.5">
                {[
                  { id: 'all', label: 'Any Guest Count' },
                  { id: 'small', label: 'Intimate (Under 100 Guests)' },
                  { id: 'medium', label: 'Medium (100 – 300 Guests)' },
                  { id: 'large', label: 'Grand (300 – 800 Guests)' },
                  { id: 'mega', label: 'Mega Royal (800+ Guests)' },
                ].map((cap) => {
                  const active = capacityFilter === cap.id;
                  return (
                    <button
                      key={cap.id}
                      type="button"
                      onClick={() => setCapacityFilter(cap.id)}
                      className={`w-full px-3 py-2.5 rounded-xl border text-left text-xs font-bold flex items-center justify-between transition ${
                        active
                          ? 'bg-rose-50 border-rose-500 text-rose-800'
                          : 'bg-slate-50/70 border-slate-200 text-slate-700'
                      }`}
                    >
                      <span>{cap.label}</span>
                      {active && <Check className="w-3.5 h-3.5 text-rose-600" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* FOOD & AMENITIES TAB */}
          {activeTab === 'amenities' && (
            <div className="space-y-3">
              <div className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Dietary &amp; Food
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all', label: 'All Options' },
                  { id: 'veg_only', label: '🟢 Pure Veg Only' },
                  { id: 'veg_nonveg', label: '🍽️ Veg & Non-Veg' },
                  { id: 'non_veg', label: '🍗 Non-Veg Available' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFoodFilter(f.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border ${
                      foodFilter === f.id
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="text-xs font-black text-slate-900 uppercase tracking-wider pt-2">
                Venue &amp; Service Specs
              </div>
              <div className="space-y-1.5">
                {amenityItems.map((am) => (
                  <button
                    key={am.label}
                    type="button"
                    onClick={am.toggle}
                    className={`w-full px-2.5 py-2 rounded-xl border text-left text-xs font-bold flex items-center justify-between transition ${
                      am.checked
                        ? 'bg-rose-50 border-rose-500 text-rose-800'
                        : 'bg-slate-50/70 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span>{am.label}</span>
                    {am.checked && <Check className="w-3.5 h-3.5 text-rose-600" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAGS TAB */}
          {activeTab === 'tags' && (
            <div className="space-y-3">
              <div className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Discovery Tags ({selectedTags.length})
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={tagQuery}
                  onChange={(e) => setTagQuery(e.target.value)}
                  placeholder="Filter tags..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {POPULAR_TAGS.filter((t) =>
                  t.toLowerCase().includes(tagQuery.trim().toLowerCase())
                ).map((t) => {
                  const active = selectedTags.some((x) => x.toLowerCase() === t.toLowerCase());
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleTag(t)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-rose-300'
                      }`}
                    >
                      #{t}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SORT TAB */}
          {activeTab === 'sort' && (
            <div className="space-y-2">
              <div className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Sort By Priority
              </div>
              <div className="space-y-1.5">
                {[
                  { id: 'Relevance', label: '🔥 Featured & Relevance' },
                  { id: 'Price: Low to High', label: '💰 Price: Low to High' },
                  { id: 'Price: High to Low', label: '👑 Price: High to Low' },
                  { id: 'Highest Rated', label: '⭐ Highest Rated First' },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSortBy(s.id)}
                    className={`w-full px-3 py-2.5 rounded-xl border text-left text-xs font-bold flex items-center justify-between ${
                      sortBy === s.id
                        ? 'bg-rose-50 border-rose-500 text-rose-800'
                        : 'bg-slate-50/70 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span>{s.label}</span>
                    {sortBy === s.id && <Check className="w-3.5 h-3.5 text-rose-600" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer count strip */}
      <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between">
        <span className="text-xs font-bold text-slate-600">
          {totalResults} matching option{totalResults === 1 ? '' : 's'}
        </span>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="px-4 py-1.5 rounded-full bg-rose-600 text-white text-xs font-black lg:hidden"
          >
            Show {totalResults} Results
          </button>
        )}
      </div>
    </div>
  );
}
