'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, MapPin, Calendar, Star, Filter, SlidersHorizontal, ChevronDown, Check, X, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { apiClient } from '@/lib/api-client';
import { detectOccasion, OccasionHierarchy, OccasionSubCategory } from '@/constants/celebrationHierarchy';
import { resolvePhotoUri } from '@/utils/photo';

const CATEGORIES = [
  'All',
  'Wedding & Reception',
  'Birthday Party',
  'Haldi & Sangeet',
  'Anniversary',
  'Bachelor Party',
  'Kitty Party',
  'Pool Party',
  'Corporate Events',
  'Cocktail & DJ Night',
  'Festive Puja & Katha',
  'Baby Shower',
  'Reunion & Farewell',
  'Venues',
  'Restaurants & Restro',
  'Catering',
  'Photography',
  'Decorators',
  'DJ & Sound',
  'Pandit',
  'Bridal Makeup',
  'Dandiya',
];

const CATEGORY_CHIPS = [
  { id: 'All', label: 'All', icon: '🌟' },
  { id: 'Wedding & Reception', label: 'Wedding & Reception', icon: '👑' },
  { id: 'Birthday Party', label: 'Birthday Party', icon: '🎂' },
  { id: 'Haldi & Sangeet', label: 'Haldi & Sangeet', icon: '💛' },
  { id: 'Anniversary', label: 'Anniversary', icon: '💑' },
  { id: 'Bachelor Party', label: 'Bachelor Party', icon: '🎉' },
  { id: 'Kitty Party', label: 'Kitty Party', icon: '☕' },
  { id: 'Pool Party', label: 'Pool Party', icon: '🏊‍♂️' },
  { id: 'Corporate Events', label: 'Corporate Events', icon: '💼' },
  { id: 'Cocktail & DJ Night', label: 'Cocktail & DJ', icon: '🍸' },
  { id: 'Festive Puja & Katha', label: 'Festive Puja', icon: '🪔' },
  { id: 'Baby Shower', label: 'Baby Shower', icon: '👶' },
  { id: 'Venues', label: 'Banquet Halls', icon: '🏛️' },
  { id: 'Restaurants & Restro', label: 'Restros & Cafes', icon: '🍽️' },
  { id: 'Catering', label: 'Catering', icon: '🍛' },
  { id: 'Decorators', label: 'Decorators', icon: '🌸' },
  { id: 'DJ & Sound', label: 'DJ & Sound', icon: '🎵' },
  { id: 'Photography', label: 'Photography', icon: '📸' },
  { id: 'Bridal Makeup', label: 'Bridal Makeup', icon: '💄' },
];

interface ExplorePageProps {
  initialQuery?: string;
  initialLocation?: string;
  initialCategory?: string;
}

