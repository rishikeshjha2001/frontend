'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, MapPin, Calendar, Star, Filter, SlidersHorizontal, ChevronDown, Check, X, Sparkles, Shield, ShieldCheck, Bot, Sparkle } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { apiClient } from '@/lib/api-client';
import SarahAiChatModal from '@/components/SarahAiChatModal';
import {
  detectOccasion,
  OCCASION_HIERARCHIES,
  OccasionHierarchy,
  OccasionSubCategory,
  PRIMARY_CELEBRATION_TABS,
  DEFAULT_ALL_SUBCATEGORIES,
  PrimaryCelebrationTab,
  getSubCategoryImage,
} from '@/constants/celebrationHierarchy';
import { resolvePhotoUri } from '@/utils/photo';
import { WebLeftMultiTabFilters } from '@/components/WebLeftMultiTabFilters';

const resolveWebCelebrationTab = (val?: string): string => {
  if (!val) return 'ALL';
  const clean = val.trim().toLowerCase();
  if (clean === 'all' || clean === 'all celebrations') return 'ALL';
  const directMatch = PRIMARY_CELEBRATION_TABS.find(
    (t) => t.id.toLowerCase() === clean || t.label.toLowerCase() === clean
  );
  if (directMatch) return directMatch.id;
  const detected = detectOccasion('', clean);
  if (detected) return detected.id;
  if (clean.includes('wedding') || clean.includes('mandap') || clean.includes('shaadi')) return 'WEDDING';
  if (clean.includes('birthday') || clean.includes('bday')) return 'BIRTHDAY';
  if (clean.includes('corporate') || clean.includes('office')) return 'CORPORATE';
  if (clean.includes('haldi') || clean.includes('sangeet')) return 'HALDI_SANGEET';
  if (clean.includes('anniversary')) return 'ANNIVERSARY';
  if (clean.includes('restro') || clean.includes('restaurant') || clean.includes('cafe') || clean.includes('dining')) return 'RESTAURANT';
  if (clean.includes('cater')) return 'CATERING';
  if (clean.includes('venue') || clean.includes('banquet') || clean.includes('hall')) return 'VENUE';
  if (clean.includes('bachelor')) return 'BACHELOR_PARTY';
  if (clean.includes('kitty')) return 'KITTY_PARTY';
  if (clean.includes('pool')) return 'POOL_PARTY';
  if (clean.includes('puja') || clean.includes('katha') || clean.includes('festive') || clean.includes('pandit')) return 'FESTIVE_PUJA';
  if (clean.includes('baby')) return 'BABY_SHOWER';
  if (clean.includes('reunion') || clean.includes('farewell')) return 'REUNION';
  return 'ALL';
};