function ExplorePageInner({
  initialQuery = '',
  initialLocation = '',
  initialCategory = 'All'
}: ExplorePageProps = {}) {
  const searchParams = useSearchParams();
  const urlQuery = searchParams ? (searchParams.get('q') || searchParams.get('query') || searchParams.get('search') || '') : '';
  const urlLocation = searchParams ? (searchParams.get('location') || searchParams.get('city') || '') : '';
  const urlCategory = searchParams ? (searchParams.get('category') || '') : '';
  const urlOccasion = searchParams ? (searchParams.get('occasion') || '') : '';
  const urlSubCategory = searchParams ? (searchParams.get('subCategory') || '') : '';

  const [query, setQuery] = useState(urlQuery || initialQuery);
  const [location, setLocation] = useState(urlLocation || initialLocation);
  const [category, setCategory] = useState(urlCategory || initialCategory);
  const [priceRange, setPriceRange] = useState(500000);
  const [ratingFilter, setRatingFilter] = useState(0);
  const [capacityFilter, setCapacityFilter] = useState('all');
  const [foodFilter, setFoodFilter] = useState('all');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  // Category-specific sub-filters
  const [valetOnly, setValetOnly] = useState(false);
  const [acOnly, setAcOnly] = useState(false);
  const [droneOnly, setDroneOnly] = useState(false);
  const [albumOnly, setAlbumOnly] = useState(false);
  const [coldPyroOnly, setColdPyroOnly] = useState(false);
  const [dryIceOnly, setDryIceOnly] = useState(false);
  const [freshFlowersOnly, setFreshFlowersOnly] = useState(false);
  const [neonSignOnly, setNeonSignOnly] = useState(false);
  const [doorstepOnly, setDoorstepOnly] = useState(false);
  const [airbrushOnly, setAirbrushOnly] = useState(false);
  const [hawanKitOnly, setHawanKitOnly] = useState(false);
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>(urlSubCategory || 'ALL');

  const [listings, setListings] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState('Relevance');

  const detectedOccasion = useMemo(() => {
    return detectOccasion(query, category);
  }, [query, category]);

  useEffect(() => {
    setSelectedSubCategory(urlSubCategory || 'ALL');
  }, [category, query, urlSubCategory]);

  useEffect(() => {
    if (urlQuery) setQuery(urlQuery);
    else if (initialQuery) setQuery(initialQuery);

    if (urlLocation) setLocation(urlLocation);
    else if (initialLocation) setLocation(initialLocation);

    if (urlCategory) {
      const match = CATEGORIES.find(c => c.toLowerCase() === urlCategory.toLowerCase());
      setCategory(match || urlCategory);
    } else if (urlOccasion) {
      const match = CATEGORIES.find(c => c.toLowerCase().includes(urlOccasion.toLowerCase()));
      setCategory(match || urlOccasion);
    } else if (initialCategory) {
      setCategory(initialCategory);
    }
  }, [urlQuery, urlLocation, urlCategory, urlOccasion, initialQuery, initialLocation, initialCategory]);

  useEffect(() => {
    document.title = "Explore | happylokam";
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [listingsRes, eventsRes, sectionsRes]: [any, any, any] = await Promise.all([
          apiClient.get('/listings').catch(() => ({ data: [] })),
          apiClient.get('/events').catch(() => ({ data: [] })),
          apiClient.get('/sections').catch(() => ({ data: [] }))
        ]);
        const secItems = (sectionsRes.data || []).flatMap((s: any) =>
          (s.items || []).map((it: any) => ({
            id: it.id,
            title: it.title,
            category: it.type || it.itemType || s.title || 'Celebration',
            city: it.location || 'All India',
            price: it.price || 0,
            rating: it.rating || 4.9,
            image: it.image,
            badge: it.cornerTag || it.tag || it.badge,
            itemType: it.itemType,
            supportedCelebrations: it.supportedCelebrations,
            pricePerPlateVeg: it.pricePerPlateVeg,
            pricePerPlateNonVeg: it.pricePerPlateNonVeg,
            maxGuests: it.maxGuests,
            amenitiesPolicy: it.amenitiesPolicy || {},
          }))
        );
        const combined = [...(listingsRes.data || []), ...secItems];
        setListings(combined);
        setEvents(eventsRes.data || []);
      } catch (err) {
        setListings([]);
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const filteredListings = listings
    .filter((l) => {
      const q = query.toLowerCase().trim();
      const celebStr = (Array.isArray(l.supportedCelebrations) ? l.supportedCelebrations : []).join(' ').toLowerCase().replace(/_/g, ' ');
      const lTitle = (l.title || '').toLowerCase();
      const lCat = (l.category || '').toLowerCase();

      // Advanced query matching across titles, categories, celebrations, and domain keywords
      let matchesQuery =
        q === '' ||
        lTitle.includes(q) ||
        lCat.includes(q) ||
        celebStr.includes(q);

      if (!matchesQuery && q) {
        if (q.includes('cater') || q.includes('food') || q.includes('buffet') || q.includes('halwai')) {
          matchesQuery = lCat.includes('cater') || lTitle.includes('cater') || lTitle.includes('buffet') || lTitle.includes('food') || Boolean(l.pricePerPlateVeg) || Boolean(l.pricePerPlateNonVeg);
        } else if (q.includes('restro') || q.includes('restaurant') || q.includes('cafe') || q.includes('lounge') || q.includes('dining')) {
          matchesQuery = lCat.includes('restro') || lCat.includes('restaurant') || lCat.includes('cafe') || lCat.includes('lounge') || lCat.includes('dining') || lTitle.includes('restro') || lTitle.includes('restaurant') || lTitle.includes('cafe') || lTitle.includes('lounge') || lTitle.includes('dining') || lTitle.includes('bistro');
        } else if (q.includes('wedding') || q.includes('shaadi') || q.includes('vivah') || q.includes('marriage')) {
          matchesQuery = celebStr.includes('wedding') || lCat.includes('wedding') || lTitle.includes('wedding') || lCat.includes('venue') || lTitle.includes('mandap') || lTitle.includes('banquet');
        } else if (q.includes('birthday') || q.includes('bday')) {
          matchesQuery = celebStr.includes('birthday') || lCat.includes('birthday') || lTitle.includes('birthday') || lTitle.includes('cake') || lCat.includes('venue');
        } else if (q.includes('venue') || q.includes('banquet') || q.includes('hall')) {
          matchesQuery = lCat.includes('venue') || lCat.includes('hall') || lTitle.includes('banquet') || lTitle.includes('hall') || lTitle.includes('lawn') || lTitle.includes('resort');
        }
      }

      const matchesLoc = location === '' || l.city?.toLowerCase().includes(location.toLowerCase());

      const catLower = category.toLowerCase();
      let matchesCat = category === 'All';
      if (!matchesCat) {
        if (catLower.includes('cater')) {
          matchesCat = lCat.includes('cater') || lTitle.includes('cater') || lTitle.includes('buffet') || lTitle.includes('food') || Boolean(l.pricePerPlateVeg) || Boolean(l.pricePerPlateNonVeg);
        } else if (catLower.includes('restro') || catLower.includes('restaurant')) {
          matchesCat = lCat.includes('restro') || lCat.includes('restaurant') || lCat.includes('cafe') || lCat.includes('lounge') || lCat.includes('dining') ||
            lTitle.includes('restro') || lTitle.includes('restaurant') || lTitle.includes('cafe') || lTitle.includes('lounge') || lTitle.includes('dining') || lTitle.includes('bistro');
        } else if (catLower.includes('venue') || catLower.includes('banquet') || catLower === 'venues') {
          matchesCat = lCat.includes('venue') || lCat.includes('hall') || lTitle.includes('banquet') || lTitle.includes('hall') || lTitle.includes('lawn') || lTitle.includes('palace') || lTitle.includes('resort');
        } else if (catLower.includes('photo')) {
          matchesCat = lCat.includes('photo') || lCat.includes('cinema') || lTitle.includes('photo') || lTitle.includes('cinema') || lTitle.includes('shoot');
        } else if (catLower.includes('dj') || catLower.includes('sound')) {
          matchesCat = lCat.includes('dj') || lCat.includes('sound') || lCat.includes('music') || lTitle.includes('dj') || lTitle.includes('sound') || lTitle.includes('music');
        } else if (catLower.includes('decor')) {
          matchesCat = lCat.includes('decor') || lTitle.includes('decor') || lTitle.includes('floral') || lTitle.includes('balloon');
        } else if (catLower.includes('makeup')) {
          matchesCat = lCat.includes('makeup') || lTitle.includes('makeup') || lTitle.includes('bridal');
        } else if (catLower.includes('mehndi')) {
          matchesCat = lCat.includes('mehndi') || lCat.includes('henna') || lTitle.includes('mehndi');
        } else if (catLower.includes('pandit') || catLower.includes('puja')) {
          matchesCat = lCat.includes('pandit') || lCat.includes('puja') || lTitle.includes('pandit') || lTitle.includes('puja') || celebStr.includes('puja');
        } else if (catLower.includes('wedding')) {
          matchesCat = celebStr.includes('wedding') || lCat.includes('wedding') || lTitle.includes('wedding') || lCat.includes('venue') || lTitle.includes('mandap') || lTitle.includes('banquet');
        } else if (catLower.includes('birthday')) {
          matchesCat = celebStr.includes('birthday') || lCat.includes('birthday') || lTitle.includes('birthday') || lTitle.includes('cake');
        } else if (catLower.includes('haldi')) {
          matchesCat = celebStr.includes('haldi') || lCat.includes('haldi') || celebStr.includes('sangeet');
        } else if (catLower.includes('anniversary')) {
          matchesCat = celebStr.includes('anniversary') || lCat.includes('anniversary');
        } else if (catLower.includes('bachelor')) {
          matchesCat = celebStr.includes('bachelor') || lCat.includes('bachelor');
        } else if (catLower.includes('kitty')) {
          matchesCat = celebStr.includes('kitty') || lCat.includes('kitty');
        } else if (catLower.includes('pool')) {
          matchesCat = celebStr.includes('pool') || lCat.includes('pool');
        } else if (catLower.includes('corporate')) {
          matchesCat = celebStr.includes('office') || celebStr.includes('corporate') || lCat.includes('corporate');
        } else if (catLower.includes('cocktail')) {
          matchesCat = celebStr.includes('cocktail') || lCat.includes('dj') || lCat.includes('cocktail');
        } else if (catLower.includes('baby')) {
          matchesCat = celebStr.includes('baby') || lCat.includes('baby');
        } else if (catLower.includes('reunion')) {
          matchesCat = celebStr.includes('reunion') || lCat.includes('reunion');
        } else {
          matchesCat = lCat.includes(catLower) || celebStr.includes(catLower) || lTitle.includes(catLower);
        }
      }

      // Capacity Filter
      if (capacityFilter !== 'all') {
        const guests = Number(l.maxGuests || l.capacity || 200);
        if (capacityFilter === 'small' && guests > 100) return false;
        if (capacityFilter === 'medium' && (guests < 100 || guests > 300)) return false;
        if (capacityFilter === 'large' && (guests < 300 || guests > 800)) return false;
        if (capacityFilter === 'mega' && guests < 800) return false;
      }

      // Food / Dietary Filter
      if (foodFilter === 'veg_only' && l.pricePerPlateNonVeg && !l.pricePerPlateVeg) return false;
      if (foodFilter === 'non_veg' && !l.pricePerPlateNonVeg) return false;

      // Category-Specific Dynamic Sub-Filters
      const ap = typeof l.amenitiesPolicy === 'string'
        ? (() => { try { return JSON.parse(l.amenitiesPolicy); } catch { return {}; } })()
        : (l.amenitiesPolicy || {});

      if (valetOnly && !ap.hasValetParking) return false;
      if (acOnly && !ap.hasAc) return false;
      if (droneOnly && !ap.photoHasDrone) return false;
      if (albumOnly && !ap.photoAlbumPages) return false;
      if (coldPyroOnly && !(Number(ap.specialFxRates?.coldPyroPrice) > 0)) return false;
      if (dryIceOnly && !(Number(ap.specialFxRates?.dryIcePrice) > 0)) return false;
      if (freshFlowersOnly && ap.floralType && !String(ap.floralType).toLowerCase().includes('fresh')) return false;
      if (neonSignOnly && !ap.hasCustomNeonSign) return false;
      if (doorstepOnly && !ap.isDoorstepAvailable) return false;
      if (airbrushOnly && ap.makeupTechnique && !String(ap.makeupTechnique).toLowerCase().includes('airbrush')) return false;
      if (hawanKitOnly && !ap.hawanSamagriIncluded) return false;
      if (selectedCuisines.length > 0) {
        const cuisinesList: string[] = Array.isArray(ap.cuisines) ? ap.cuisines : [];
        const hasCuisine = selectedCuisines.some(sc => cuisinesList.some((c: string) => c.toLowerCase().includes(sc.toLowerCase())));
        if (!hasCuisine) return false;
      }

      // Occasion Sub-Category Service Filter
      if (selectedSubCategory !== 'ALL' && detectedOccasion) {
        const sub = detectedOccasion.subCategories.find(s => s.id === selectedSubCategory);
        if (sub && sub.categoryKey !== 'ALL') {
          const lCat = String(l.category || '').toUpperCase();
          const lTitle = String(l.title || '').toLowerCase();
          const lType = String(l.itemType || '').toUpperCase();
          const key = sub.categoryKey;
          let matchesSub = false;

          if (key === 'VENUE') {
            matchesSub = lCat.includes('VENUE') || lCat.includes('HALL') || lCat.includes('PALACE') || lCat.includes('LAWN') || lCat.includes('RESORT') || lCat.includes('HAVELI') || lTitle.includes('banquet') || lTitle.includes('hall') || ap.parkingCapacityCars !== undefined || ap.valetAvailable !== undefined;
          } else if (key === 'RESTAURANT') {
            matchesSub = lCat.includes('RESTRO') || lCat.includes('RESTAURANT') || lCat.includes('CAFE') || lCat.includes('LOUNGE') || lCat.includes('DINING') || lTitle.includes('restro') || lTitle.includes('restaurant') || lTitle.includes('cafe') || lTitle.includes('lounge') || lTitle.includes('bistro') || lTitle.includes('dining');
          } else if (key === 'CATERING') {
            matchesSub = lCat.includes('CATER') || lTitle.includes('catering') || lTitle.includes('buffet') || lTitle.includes('cake') || lTitle.includes('food') || Boolean(l.pricePerPlateVeg) || ap.cuisines !== undefined || ap.minDiningGuests !== undefined;
          } else if (key === 'PHOTOGRAPHY') {
            matchesSub = lCat.includes('PHOTO') || lCat.includes('CINEMA') || lTitle.includes('photo') || lTitle.includes('shoot') || lTitle.includes('cinema') || ap.teamSizePhoto !== undefined || ap.deliverablesPhoto !== undefined;
          } else if (key === 'DJ_MUSIC') {
            matchesSub = lCat.includes('DJ') || lCat.includes('MUSIC') || lCat.includes('SOUND') || lTitle.includes('dj') || lTitle.includes('dhol') || lTitle.includes('music') || ap.soundSetupTier !== undefined || ap.eventHoursDJ !== undefined;
          } else if (key === 'DECORATION') {
            matchesSub = lCat.includes('DECOR') || lTitle.includes('decor') || lTitle.includes('floral') || lTitle.includes('balloon') || ap.floralType !== undefined || ap.stageDimensions !== undefined;
          } else if (key === 'MAKEUP') {
            matchesSub = lCat.includes('MAKEUP') || lTitle.includes('makeup') || lTitle.includes('bridal') || ap.makeupTechnique !== undefined || ap.isDoorstepAvailable !== undefined;
          } else if (key === 'MEHNDI') {
            matchesSub = lCat.includes('MEHNDI') || lCat.includes('HENNA') || lTitle.includes('mehndi') || lTitle.includes('henna');
          } else if (key === 'PRIEST_PANDIT') {
            matchesSub = lCat.includes('PANDIT') || lCat.includes('PRIEST') || lTitle.includes('pandit') || lTitle.includes('puja') || ap.supportedCeremonies !== undefined || ap.hawanSamagriIncluded !== undefined;
          } else if (key === 'CHOREOGRAPHY') {
            matchesSub = lCat.includes('CHOREO') || lTitle.includes('dance') || lTitle.includes('choreo');
          } else if (key === 'ENTERTAINER') {
            matchesSub = lCat.includes('ENTERTAIN') || lTitle.includes('magic') || lTitle.includes('mascot') || lTitle.includes('tattoo');
          } else if (key === 'PACKAGE') {
            matchesSub = lCat.includes('PACKAGE') || lType.includes('PACKAGE') || lTitle.includes('package') || lTitle.includes('combo') || lTitle.includes('planner');
          }

          if (!matchesSub && sub.matchKeywords.length > 0) {
            const text = `${lCat} ${lTitle}`.toLowerCase();
            matchesSub = sub.matchKeywords.some(kw => text.includes(kw.toLowerCase()));
          }

          if (!matchesSub) return false;
        }
      }

      return matchesQuery && matchesLoc && matchesCat && l.price <= priceRange && l.rating >= ratingFilter;
    })
    .sort((a, b) => {
      if (sortBy === 'Price: Low to High') return a.price - b.price;
      if (sortBy === 'Price: High to Low') return b.price - a.price;
      if (sortBy === 'Rating: High to Low') return b.rating - a.rating;
      return 0; // Relevance
    });

  const filteredEvents = events.filter(e => {
    const matchesQuery = query === '' ||
      e.title?.toLowerCase().includes(query.toLowerCase()) ||
      e.category?.toLowerCase().includes(query.toLowerCase()) ||
      e.location?.toLowerCase().includes(query.toLowerCase()) ||
      e.description?.toLowerCase().includes(query.toLowerCase());

    const matchesLoc = location === '' || e.location?.toLowerCase().includes(location.toLowerCase());

    const matchesCat = category === 'All' ||
      e.category?.toLowerCase() === category.toLowerCase() ||
      (category === 'Navratri Dandiya' && (e.category?.toLowerCase().includes('dandiya') || e.title?.toLowerCase().includes('dandiya'))) ||
      (category === 'Dandiya' && (e.category?.toLowerCase().includes('dandiya') || e.title?.toLowerCase().includes('dandiya')));

    return matchesQuery && matchesLoc && matchesCat;
  });

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-20">

      {/* Search Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm sticky top-[88px] z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex-1 w-full flex items-center bg-slate-100 rounded-full px-4 py-2 border border-transparent focus-within:border-rose-300 focus-within:bg-white transition-all shadow-inner">
            <Search className="w-5 h-5 text-slate-400 mr-2" />
            <input
              type="text"
              placeholder="Search for Weddings, Birthdays, Venues, Catering, Decorators..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full bg-transparent outline-none text-slate-800 text-sm font-medium placeholder:text-slate-500"
            />
          </div>
          <div className="flex-1 w-full flex items-center bg-slate-100 rounded-full px-4 py-2 border border-transparent focus-within:border-rose-300 focus-within:bg-white transition-all shadow-inner">
            <MapPin className="w-5 h-5 text-slate-400 mr-2" />
            <input
              type="text"
              placeholder="City or Location"
              value={location}
              onChange={e => setLocation(e.target.value)}
              className="w-full bg-transparent outline-none text-slate-800 text-sm font-medium placeholder:text-slate-500"
            />
          </div>
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-bold text-sm transition-all ${isFilterOpen ? 'bg-rose-100 text-rose-700 border border-rose-200 shadow-sm' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'}`}
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters {category !== 'All' || capacityFilter !== 'all' || foodFilter !== 'all' ? '(Active)' : ''}
          </button>
        </div>
      </div>

      {/* Quick Category & Celebration Chips Carousel */}
      <div className="bg-white border-b border-slate-200/80 shadow-xs sticky top-[152px] md:top-[160px] z-30 overflow-x-auto py-2.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center gap-2">
          {CATEGORY_CHIPS.map(chip => {
            const isSelected = category === chip.id;
            return (
              <button
                key={chip.id}
                onClick={() => setCategory(chip.id)}
                className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${isSelected
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 ring-2 ring-rose-600 ring-offset-1 scale-105'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200/70'
                  }`}
              >
                <span>{chip.icon}</span>
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Occasion Sub-Category Ribbon */}
      {detectedOccasion && (
        <div className="bg-linear-to-r from-rose-50/90 via-white to-amber-50/70 border-b border-rose-200/60 shadow-xs py-3 px-4 transition-all">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">{detectedOccasion.icon}</span>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">{detectedOccasion.title} Sub-Categories</h3>
                  <span className="bg-rose-100 text-rose-700 text-[10px] font-black px-2 py-0.5 rounded-full">{detectedOccasion.badgeTag}</span>
                </div>
                <p className="text-xs text-slate-500 font-medium">{detectedOccasion.bannerSubtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 custom-scrollbar">
              {detectedOccasion.subCategories.map((sub) => {
                const isActive = selectedSubCategory === sub.id || (selectedSubCategory === 'ALL' && sub.categoryKey === 'ALL');
                return (
                  <button
                    key={sub.id}
                    onClick={() => setSelectedSubCategory(sub.id)}
                    className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
                      isActive
                        ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 scale-105 ring-2 ring-rose-500 ring-offset-1'
                        : 'bg-white text-slate-700 hover:bg-rose-50 hover:text-rose-700 border border-slate-200 shadow-xs'
                    }`}
                  >
                    <span>{sub.icon}</span>
                    <span>{sub.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 mt-8 flex flex-col lg:flex-row gap-8">

        {/* Left Sidebar - Advanced Filters */}
        <AnimatePresence>
          {isFilterOpen && (
            <motion.div
              initial={{ opacity: 0, x: -50, width: 0 }}
              animate={{ opacity: 1, x: 0, width: 320 }}
              exit={{ opacity: 0, x: -50, width: 0 }}
              className="hidden lg:block shrink-0 h-[calc(100vh-200px)] sticky top-[180px] overflow-y-auto custom-scrollbar pr-4"
            >
              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xl shadow-rose-900/5">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-slate-900">Filters</h3>
                  <button onClick={() => { setCategory('All'); setPriceRange(500000); setRatingFilter(0); setCapacityFilter('all'); setFoodFilter('all'); }} className="text-sm font-bold text-rose-600 hover:text-rose-700">Clear All</button>
                </div>

                {/* Categories */}
                <div className="mb-8">
                  <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2"><Filter className="w-4 h-4 text-rose-500" /> Category</h4>
                  <div className="flex flex-col gap-2">
                    {CATEGORIES.map(cat => (
                      <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${category === cat ? 'bg-rose-600 border-rose-600' : 'border-slate-300 group-hover:border-rose-400'}`}>
                          {category === cat && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <input type="radio" name="category" className="hidden" checked={category === cat} onChange={() => setCategory(cat)} />
                        <span className={`text-sm font-medium ${category === cat ? 'text-slate-900' : 'text-slate-600 group-hover:text-slate-900'}`}>{cat}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div className="mb-8">
                  <h4 className="font-bold text-slate-900 mb-4">Max Price (₹)</h4>
                  <input
                    type="range"
                    min="500"
                    max="500000"
                    step="500"
                    value={priceRange}
                    onChange={e => setPriceRange(Number(e.target.value))}
                    className="w-full accent-rose-600"
                  />
                  <div className="flex justify-between text-xs font-bold text-slate-500 mt-2">
                    <span>₹500</span>
                    <span className="text-rose-600 text-sm">Up to ₹{priceRange.toLocaleString()}</span>
                  </div>
                </div>

                {/* Rating Filter */}
                <div>
                  <h4 className="font-bold text-slate-900 mb-4">Minimum Rating</h4>
                  <div className="flex flex-col gap-3">
                    {[4.5, 4.0, 3.5].map(rating => (
                      <label key={rating} className="flex items-center gap-3 cursor-pointer group">
                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${ratingFilter === rating ? 'bg-amber-500 border-amber-500' : 'border-slate-300 group-hover:border-amber-400'}`}>
                          {ratingFilter === rating && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <input type="radio" name="rating" className="hidden" checked={ratingFilter === rating} onChange={() => setRatingFilter(rating)} />
                        <div className="flex items-center gap-1">
                          {Array.from({ length: Math.floor(rating) }).map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
                          ))}
                          <span className="text-sm font-medium text-slate-700 ml-2">& Up</span>
                        </div>
                      </label>
                    ))}
                    <label className="flex items-center gap-3 cursor-pointer group mt-2">
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${ratingFilter === 0 ? 'bg-slate-800 border-slate-800' : 'border-slate-300 group-hover:border-slate-400'}`}>
                        {ratingFilter === 0 && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <input type="radio" name="rating" className="hidden" checked={ratingFilter === 0} onChange={() => setRatingFilter(0)} />
                      <span className="text-sm font-medium text-slate-600">Any Rating</span>
                    </label>
                  </div>
                </div>

                {/* Guest Capacity */}
                <div className="mt-8">
                  <h4 className="font-bold text-slate-900 mb-4">Guest Capacity</h4>
                  <div className="flex flex-col gap-2">
                    {[
                      { id: 'all', label: 'Any Size' },
                      { id: 'small', label: '< 100 Guests' },
                      { id: 'medium', label: '100 - 300 Guests' },
                      { id: 'large', label: '300 - 800 Guests' },
                      { id: 'mega', label: '800+ Mega Capacity' }
                    ].map(cap => (
                      <label key={cap.id} className="flex items-center gap-3 cursor-pointer group">
                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${capacityFilter === cap.id ? 'bg-rose-600 border-rose-600' : 'border-slate-300 group-hover:border-rose-400'}`}>
                          {capacityFilter === cap.id && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <input type="radio" name="capacity" className="hidden" checked={capacityFilter === cap.id} onChange={() => setCapacityFilter(cap.id)} />
                        <span className={`text-sm font-medium ${capacityFilter === cap.id ? 'text-slate-900' : 'text-slate-600 group-hover:text-slate-900'}`}>{cap.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Dietary / Food Preference */}
                <div className="mt-8">
                  <h4 className="font-bold text-slate-900 mb-4">Dietary & Food</h4>
                  <div className="flex flex-col gap-2">
                    {[
                      { id: 'all', label: 'All Menus & Catering' },
                      { id: 'veg_only', label: '🥦 Pure Veg Kitchen' },
                      { id: 'non_veg', label: '🍗 Non-Veg Available' }
                    ].map(food => (
                      <label key={food.id} className="flex items-center gap-3 cursor-pointer group">
                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${foodFilter === food.id ? 'bg-rose-600 border-rose-600' : 'border-slate-300 group-hover:border-rose-400'}`}>
                          {foodFilter === food.id && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <input type="radio" name="food" className="hidden" checked={foodFilter === food.id} onChange={() => setFoodFilter(food.id)} />
                        <span className={`text-sm font-medium ${foodFilter === food.id ? 'text-slate-900' : 'text-slate-600 group-hover:text-slate-900'}`}>{food.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Category-Specific Dynamic Sub-Filters */}
                <div className="mt-8 border-t border-slate-200 pt-6">
                  <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Filter className="w-4 h-4 text-rose-500" /> Special Amenities & Deliverables
                  </h4>
                  <div className="flex flex-col gap-2.5">
                    {/* Venue & Banquet Hall Filters */}
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${valetOnly ? 'bg-rose-600 border-rose-600' : 'border-slate-300 group-hover:border-rose-400'}`}>
                        {valetOnly && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <input type="checkbox" className="hidden" checked={valetOnly} onChange={() => setValetOnly(!valetOnly)} />
                      <span className={`text-sm font-medium ${valetOnly ? 'text-slate-900 font-bold' : 'text-slate-600 group-hover:text-slate-900'}`}>🅿️ Valet Parking Available</span>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${acOnly ? 'bg-rose-600 border-rose-600' : 'border-slate-300 group-hover:border-rose-400'}`}>
                        {acOnly && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <input type="checkbox" className="hidden" checked={acOnly} onChange={() => setAcOnly(!acOnly)} />
                      <span className={`text-sm font-medium ${acOnly ? 'text-slate-900 font-bold' : 'text-slate-600 group-hover:text-slate-900'}`}>❄️ Central AC Hall</span>
                    </label>

                    {/* Photography Filters */}
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${droneOnly ? 'bg-sky-600 border-sky-600' : 'border-slate-300 group-hover:border-sky-400'}`}>
                        {droneOnly && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <input type="checkbox" className="hidden" checked={droneOnly} onChange={() => setDroneOnly(!droneOnly)} />
                      <span className={`text-sm font-medium ${droneOnly ? 'text-slate-900 font-bold' : 'text-slate-600 group-hover:text-slate-900'}`}>🚁 Drone 4K Cinematography</span>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${albumOnly ? 'bg-sky-600 border-sky-600' : 'border-slate-300 group-hover:border-sky-400'}`}>
                        {albumOnly && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <input type="checkbox" className="hidden" checked={albumOnly} onChange={() => setAlbumOnly(!albumOnly)} />
                      <span className={`text-sm font-medium ${albumOnly ? 'text-slate-900 font-bold' : 'text-slate-600 group-hover:text-slate-900'}`}>📖 Photo Album Included</span>
                    </label>

                    {/* DJ & Sound Filters */}
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${coldPyroOnly ? 'bg-pink-600 border-pink-600' : 'border-slate-300 group-hover:border-pink-400'}`}>
                        {coldPyroOnly && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <input type="checkbox" className="hidden" checked={coldPyroOnly} onChange={() => setColdPyroOnly(!coldPyroOnly)} />
                      <span className={`text-sm font-medium ${coldPyroOnly ? 'text-slate-900 font-bold' : 'text-slate-600 group-hover:text-slate-900'}`}>🎆 Cold Pyro Sparklers Entry</span>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${dryIceOnly ? 'bg-pink-600 border-pink-600' : 'border-slate-300 group-hover:border-pink-400'}`}>
                        {dryIceOnly && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <input type="checkbox" className="hidden" checked={dryIceOnly} onChange={() => setDryIceOnly(!dryIceOnly)} />
                      <span className={`text-sm font-medium ${dryIceOnly ? 'text-slate-900 font-bold' : 'text-slate-600 group-hover:text-slate-900'}`}>☁️ Dry Ice Cloud Smoke</span>
                    </label>

                    {/* Decoration Filters */}
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${freshFlowersOnly ? 'bg-purple-600 border-purple-600' : 'border-slate-300 group-hover:border-purple-400'}`}>
                        {freshFlowersOnly && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <input type="checkbox" className="hidden" checked={freshFlowersOnly} onChange={() => setFreshFlowersOnly(!freshFlowersOnly)} />
                      <span className={`text-sm font-medium ${freshFlowersOnly ? 'text-slate-900 font-bold' : 'text-slate-600 group-hover:text-slate-900'}`}>🌸 Fresh Exotic Flowers</span>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${neonSignOnly ? 'bg-purple-600 border-purple-600' : 'border-slate-300 group-hover:border-purple-400'}`}>
                        {neonSignOnly && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <input type="checkbox" className="hidden" checked={neonSignOnly} onChange={() => setNeonSignOnly(!neonSignOnly)} />
                      <span className={`text-sm font-medium ${neonSignOnly ? 'text-slate-900 font-bold' : 'text-slate-600 group-hover:text-slate-900'}`}>✨ Custom Neon Name Board</span>
                    </label>

                    {/* Makeup Filters */}
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${airbrushOnly ? 'bg-rose-600 border-rose-600' : 'border-slate-300 group-hover:border-rose-400'}`}>
                        {airbrushOnly && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <input type="checkbox" className="hidden" checked={airbrushOnly} onChange={() => setAirbrushOnly(!airbrushOnly)} />
                      <span className={`text-sm font-medium ${airbrushOnly ? 'text-slate-900 font-bold' : 'text-slate-600 group-hover:text-slate-900'}`}>💄 Airbrush Makeup Technique</span>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${doorstepOnly ? 'bg-rose-600 border-rose-600' : 'border-slate-300 group-hover:border-rose-400'}`}>
                        {doorstepOnly && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <input type="checkbox" className="hidden" checked={doorstepOnly} onChange={() => setDoorstepOnly(!doorstepOnly)} />
                      <span className={`text-sm font-medium ${doorstepOnly ? 'text-slate-900 font-bold' : 'text-slate-600 group-hover:text-slate-900'}`}>🚗 Doorstep / Venue Visit</span>
                    </label>

                    {/* Pandit Filters */}
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${hawanKitOnly ? 'bg-orange-600 border-orange-600' : 'border-slate-300 group-hover:border-orange-400'}`}>
                        {hawanKitOnly && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <input type="checkbox" className="hidden" checked={hawanKitOnly} onChange={() => setHawanKitOnly(!hawanKitOnly)} />
                      <span className={`text-sm font-medium ${hawanKitOnly ? 'text-slate-900 font-bold' : 'text-slate-600 group-hover:text-slate-900'}`}>🪔 Hawan Samagri Kit Included</span>
                    </label>
                  </div>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Right Side - Results Grid */}
        <div className="flex-1">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-black text-slate-900">
              {filteredListings.length + filteredEvents.length} Results Found
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-slate-500">Sort by:</span>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className="bg-white border border-gray-200 text-slate-900 text-sm font-bold rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-rose-500/20 cursor-pointer"
              >
                <option>Relevance</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
                <option>Rating: High to Low</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className={`grid grid-cols-1 md:grid-cols-2 ${isFilterOpen ? 'xl:grid-cols-3' : 'xl:grid-cols-4'} gap-6`}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sk) => (
                <div key={sk} className="bg-white rounded-[2rem] overflow-hidden border border-slate-200/80 p-4 space-y-4 animate-pulse shadow-xs">
                  <div className="h-48 bg-slate-200 rounded-2xl w-full" />
                  <div className="space-y-2">
                    <div className="h-4 bg-slate-200 rounded-md w-3/4" />
                    <div className="h-3 bg-slate-100 rounded-md w-1/2" />
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                    <div className="h-6 bg-slate-200 rounded-md w-24" />
                    <div className="h-8 bg-rose-200 rounded-full w-24" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Events Section */}
              {filteredEvents.length > 0 && (
                <div className="mb-10">
                  <h3 className="text-lg font-bold text-slate-700 mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-rose-500" /> Upcoming Events & Shows
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredEvents.map(evt => (
                      <Link key={evt.id} href={`/dandiya/${evt.id}`}>
                        <div className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gray-100 cursor-pointer">
                          <div className="h-48 overflow-hidden relative">
                            <img src={resolvePhotoUri(evt.imageUrl)} alt={evt.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            <div className="absolute top-4 left-4 bg-rose-600 text-white px-3 py-1 rounded-full text-xs font-bold">{evt.category}</div>
                            {evt.totalTickets - evt.ticketsSold <= 50 && evt.totalTickets - evt.ticketsSold > 0 && (
                              <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse">
                                Only {evt.totalTickets - evt.ticketsSold} left!
                              </div>
                            )}
                          </div>
                          <div className="p-5">
                            <h4 className="font-bold text-lg text-slate-900 mb-2 group-hover:text-rose-600 transition-colors">{evt.title}</h4>
                            <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                              <MapPin className="w-3.5 h-3.5" /> {evt.location}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-slate-500 mb-3">
                              <Calendar className="w-3.5 h-3.5" /> {new Date(evt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </div>
                            <div className="flex flex-wrap gap-1.5 mb-3">
                              <span className="bg-rose-50 text-rose-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-rose-100">Single</span>
                              <span className="bg-rose-50 text-rose-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-rose-100">Couple</span>
                              <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-full">+4 Tiers</span>
                            </div>
                            <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                              <div>
                                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Starts From</span>
                                <span className="font-black text-xl text-slate-900">₹{evt.ticketTiers?.single || evt.price}</span>
                              </div>
                              <span className="bg-rose-600 group-hover:bg-rose-700 text-white px-4 py-2 rounded-full text-sm font-bold shadow-md shadow-rose-600/20 transition-all">Book Now</span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Listings Section */}
              {filteredListings.length > 0 ? (
                <div className={`grid grid-cols-1 md:grid-cols-2 ${isFilterOpen ? 'xl:grid-cols-3' : 'xl:grid-cols-4'} gap-6 transition-all`}>
                  {filteredListings.map(listing => (
                    <Link
                      key={listing.id}
                      href={`/listings/${listing.slug || listing.id}`}
                      className="bg-white rounded-[2rem] overflow-hidden shadow-sm hover:shadow-[0_20px_40px_rgba(225,29,72,0.12)] transition-all duration-300 border border-gray-100 hover:border-rose-200 group flex flex-col cursor-pointer"
                    >
                      <div className="h-56 overflow-hidden relative">
                        <img src={resolvePhotoUri(listing.image)} alt={listing.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                        <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-black tracking-wide text-slate-900 shadow-lg">
                          {listing.category}
                        </div>
                      </div>
                      <div className="p-6 flex flex-col flex-1">
                        <div className="flex items-center gap-1 text-xs font-black text-rose-600 mb-3 uppercase tracking-widest">
                          <MapPin className="w-3 h-3" /> {listing.city}
                        </div>
                        <h3 className="font-extrabold text-xl text-slate-900 mb-2 line-clamp-2 leading-tight group-hover:text-rose-600 transition-colors">{listing.title}</h3>

                        {/* Category feature badges */}
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {listing.category?.toUpperCase().includes('VENUE') && (
                            <>
                              {listing.amenitiesPolicy?.hasValetParking && (
                                <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-md">🅿️ Valet Parking</span>
                              )}
                              {listing.amenitiesPolicy?.hasAc && (
                                <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-md">❄️ AC Hall</span>
                              )}
                              {listing.maxGuests && (
                                <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-md">👥 Max {listing.maxGuests}</span>
                              )}
                            </>
                          )}
                          {listing.category?.toUpperCase().includes('PHOTO') && (
                            <>
                              {listing.amenitiesPolicy?.photoHasDrone && (
                                <span className="bg-sky-50 text-sky-700 text-[10px] font-bold px-2 py-0.5 rounded-md">🚁 4K Drone</span>
                              )}
                              {listing.amenitiesPolicy?.photoHas4kTeaser && (
                                <span className="bg-purple-50 text-purple-700 text-[10px] font-bold px-2 py-0.5 rounded-md">🎬 4K Teaser</span>
                              )}
                              {listing.amenitiesPolicy?.photoAlbumPages && (
                                <span className="bg-amber-50 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-md">📖 Album</span>
                              )}
                            </>
                          )}
                          {listing.category?.toUpperCase().includes('DJ') && (
                            <>
                              {Number(listing.amenitiesPolicy?.specialFxRates?.coldPyroPrice) > 0 && (
                                <span className="bg-pink-50 text-pink-700 text-[10px] font-bold px-2 py-0.5 rounded-md">🎆 Cold Pyro</span>
                              )}
                              {Number(listing.amenitiesPolicy?.specialFxRates?.dryIcePrice) > 0 && (
                                <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-md">☁️ Dry Ice</span>
                              )}
                              {listing.amenitiesPolicy?.djIncludedHours && (
                                <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-md">🎶 {listing.amenitiesPolicy.djIncludedHours}</span>
                              )}
                            </>
                          )}
                          {listing.category?.toUpperCase().includes('CATER') && (
                            <>
                              {listing.pricePerPlateVeg && (
                                <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-md">🥦 Veg ₹{listing.pricePerPlateVeg}</span>
                              )}
                              {listing.pricePerPlateNonVeg && (
                                <span className="bg-rose-50 text-rose-700 text-[10px] font-bold px-2 py-0.5 rounded-md">🍗 Non-Veg ₹{listing.pricePerPlateNonVeg}</span>
                              )}
                            </>
                          )}
                          {listing.category?.toUpperCase().includes('MAKEUP') && (
                            <>
                              {listing.amenitiesPolicy?.isDoorstepAvailable && (
                                <span className="bg-rose-50 text-rose-700 text-[10px] font-bold px-2 py-0.5 rounded-md">🚗 Doorstep Visit</span>
                              )}
                              {listing.amenitiesPolicy?.makeupTechnique && (
                                <span className="bg-pink-50 text-pink-700 text-[10px] font-bold px-2 py-0.5 rounded-md">💄 {listing.amenitiesPolicy.makeupTechnique}</span>
                              )}
                            </>
                          )}
                          {listing.category?.toUpperCase().includes('PANDIT') && (
                            <>
                              {listing.amenitiesPolicy?.hawanSamagriIncluded && (
                                <span className="bg-orange-50 text-orange-700 text-[10px] font-bold px-2 py-0.5 rounded-md">🪔 Hawan Kit Included</span>
                              )}
                            </>
                          )}
                        </div>

                        <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
                          <div>
                            <p className="text-xs font-semibold text-slate-400 mb-1">Starting from</p>
                            <span className="font-black text-xl text-slate-900">₹{listing.price.toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-100">
                              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                              <span className="font-bold text-xs text-amber-700">{listing.rating}</span>
                            </div>
                            <span className="bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm">
                              View
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : filteredEvents.length === 0 ? (
                <div className="bg-white rounded-[2rem] border border-dashed border-gray-300 p-16 flex flex-col items-center justify-center text-center mt-10">
                  <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mb-6">
                    <Search className="w-10 h-10 text-rose-300" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 mb-2">No results found</h3>
                  <p className="text-slate-500 font-medium max-w-md mx-auto mb-8">
                    We couldn't find any listings matching your specific filters. Try adjusting the category, location, or price range.
                  </p>
                  <button
                    onClick={() => { setQuery(''); setLocation(''); setCategory('All'); setPriceRange(500000); setRatingFilter(0); }}
                    className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-3 rounded-full font-bold transition-all shadow-lg hover:shadow-xl"
                  >
                    Clear all filters
                  </button>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ExplorePage(props: ExplorePageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 font-bold">Loading celebration options...</div>}>
      <ExplorePageInner {...props} />
    </Suspense>
  );
}