const resolveServiceSearchFallback = (rawCat?: string): string => {
  if (!rawCat) return '';
  const c = rawCat.trim().toLowerCase();
  if (c.includes('photo') || c.includes('cinema') || c.includes('drone') || c.includes('shoot')) return 'Photography';
  if (c.includes('decor') || c.includes('floral') || c.includes('mandap') || c.includes('stage')) return 'Decoration';
  if (c.includes('dj') || c.includes('sound') || c.includes('music') || c.includes('dhol')) return 'DJ';
  if (c.includes('makeup') || c.includes('bridal') || c.includes('makeover') || c.includes('beauty')) return 'Makeup';
  if (c.includes('mehndi') || c.includes('henna') || c.includes('mehendi')) return 'Mehndi';
  if (c.includes('pandit') || c.includes('priest') || c.includes('puja') || c.includes('vedic') || c.includes('katha') || c.includes('hawan')) return 'Pandit';
  if (c.includes('choreo') || c.includes('dance')) return 'Choreography';
  if (c.includes('entertain') || c.includes('magician') || c.includes('anchor')) return 'Entertainer';
  return '';
};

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
  const [category, setCategory] = useState(() => {
    return resolveWebCelebrationTab(urlOccasion || urlCategory || initialCategory);
  });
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
  const [minPrice, setMinPrice] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const [listings, setListings] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFilterOpen, setIsFilterOpen] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState('Relevance');
  const [isSarahModalOpen, setIsSarahModalOpen] = useState(false);
  const [nlpEntities, setNlpEntities] = useState<any | null>(null);
  const [isNlpSearching, setIsNlpSearching] = useState(false);

  const executeNlpSearch = async (textToSearch: string) => {
    const raw = textToSearch.trim();
    if (!raw || raw.split(/\s+/).length < 2) return;
    setIsNlpSearching(true);
    try {
      const res: any = await apiClient.post('/ai/nlp-search', { query: raw });
      if (res && res.success && res.entities) {
        setNlpEntities(res.entities);
        if (res.entities.city && !location) {
          setLocation(res.entities.city);
        }
        if (res.entities.maxBudget && res.entities.maxBudget > 0) {
          setPriceRange(Math.min(res.entities.maxBudget, 500000));
        }
        if (res.entities.foodPreference === 'VEG') {
          setFoodFilter('veg');
        } else if (res.entities.foodPreference === 'NON_VEG') {
          setFoodFilter('non-veg');
        }
        if (res.entities.category) {
          const matchedTab = resolveWebCelebrationTab(res.entities.category);
          if (matchedTab !== 'ALL') {
            setCategory(matchedTab);
          }
        }
      }
    } catch (err) {
      console.warn('[Explore] NLP search error:', err);
    } finally {
      setIsNlpSearching(false);
    }
  };

  const resetAllFilters = () => {
    setQuery('');
    setLocation('');
    setCategory('ALL');
    setSelectedSubCategory('ALL');
    setPriceRange(500000);
    setMinPrice(0);
    setRatingFilter(0);
    setCapacityFilter('all');
    setFoodFilter('all');
    setSelectedAmenities([]);
    setValetOnly(false);
    setAcOnly(false);
    setDroneOnly(false);
    setAlbumOnly(false);
    setColdPyroOnly(false);
    setDryIceOnly(false);
    setFreshFlowersOnly(false);
    setNeonSignOnly(false);
    setDoorstepOnly(false);
    setAirbrushOnly(false);
    setHawanKitOnly(false);
    setSelectedCuisines([]);
    setSelectedTags([]);
    setVerifiedOnly(false);
    setSortBy('Relevance');
  };

  const activeFilterCount = [
    category !== 'ALL' && category !== 'All',
    selectedSubCategory !== 'ALL',
    Boolean(location.trim()),
    minPrice > 0 || priceRange < 500000,
    ratingFilter > 0,
    capacityFilter !== 'all',
    foodFilter !== 'all',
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
    verifiedOnly,
    selectedTags.length > 0,
    sortBy !== 'Relevance',
  ].filter(Boolean).length;

  const activeOccasionHierarchy = useMemo(() => {
    if (category !== 'ALL' && category !== 'All') {
      const direct = OCCASION_HIERARCHIES[category];
      if (direct) return direct;
      return detectOccasion('', category) || null;
    }
    if (query.trim()) {
      return detectOccasion(query, '') || null;
    }
    return null;
  }, [category, query]);

  const currentSubCategories: OccasionSubCategory[] = useMemo(() => {
    if (activeOccasionHierarchy) {
      return activeOccasionHierarchy.subCategories;
    }
    return DEFAULT_ALL_SUBCATEGORIES;
  }, [activeOccasionHierarchy]);

  useEffect(() => {
    setSelectedSubCategory(urlSubCategory || 'ALL');
  }, [category, urlSubCategory]);

  useEffect(() => {
    if (urlQuery) setQuery(urlQuery);
    else if (initialQuery) setQuery(initialQuery);

    if (urlLocation) setLocation(urlLocation);
    else if (initialLocation) setLocation(initialLocation);

    const incoming = urlOccasion || urlCategory || initialCategory;
    if (incoming) {
      const resolvedTab = resolveWebCelebrationTab(incoming);
      setCategory(resolvedTab);
      if (resolvedTab === 'ALL' && !urlQuery && !initialQuery) {
        const c = incoming.trim().toLowerCase();
        if (c.includes('photo') || c.includes('cinema') || c.includes('drone') || c.includes('shoot')) {
          setSelectedSubCategory('all-photo');
        } else if (c.includes('decor') || c.includes('floral') || c.includes('mandap') || c.includes('stage')) {
          setSelectedSubCategory('all-decor');
        } else if (c.includes('dj') || c.includes('sound') || c.includes('music') || c.includes('dhol')) {
          setSelectedSubCategory('all-dj');
        } else if (c.includes('makeup') || c.includes('bridal') || c.includes('makeover') || c.includes('beauty')) {
          setSelectedSubCategory('all-makeup');
        } else if (c.includes('mehndi') || c.includes('henna')) {
          setSelectedSubCategory('all-mehndi');
        } else if (c.includes('pandit') || c.includes('priest') || c.includes('puja') || c.includes('vedic') || c.includes('katha')) {
          setSelectedSubCategory('all-pandit');
        } else if (c.includes('package') || c.includes('combo')) {
          setSelectedSubCategory('all-packages');
        } else {
          const svcFallback = resolveServiceSearchFallback(incoming);
          if (svcFallback) setQuery(svcFallback);
        }
      }
    }
  }, [urlQuery, urlLocation, urlCategory, urlOccasion, initialQuery, initialLocation, initialCategory]);

  const [fetchError, setFetchError] = useState<string | null>(null);

  const loadExploreCatalog = async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const [listingsRes, eventsRes, sectionsRes]: [any, any, any] = await Promise.all([
        apiClient.get('/listings'),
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
    } catch (err: any) {
      setFetchError(err?.message || 'Unable to load venues and services right now. Please check your connection and retry.');
      setListings([]);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = "Explore | happylokam";
    loadExploreCatalog();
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

      // 1. Primary Celebration Filter
      if (category !== 'ALL' && category !== 'All') {
        const hierarchy = OCCASION_HIERARCHIES[category];
        const tabIdLower = category.toLowerCase();
        const tabAliases = (hierarchy?.aliases || []).map((a) => a.toLowerCase());

        let matchesCat = false;
        if (
          celebStr.includes(tabIdLower) ||
          tabAliases.some((alias) => celebStr.includes(alias)) ||
          lCat.includes(tabIdLower) ||
          tabAliases.some((alias) => lCat.includes(alias)) ||
          lTitle.includes(tabIdLower) ||
          tabAliases.some((alias) => lTitle.includes(alias))
        ) {
          matchesCat = true;
        }

        if (category === 'RESTAURANT') {
          matchesCat =
            matchesCat ||
            lCat.includes('restro') ||
            lCat.includes('restaurant') ||
            lCat.includes('cafe') ||
            lCat.includes('dining') ||
            lTitle.includes('restro') ||
            lTitle.includes('restaurant') ||
            lTitle.includes('cafe') ||
            lTitle.includes('dining') ||
            lTitle.includes('hotel');
        } else if (category === 'CATERING') {
          matchesCat =
            matchesCat ||
            lCat.includes('cater') ||
            lTitle.includes('catering') ||
            lTitle.includes('buffet') ||
            Boolean(l.pricePerPlateVeg) ||
            celebStr.includes('cater') ||
            lTitle.includes('food');
        } else if (category === 'VENUE') {
          matchesCat =
            matchesCat ||
            lCat.includes('venue') ||
            lCat.includes('hall') ||
            lTitle.includes('banquet') ||
            lTitle.includes('hall') ||
            lTitle.includes('palace') ||
            lTitle.includes('lawn') ||
            lTitle.includes('resort');
        }

        if (!matchesCat) return false;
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
      if (foodFilter === 'veg_nonveg' && !(l.pricePerPlateVeg && l.pricePerPlateNonVeg)) return false;

      // Category-Specific Dynamic Sub-Filters
      const ap = typeof l.amenitiesPolicy === 'string'
        ? (() => { try { return JSON.parse(l.amenitiesPolicy); } catch { return {}; } })()
        : (l.amenitiesPolicy || {});

      if (valetOnly && !ap.hasValetParking && !ap.valetAvailable) return false;
      if (acOnly && !ap.hasAc && !ap.centralAc) return false;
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
      if (selectedSubCategory !== 'ALL') {
        const sub = currentSubCategories.find(s => s.id === selectedSubCategory);
        if (sub && sub.categoryKey !== 'ALL') {
          const lCat = String(l.category || '').toUpperCase();
          const lTitle = String(l.title || '').toLowerCase();
          const lType = String(l.itemType || l.type || '').toUpperCase();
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

      if (verifiedOnly && l.partner && l.partner.isVerified === false) return false;

      if (selectedTags.length > 0) {
        const tagHay = [
          l.subCategory,
          l.title,
          l.name,
          l.description,
          l.category,
          ...(Array.isArray(l.tags) ? l.tags : []),
          ...(Array.isArray(l.features) ? l.features : []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!selectedTags.every((t) => tagHay.includes(t.toLowerCase()))) return false;
      }

      const itemPrice = Number(l.price || 0);
      return matchesQuery && matchesLoc && itemPrice >= minPrice && itemPrice <= priceRange && (l.rating || 0) >= ratingFilter;
    })
    .sort((a, b) => {
      if (sortBy === 'Price: Low to High') return Number(a.price || 0) - Number(b.price || 0);
      if (sortBy === 'Price: High to Low') return Number(b.price || 0) - Number(a.price || 0);
      if (sortBy === 'Rating: High to Low' || sortBy === 'Highest Rated') return Number(b.rating || 0) - Number(a.rating || 0);
      return 0; // Relevance
    });

  const filteredEvents = events.filter(e => {
    const matchesQuery = query === '' ||
      e.title?.toLowerCase().includes(query.toLowerCase()) ||
      e.category?.toLowerCase().includes(query.toLowerCase()) ||
      e.location?.toLowerCase().includes(query.toLowerCase()) ||
      e.description?.toLowerCase().includes(query.toLowerCase());

    const matchesLoc = location === '' || e.location?.toLowerCase().includes(location.toLowerCase());

    const matchesCat = category === 'ALL' || category === 'All' ||
      e.category?.toLowerCase() === category.toLowerCase() ||
      (category === 'Navratri Dandiya' && (e.category?.toLowerCase().includes('dandiya') || e.title?.toLowerCase().includes('dandiya'))) ||
      (category === 'Dandiya' && (e.category?.toLowerCase().includes('dandiya') || e.title?.toLowerCase().includes('dandiya')));

    return matchesQuery && matchesLoc && matchesCat;
  });

  return (
    <div className="min-h-screen bg-slate-50 pt-0 pb-20 overflow-x-clip">

      {/* Search Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm sticky top-16 md:top-20 z-40">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3.5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 md:gap-4">
          <div className="flex-1 w-full flex items-center bg-slate-100 rounded-full px-3.5 sm:px-4 py-2 border border-transparent focus-within:border-rose-300 focus-within:bg-white transition-all shadow-inner">
            <Search className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 mr-2 shrink-0" />
            <input
              type="text"
              placeholder="Search or ask in natural language (e.g. 300-guest AC banquet under 2.5L)..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  executeNlpSearch(query);
                }
              }}
              className="w-full bg-transparent outline-none text-slate-800 text-xs sm:text-sm font-medium placeholder:text-slate-500"
            />
            {query.trim().length > 3 && (
              <button
                onClick={() => executeNlpSearch(query)}
                disabled={isNlpSearching}
                className="ml-2 px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-full text-[11px] font-bold shrink-0 transition-all shadow-xs"
              >
                {isNlpSearching ? 'Analyzing...' : 'AI Search'}
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 md:flex-1">
            <div className="flex-1 flex items-center bg-slate-100 rounded-full px-3.5 sm:px-4 py-2 border border-transparent focus-within:border-rose-300 focus-within:bg-white transition-all shadow-inner min-w-0">
              <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="City or Location"
                value={location}
                onChange={e => setLocation(e.target.value)}
                className="w-full bg-transparent outline-none text-slate-800 text-xs sm:text-sm font-medium placeholder:text-slate-500"
              />
            </div>

            {/* Sarah AI Trigger Pill */}
            <button
              onClick={() => setIsSarahModalOpen(true)}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-full font-bold text-xs sm:text-sm bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white transition-all shadow-sm shrink-0"
              title="Chat with Sarah AI Concierge"
            >
              <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-black">S</span>
              <span className="hidden sm:inline">Sarah AI</span>
            </button>

            <button
              onClick={() => {
                if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                  setIsMobileFilterOpen(true);
                } else {
                  setIsFilterOpen(!isFilterOpen);
                }
              }}
              className={`flex items-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full font-bold text-xs sm:text-sm transition-all shrink-0 ${activeFilterCount > 0 || isFilterOpen ? 'bg-rose-100 text-rose-700 border border-rose-200 shadow-sm' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'}`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] sm:min-w-[20px] sm:h-5 px-1.5 rounded-full bg-rose-600 text-white text-[10px] sm:text-[11px] font-black">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Tier 1: Primary Celebration Categories Carousel */}
      <div className="bg-white border-b border-slate-200/80 shadow-xs md:sticky md:top-[148px] z-30 overflow-x-auto py-2.5 px-3 sm:px-4">
        <div className="max-w-7xl mx-auto flex items-center gap-2">
          {PRIMARY_CELEBRATION_TABS.map((tab) => {
            const isSelected = category === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setCategory(tab.id);
                  setSelectedSubCategory('ALL');
                }}
                className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${isSelected
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 ring-2 ring-rose-600 ring-offset-1 scale-105'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200/70'
                  }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tier 2: Dynamic Occasion Sub-Category Ribbon */}
      <div className="bg-linear-to-r from-rose-50/90 via-white to-amber-50/70 border-b border-rose-200/60 shadow-xs py-3 px-3 sm:px-4 transition-all">
        <div className="max-w-7xl mx-auto flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">{activeOccasionHierarchy ? activeOccasionHierarchy.icon : '✨'}</span>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
                {activeOccasionHierarchy ? `${activeOccasionHierarchy.title} Services` : 'Celebration Services & Categories'}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {activeOccasionHierarchy?.bannerSubtitle || 'Explore handpicked celebration venues, feast catering, styling & rituals'}
              </p>
            </div>
          </div>

          {/* Sub-Category Boxes Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 pt-2">
            {currentSubCategories.map((sub) => {
              const isActive = selectedSubCategory === sub.id || (selectedSubCategory === 'ALL' && sub.categoryKey === 'ALL');
              return (
                <button
                  key={sub.id}
                  onClick={() => {
                    if (selectedSubCategory === sub.id) {
                      setSelectedSubCategory('ALL');
                    } else {
                      setSelectedSubCategory(sub.id);
                    }
                  }}
                  className={`group p-2.5 rounded-2xl text-left transition-all flex flex-col justify-between border cursor-pointer overflow-hidden ${isActive
                    ? 'bg-rose-50/80 border-rose-500 shadow-md shadow-rose-500/10 ring-2 ring-rose-500/20'
                    : 'bg-white hover:bg-slate-50 border-slate-200/90 hover:border-slate-300 shadow-xs'
                    }`}
                >
                  <div className="relative w-full h-24 rounded-xl overflow-hidden mb-2 bg-slate-100">
                    <img
                      src={getSubCategoryImage(sub)}
                      alt={sub.label}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    {isActive && (
                      <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className={`text-xs font-extrabold line-clamp-1 ${isActive ? 'text-rose-700' : 'text-slate-900'}`}>
                      {sub.label}
                    </h4>
                    <p className="text-[10px] text-slate-500 font-medium line-clamp-1 mt-0.5">
                      {sub.tagline || 'Verified Services'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>



      <div className="max-w-7xl mx-auto px-4 mt-8 flex flex-col lg:flex-row gap-8">

        {/* Left Sidebar - Multi-Tab Advanced Filters (Desktop) */}
        <AnimatePresence>
          {isFilterOpen && (
            <motion.div
              initial={{ opacity: 0, x: -30, width: 0 }}
              animate={{ opacity: 1, x: 0, width: 360 }}
              exit={{ opacity: 0, x: -30, width: 0 }}
              className="hidden lg:block shrink-0 h-[calc(100vh-220px)] sticky top-[200px]"
            >
              <WebLeftMultiTabFilters
                category={category}
                setCategory={setCategory}
                selectedSubCategory={selectedSubCategory}
                setSelectedSubCategory={setSelectedSubCategory}
                priceRange={priceRange}
                setPriceRange={setPriceRange}
                minPrice={minPrice}
                setMinPrice={setMinPrice}
                location={location}
                setLocation={setLocation}
                ratingFilter={ratingFilter}
                setRatingFilter={setRatingFilter}
                capacityFilter={capacityFilter}
                setCapacityFilter={setCapacityFilter}
                foodFilter={foodFilter}
                setFoodFilter={setFoodFilter}
                valetOnly={valetOnly}
                setValetOnly={setValetOnly}
                acOnly={acOnly}
                setAcOnly={setAcOnly}
                droneOnly={droneOnly}
                setDroneOnly={setDroneOnly}
                albumOnly={albumOnly}
                setAlbumOnly={setAlbumOnly}
                coldPyroOnly={coldPyroOnly}
                setColdPyroOnly={setColdPyroOnly}
                dryIceOnly={dryIceOnly}
                setDryIceOnly={setDryIceOnly}
                freshFlowersOnly={freshFlowersOnly}
                setFreshFlowersOnly={setFreshFlowersOnly}
                neonSignOnly={neonSignOnly}
                setNeonSignOnly={setNeonSignOnly}
                doorstepOnly={doorstepOnly}
                setDoorstepOnly={setDoorstepOnly}
                airbrushOnly={airbrushOnly}
                setAirbrushOnly={setAirbrushOnly}
                hawanKitOnly={hawanKitOnly}
                setHawanKitOnly={setHawanKitOnly}
                verifiedOnly={verifiedOnly}
                setVerifiedOnly={setVerifiedOnly}
                selectedTags={selectedTags}
                setSelectedTags={setSelectedTags}
                sortBy={sortBy}
                setSortBy={setSortBy}
                onResetAll={resetAllFilters}
                totalResults={filteredListings.length + filteredEvents.length}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Multi-Tab Advanced Filters Drawer */}
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
              onClick={() => setIsMobileFilterOpen(false)}
            />
            <div className="relative z-10 w-[94vw] max-w-[400px] h-full bg-white shadow-2xl p-2 flex flex-col">
              <div className="flex-1 min-h-0">
                <WebLeftMultiTabFilters
                  category={category}
                  setCategory={setCategory}
                  selectedSubCategory={selectedSubCategory}
                  setSelectedSubCategory={setSelectedSubCategory}
                  priceRange={priceRange}
                  setPriceRange={setPriceRange}
                  minPrice={minPrice}
                  setMinPrice={setMinPrice}
                  location={location}
                  setLocation={setLocation}
                  ratingFilter={ratingFilter}
                  setRatingFilter={setRatingFilter}
                  capacityFilter={capacityFilter}
                  setCapacityFilter={setCapacityFilter}
                  foodFilter={foodFilter}
                  setFoodFilter={setFoodFilter}
                  valetOnly={valetOnly}
                  setValetOnly={setValetOnly}
                  acOnly={acOnly}
                  setAcOnly={setAcOnly}
                  droneOnly={droneOnly}
                  setDroneOnly={setDroneOnly}
                  albumOnly={albumOnly}
                  setAlbumOnly={setAlbumOnly}
                  coldPyroOnly={coldPyroOnly}
                  setColdPyroOnly={setColdPyroOnly}
                  dryIceOnly={dryIceOnly}
                  setDryIceOnly={setDryIceOnly}
                  freshFlowersOnly={freshFlowersOnly}
                  setFreshFlowersOnly={setFreshFlowersOnly}
                  neonSignOnly={neonSignOnly}
                  setNeonSignOnly={setNeonSignOnly}
                  doorstepOnly={doorstepOnly}
                  setDoorstepOnly={setDoorstepOnly}
                  airbrushOnly={airbrushOnly}
                  setAirbrushOnly={setAirbrushOnly}
                  hawanKitOnly={hawanKitOnly}
                  setHawanKitOnly={setHawanKitOnly}
                  verifiedOnly={verifiedOnly}
                  setVerifiedOnly={setVerifiedOnly}
                  selectedTags={selectedTags}
                  setSelectedTags={setSelectedTags}
                  sortBy={sortBy}
                  setSortBy={setSortBy}
                  onResetAll={resetAllFilters}
                  onCloseMobile={() => setIsMobileFilterOpen(false)}
                  totalResults={filteredListings.length + filteredEvents.length}
                />
              </div>
            </div>
          </div>
        )}

        {/* Right Side - Results Grid */}
        <div className="flex-1">
          {/* AI Extracted Blueprint Banner if NLP Search was run */}
          {nlpEntities && (
            <div className="mb-6 bg-gradient-to-r from-rose-50 via-pink-50 to-amber-50 border border-rose-200 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center text-[10px] font-black">S</span>
                  <span className="text-xs font-black uppercase tracking-wider text-rose-900">Sarah AI Blueprint</span>
                  <span className="text-[10px] bg-rose-200/80 text-rose-800 font-bold px-2 py-0.5 rounded-full">Natural Language Matched</span>
                </div>
                <p className="text-xs text-slate-700 font-medium line-clamp-2">
                  {nlpEntities.summary}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {nlpEntities.celebrationType && (
                    <span className="px-2 py-0.5 bg-white text-rose-800 font-bold text-[10px] rounded-md border border-rose-200">
                      🎉 {nlpEntities.celebrationType.replace(/_/g, ' ')}
                    </span>
                  )}
                  {nlpEntities.category && (
                    <span className="px-2 py-0.5 bg-white text-slate-700 font-bold text-[10px] rounded-md border border-slate-200">
                      🏷️ {nlpEntities.category}
                    </span>
                  )}
                  {nlpEntities.subCategory && (
                    <span className="px-2 py-0.5 bg-white text-slate-700 font-bold text-[10px] rounded-md border border-slate-200">
                      📍 {nlpEntities.subCategory}
                    </span>
                  )}
                  {nlpEntities.city && (
                    <span className="px-2 py-0.5 bg-white text-slate-700 font-bold text-[10px] rounded-md border border-slate-200">
                      🏙️ {nlpEntities.city}
                    </span>
                  )}
                  {nlpEntities.maxBudget && (
                    <span className="px-2 py-0.5 bg-white text-emerald-700 font-bold text-[10px] rounded-md border border-emerald-200">
                      💰 ≤ ₹{nlpEntities.maxBudget.toLocaleString('en-IN')}
                    </span>
                  )}
                  {nlpEntities.guestCount && (
                    <span className="px-2 py-0.5 bg-white text-slate-700 font-bold text-[10px] rounded-md border border-slate-200">
                      👥 {nlpEntities.guestCount} Guests
                    </span>
                  )}
                  {nlpEntities.foodPreference && (
                    <span className="px-2 py-0.5 bg-white text-emerald-800 font-bold text-[10px] rounded-md border border-emerald-200">
                      🥗 {nlpEntities.foodPreference}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
                <button
                  onClick={() => setIsSarahModalOpen(true)}
                  className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
                >
                  <span>Chat with Sarah</span>
                </button>
                <button
                  onClick={() => setNlpEntities(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-white transition-colors"
                  title="Dismiss blueprint"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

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

          {!loading && fetchError && (
            <div className="mb-6 bg-rose-50 border border-rose-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-rose-900">Could not load full catalog</p>
                <p className="text-xs text-rose-700 mt-0.5">{fetchError}</p>
              </div>
              <button
                type="button"
                onClick={loadExploreCatalog}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition shrink-0"
              >
                Retry Loading
              </button>
            </div>
          )}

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
                      <div className="h-56 overflow-hidden relative bg-slate-100">
                        {resolvePhotoUri(listing.image) ? (
                          <img src={resolvePhotoUri(listing.image)} alt={listing.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-rose-50 text-slate-400">
                            <Sparkles className="w-8 h-8 text-rose-400 mb-1" />
                            <span className="text-[11px] font-bold">Partner Showcase</span>
                          </div>
                        )}
                        <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5">
                          <span className="bg-emerald-600/90 backdrop-blur-md text-white px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-md flex items-center gap-1">
                            <Shield className="w-3 h-3" />
                            <span>Verified</span>
                          </span>
                        </div>
                        <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-black tracking-wide text-slate-900 shadow-lg">
                          {listing.subCategory || listing.category}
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
                    onClick={resetAllFilters}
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

      <SarahAiChatModal
        isOpen={isSarahModalOpen}
        onClose={() => setIsSarahModalOpen(false)}
        initialQuery={query}
      />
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
