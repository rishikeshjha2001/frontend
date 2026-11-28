'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle, 
  XCircle, 
  Search, 
  CheckSquare, 
  Building2, 
  MapPin, 
  Tag, 
  DollarSign, 
  Users, 
  Check, 
  X, 
  AlertCircle,
  Eye,
  Clock,
  Sparkles,
  Loader2
} from 'lucide-react';
import { authFetch } from '@/lib/auth-fetch';

type PartnerService = {
  id: string;
  partnerId: string;
  name: string;
  description: string;
  category: string;
  subCategory?: string;
  pricing: number;
  pricingUnit: string;
  capacity?: number;
  images: string[];
  location: string;
  city: string;
  amenitiesPolicy?: any;
  supportedCelebrations?: string[];
  celebrationPricing?: any;
  addOnServices?: any[];
  customServices?: any[];
  pricePerPlateVeg?: number;
  pricePerPlateNonVeg?: number;
  status: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  adminRemarks?: string;
  createdAt: string;
  partner?: {
    id: string;
    name: string;
    businessName: string;
    email: string;
    phone: string;
    location: string;
    isVerified: boolean;
  };
};

export default function ListingApprovalsPage() {
  const [services, setServices] = useState<PartnerService[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedService, setSelectedService] = useState<PartnerService | null>(null);
  const [rejectingService, setRejectingService] = useState<PartnerService | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [submittingAction, setSubmittingAction] = useState(false);

  const [toastMsg, setToastMsg] = useState<{ title: string; type: 'success' | 'error' } | null>(null);

  const showToast = (title: string, type: 'success' | 'error') => {
    setToastMsg({ title, type });
    setTimeout(() => setToastMsg(null), 4000);
  };

  const fetchServices = async () => {
    try {
      setLoading(true);
      const res = await authFetch('/api/v1/partners/admin/services');
      if (res.ok) {
        const json = await res.json();
        setServices(Array.isArray(json.data) ? json.data : (json.services || []));
      } else {
        setServices([]);
      }
    } catch (error) {
      showToast('Failed to fetch partner services', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleApprove = async (id: string) => {
    try {
      setSubmittingAction(true);
      const res = await authFetch(`/api/v1/partners/admin/services/${id}/review`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'APPROVED' }),
      });

      if (res.ok) {
        showToast('Service approved and published successfully!', 'success');
        setServices(prev => prev.map(s => s.id === id ? { ...s, status: 'APPROVED' } : s));
      } else {
        const json = await res.json().catch(() => ({}));
        showToast(json.error || 'Failed to approve service', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Error occurred', 'error');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingService) return;

    try {
      setSubmittingAction(true);
      const res = await authFetch(`/api/v1/partners/admin/services/${rejectingService.id}/review`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'REJECTED', remarks: rejectReason }),
      });

      if (res.ok) {
        showToast('Service rejected with remarks', 'success');
        setServices(prev => prev.map(s => s.id === rejectingService.id ? { ...s, status: 'REJECTED', adminRemarks: rejectReason } : s));
        setRejectingService(null);
        setRejectReason('');
      } else {
        const json = await res.json().catch(() => ({}));
        showToast(json.error || 'Failed to reject service', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Error occurred', 'error');
    } finally {
      setSubmittingAction(false);
    }
  };

  const filteredServices = services.filter(s => {
    const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
    const query = searchQuery.toLowerCase();
    const matchesSearch = 
      s.name.toLowerCase().includes(query) ||
      s.category.toLowerCase().includes(query) ||
      s.partner?.businessName?.toLowerCase().includes(query) ||
      s.partner?.name?.toLowerCase().includes(query) ||
      s.city?.toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-8 text-zinc-300 font-sans relative pb-12">
      {/* Glow Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-rose-600/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/10 blur-[130px] pointer-events-none" />

      {/* Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={`fixed bottom-6 right-6 p-4 rounded-xl shadow-2xl border backdrop-blur-md flex items-center gap-3 text-sm font-medium z-50 ${
              toastMsg.type === 'success'
                ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/30'
                : 'bg-red-950/90 text-red-300 border-red-500/30'
            }`}
          >
            {toastMsg.type === 'success' ? <CheckCircle className="w-5 h-5 text-emerald-400" /> : <XCircle className="w-5 h-5 text-red-400" />}
            {toastMsg.title}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/5 p-4 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60 tracking-tight flex items-center gap-3">
              <CheckSquare className="w-8 h-8 text-rose-500" />
              Service & Listing Approvals
            </h1>
            <p className="text-sm text-zinc-400 mt-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-rose-400" />
              Review vendor services, venues, catering packages, and decor offerings before they go live on happylokam.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-80 group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-zinc-400 group-focus-within:text-rose-500 transition-colors" />
            </div>
            <input
              type="text"
              placeholder="Search service, partner, or city..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-black/40 border border-white/10 text-white rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500 transition-all placeholder:text-zinc-600 shadow-inner"
            />
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(['ALL', 'PENDING_REVIEW', 'APPROVED', 'REJECTED'] as const).map(tab => {
            const count = tab === 'ALL' 
              ? services.length 
              : services.filter(s => s.status === tab).length;

            return (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold tracking-wider transition uppercase cursor-pointer whitespace-nowrap ${
                  statusFilter === tab
                    ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                    : 'bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {tab.replace('_', ' ')}
                <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                  statusFilter === tab ? 'bg-white/20 text-white' : 'bg-white/10 text-zinc-400'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Table / Grid */}
        <div className="bg-black/40 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-xl shadow-xl">
          {loading ? (
            <div className="py-20 text-center text-zinc-500 flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-rose-500" /> Loading partner services...
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="py-20 text-center text-zinc-500">
              <CheckSquare className="w-12 h-12 mx-auto text-zinc-700 mb-2" />
              No services found matching this filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm text-zinc-400">
                <thead className="bg-white/[0.03] text-xs font-semibold text-zinc-300 uppercase tracking-wider border-b border-white/10">
                  <tr>
                    <th className="px-6 py-4">Service Details</th>
                    <th className="px-6 py-4">Partner</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Pricing</th>
                    <th className="px-6 py-4">Location</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredServices.map(service => (
                    <tr key={service.id} className="hover:bg-white/[0.02] transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {service.images?.[0] ? (
                            <img
                              src={service.images[0]}
                              alt=""
                              className="w-12 h-12 object-cover rounded-xl border border-white/10 shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl border border-white/10 shrink-0 bg-zinc-900 flex items-center justify-center text-[9px] text-zinc-500">
                              N/A
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-white text-base">{service.name}</div>
                            <div className="text-xs text-zinc-400 line-clamp-1 mt-0.5">{service.description}</div>
                            {service.capacity && (
                              <div className="text-[11px] text-zinc-500 mt-1 flex items-center gap-1">
                                <Users className="w-3 h-3 text-rose-400" /> Capacity: {service.capacity} guests
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-zinc-200">{service.partner?.businessName || service.partner?.name || 'Unknown Partner'}</div>
                        <div className="text-xs text-zinc-500">{service.partner?.phone}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          <Tag className="w-3 h-3" /> {service.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-mono">
                        <div className="text-white font-bold text-base">₹{service.pricing.toLocaleString('en-IN')}</div>
                        <div className="text-[10px] text-zinc-500 uppercase">{service.pricingUnit.replace('_', ' ')}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs">
                        <div className="flex items-center gap-1 text-zinc-300">
                          <MapPin className="w-3.5 h-3.5 text-zinc-500" /> {service.city || service.location}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                          service.status === 'APPROVED'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : service.status === 'REJECTED'
                            ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {service.status.replace('_', ' ')}
                        </span>
                        {service.adminRemarks && (
                          <div className="text-[10px] text-zinc-500 mt-1 italic">Note: {service.adminRemarks}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedService(service)}
                            title="Inspect Details"
                            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {service.status !== 'APPROVED' && (
                            <button
                              onClick={() => handleApprove(service.id)}
                              disabled={submittingAction}
                              title="Approve Service"
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition"
                            >
                              <Check className="w-3.5 h-3.5" /> Approve
                            </button>
                          )}

                          {service.status !== 'REJECTED' && (
                            <button
                              onClick={() => setRejectingService(service)}
                              disabled={submittingAction}
                              title="Reject Service"
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 text-xs font-semibold transition"
                            >
                              <X className="w-3.5 h-3.5" /> Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Details Modal */}
      <AnimatePresence>
        {selectedService && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 text-zinc-300 shadow-2xl relative"
            >
              <div className="flex justify-between items-center pb-4 border-b border-white/10 mb-4">
                <div>
                  <h3 className="text-xl font-bold text-white">{selectedService.name}</h3>
                  <p className="text-xs text-zinc-400">Category: {selectedService.category} • {selectedService.city}</p>
                </div>
                <button
                  onClick={() => setSelectedService(null)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-sm">
                {/* Media Gallery Grid */}
                {selectedService.images && selectedService.images.length > 0 && (
                  <div>
                    <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block mb-2">Service & Venue Photos ({selectedService.images.length})</span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {selectedService.images.map((img, i) => (
                        <div key={i} className="relative group overflow-hidden rounded-xl border border-white/10 aspect-video">
                          <img src={img} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                          <span className="absolute bottom-1 right-1.5 text-[9px] bg-black/75 px-1.5 py-0.5 rounded font-mono text-white">#{i+1}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block mb-1">Description</span>
                  <p className="bg-black/40 p-3 rounded-xl border border-white/5 text-zinc-300">{selectedService.description || 'No description provided.'}</p>
                </div>

                {/* Pricing & Capacity Overview */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                    <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block mb-1">Base Price</span>
                    <span className="text-lg font-bold text-white">₹{selectedService.pricing.toLocaleString('en-IN')}</span>
                    <span className="text-[10px] text-zinc-400 block mt-0.5">{selectedService.pricingUnit}</span>
                  </div>

                  <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                    <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider block mb-1">🟢 Veg Plate</span>
                    <span className="text-lg font-bold text-emerald-300">
                      {(selectedService as any).pricePerPlateVeg ? `₹${(selectedService as any).pricePerPlateVeg}` : 'Included'}
                    </span>
                    <span className="text-[10px] text-zinc-400 block mt-0.5">Per Guest</span>
                  </div>

                  <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                    <span className="text-[10px] font-semibold text-rose-400 uppercase tracking-wider block mb-1">🔴 Non-Veg Plate</span>
                    <span className="text-lg font-bold text-rose-300">
                      {(selectedService as any).pricePerPlateNonVeg ? `₹${(selectedService as any).pricePerPlateNonVeg}` : 'On Request'}
                    </span>
                    <span className="text-[10px] text-zinc-400 block mt-0.5">Per Guest</span>
                  </div>

                  <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                    <span className="text-[10px] font-semibold text-amber-400 uppercase tracking-wider block mb-1">Capacity</span>
                    <span className="text-lg font-bold text-amber-300">
                      {selectedService.capacity || (selectedService as any).maxGuests || 500}
                    </span>
                    <span className="text-[10px] text-zinc-400 block mt-0.5">Max Guests</span>
                  </div>
                </div>

                {/* Partner Details Card */}
                <div className="bg-white/5 p-3.5 rounded-xl border border-white/5 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block">Assigned Vendor / Partner</span>
                    <p className="font-bold text-white text-sm mt-0.5">{selectedService.partner?.businessName || selectedService.partner?.name}</p>
                    <p className="text-xs text-zinc-400">{selectedService.partner?.email || 'N/A'} • {selectedService.partner?.phone}</p>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-semibold">
                    {selectedService.city || 'Verified'}
                  </span>
                </div>

                {/* Partner Category Specifications (Amenities & Policies) */}
                {(() => {
                  const policy = (selectedService as any).amenitiesPolicy;
                  if (!policy) return null;
                  const p = typeof policy === 'string' ? (() => { try { return JSON.parse(policy); } catch { return {}; } })() : policy;
                  const cat = (selectedService.category || '').toUpperCase();
                  const isPhoto = cat.includes('PHOTO') || cat.includes('CINEMA') || cat.includes('VIDEO') || p.teamSizePhoto;
                  const isDJ = cat.includes('DJ') || cat.includes('SOUND') || cat.includes('MUSIC') || p.soundSetupTier;
                  const isDecor = cat.includes('DECOR') || cat.includes('FLORAL') || cat.includes('STAGE') || p.floralType;
                  const isMakeup = cat.includes('MAKEUP') || cat.includes('BEAUTY') || p.bridalMakeupType || p.makeupTechnique;
                  const isPandit = cat.includes('PRIEST') || cat.includes('PANDIT') || cat.includes('PUJA') || p.vedicTradition;
                  const isCatering = cat.includes('CATERING') || cat.includes('FOOD') || p.isPureVegOnly !== undefined;

                  return (
                    <div className="bg-gradient-to-br from-zinc-900 to-black p-4 rounded-xl border border-rose-500/20 text-xs space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-white/10">
                        <span className="font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-rose-500" />
                          Partner Submitted Specifications ({selectedService.category})
                        </span>
                        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-mono font-bold">
                          Verified Specs
                        </span>
                      </div>

                      {/* Photography */}
                      {isPhoto && (
                        <div className="grid grid-cols-2 gap-2 text-zinc-300">
                          <div className="bg-white/5 p-2 rounded-lg">
                            <span className="text-[10px] text-zinc-500 block">Crew Size</span>
                            <span className="font-bold text-white">{p.teamSizePhoto || '2 Photographers + 1 Drone'}</span>
                          </div>
                          <div className="bg-white/5 p-2 rounded-lg">
                            <span className="text-[10px] text-zinc-500 block">Turnaround Time</span>
                            <span className="font-bold text-white">{p.deliveryWeeksPhoto ? `${p.deliveryWeeksPhoto} Weeks` : '3 Weeks'}</span>
                          </div>
                          <div className="bg-white/5 p-2 rounded-lg col-span-2">
                            <span className="text-[10px] text-zinc-500 block">Deliverables</span>
                            <span className="text-zinc-300">
                              Photobook: {p.deliverablesPhoto?.albumPages || 40} pgs • 4K Teaser: {p.deliverablesPhoto?.has4kTeaser !== false ? 'Yes' : 'No'} • Drone: {p.deliverablesPhoto?.hasDrone !== false ? 'Yes' : 'No'}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* DJ */}
                      {isDJ && (
                        <div className="grid grid-cols-2 gap-2 text-zinc-300">
                          <div className="bg-white/5 p-2 rounded-lg">
                            <span className="text-[10px] text-zinc-500 block">Sound Rig Tier</span>
                            <span className="font-bold text-white">{p.soundSetupTier || 'Grand Banquet JBL Subs + Tops'}</span>
                          </div>
                          <div className="bg-white/5 p-2 rounded-lg">
                            <span className="text-[10px] text-zinc-500 block">Live Hours</span>
                            <span className="font-bold text-white">{p.eventHoursDJ || 4} Hours Performance</span>
                          </div>
                          <div className="bg-white/5 p-2 rounded-lg col-span-2">
                            <span className="text-[10px] text-zinc-500 block">Special FX Rates</span>
                            <span className="text-zinc-300">
                              Pyro: ₹{p.specialFxRates?.coldPyroPrice || 4000} • Dry Ice: ₹{p.specialFxRates?.dryIcePrice || 5000} • Dhol: ₹{p.specialFxRates?.dholTeamPrice || 5000} • LED Floor: ₹{p.specialFxRates?.ledFloorPrice || 12000}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Decor */}
                      {isDecor && (
                        <div className="grid grid-cols-2 gap-2 text-zinc-300">
                          <div className="bg-white/5 p-2 rounded-lg">
                            <span className="text-[10px] text-zinc-500 block">Floral Architecture</span>
                            <span className="font-bold text-white">{p.floralType || 'Fresh & Exotic Hybrids'}</span>
                          </div>
                          <div className="bg-white/5 p-2 rounded-lg">
                            <span className="text-[10px] text-zinc-500 block">Stage Dimensions</span>
                            <span className="font-bold text-white">{p.stageDimensions || '24ft x 12ft Mandap'}</span>
                          </div>
                          <div className="bg-white/5 p-2 rounded-lg col-span-2">
                            <span className="text-[10px] text-zinc-500 block">Custom Neon Sign</span>
                            <span className="text-zinc-300">{p.customNeonText || (p.hasCustomNeonSign ? 'Personalized Neon Included' : 'Standard Lighting')}</span>
                          </div>
                        </div>
                      )}

                      {/* Makeup */}
                      {isMakeup && (
                        <div className="grid grid-cols-2 gap-2 text-zinc-300">
                          <div className="bg-white/5 p-2 rounded-lg">
                            <span className="text-[10px] text-zinc-500 block">Technique</span>
                            <span className="font-bold text-white">{p.makeupTechnique || p.bridalMakeupType || 'HD Airbrush'}</span>
                          </div>
                          <div className="bg-white/5 p-2 rounded-lg">
                            <span className="text-[10px] text-zinc-500 block">Doorstep / Suite Visit</span>
                            <span className="font-bold text-white">{p.isDoorstepAvailable ? 'Available (Free within city)' : 'Studio Visit Only'}</span>
                          </div>
                          <div className="bg-white/5 p-2 rounded-lg col-span-2">
                            <span className="text-[10px] text-zinc-500 block">Family Guest Makeup</span>
                            <span className="text-zinc-300">₹{p.familyMakeupRatePerPerson || 2500} per person</span>
                          </div>
                        </div>
                      )}

                      {/* Priest */}
                      {isPandit && (
                        <div className="grid grid-cols-2 gap-2 text-zinc-300">
                          <div className="bg-white/5 p-2 rounded-lg">
                            <span className="text-[10px] text-zinc-500 block">Vedic Tradition</span>
                            <span className="font-bold text-white">{p.languagesTradition || p.vedicTradition || 'Vedic Sanskrit & Hindi'}</span>
                          </div>
                          <div className="bg-white/5 p-2 rounded-lg">
                            <span className="text-[10px] text-zinc-500 block">Hawan Samagri</span>
                            <span className="font-bold text-white">{p.hawanSamagriIncluded ? '100% Pure Kit Included' : `Kit (+₹${p.hawanSamagriPrice || 2500})`}</span>
                          </div>
                        </div>
                      )}

                      {/* Catering */}
                      {isCatering && (
                        <div className="grid grid-cols-2 gap-2 text-zinc-300">
                          <div className="bg-white/5 p-2 rounded-lg">
                            <span className="text-[10px] text-zinc-500 block">Dietary & Style</span>
                            <span className="font-bold text-white">{p.isPureVegOnly ? '100% Pure Veg (Desi Ghee)' : 'Veg & Non-Veg'}</span>
                          </div>
                          <div className="bg-white/5 p-2 rounded-lg">
                            <span className="text-[10px] text-zinc-500 block">Cuisines</span>
                            <span className="font-bold text-white">{p.cuisines || 'North Indian & Mughlai'}</span>
                          </div>
                        </div>
                      )}

                      {/* Venue Specific */}
                      {!isPhoto && !isDJ && !isDecor && !isMakeup && !isPandit && !isCatering && (
                        <div className="grid grid-cols-2 gap-2 text-zinc-300">
                          <div className="bg-white/5 p-2 rounded-lg">
                            <span className="text-[10px] text-zinc-500 block">AC Bridal Rooms</span>
                            <span className="font-bold text-white">{p.bridalRoomsCount || 2} Rooms</span>
                          </div>
                          <div className="bg-white/5 p-2 rounded-lg">
                            <span className="text-[10px] text-zinc-500 block">Parking</span>
                            <span className="font-bold text-white">{p.parkingCapacityCars || 80} Cars • {p.parkingCapacityBikes || 150} Bikes</span>
                          </div>
                          <div className="bg-white/5 p-2 rounded-lg">
                            <span className="text-[10px] text-zinc-500 block">DJ Curfew</span>
                            <span className="font-bold text-white">{p.djCutoffTime || '10:30 PM'}</span>
                          </div>
                          <div className="bg-white/5 p-2 rounded-lg">
                            <span className="text-[10px] text-zinc-500 block">Alcohol Policy</span>
                            <span className="font-bold text-white">{p.alcoholPolicy || 'PERMITTED_WITH_LICENSE'}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Supported Celebrations */}
                {(selectedService as any).supportedCelebrations && Array.isArray((selectedService as any).supportedCelebrations) && (selectedService as any).supportedCelebrations.length > 0 && (
                  <div>
                    <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block mb-1.5">Supported Celebrations</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(selectedService as any).supportedCelebrations.map((c: string, idx: number) => (
                        <span key={idx} className="px-2 py-0.5 rounded-md text-[11px] bg-purple-500/10 text-purple-300 border border-purple-500/20 font-medium">
                          {c.replace(/_/g, ' ')}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Add-on Services List */}
                {(selectedService as any).addOnServices && Array.isArray((selectedService as any).addOnServices) && (selectedService as any).addOnServices.length > 0 && (
                  <div>
                    <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block mb-1.5">Available Add-On Services</span>
                    <div className="space-y-1.5">
                      {(selectedService as any).addOnServices.map((addon: any, idx: number) => (
                        <div key={idx} className="flex justify-between items-center bg-black/30 px-3 py-1.5 rounded-lg border border-white/5 text-xs">
                          <span className="text-zinc-200 font-medium">{addon.name}</span>
                          <span className="text-emerald-400 font-bold font-mono">₹{(addon.price || 0).toLocaleString('en-IN')}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center pt-4 border-t border-white/10">
                  <div className="flex items-center gap-2">
                    {selectedService.status !== 'APPROVED' && (
                      <button
                        onClick={() => {
                          handleApprove(selectedService.id);
                          setSelectedService(null);
                        }}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1.5"
                      >
                        <Check className="w-4 h-4" /> Approve & Publish
                      </button>
                    )}
                    {selectedService.status !== 'REJECTED' && (
                      <button
                        onClick={() => {
                          const s = selectedService;
                          setSelectedService(null);
                          setRejectingService(s);
                        }}
                        className="px-4 py-2 rounded-xl bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 text-xs font-bold transition flex items-center gap-1.5"
                      >
                        <X className="w-4 h-4" /> Reject Listing
                      </button>
                    )}
                  </div>
                  <button
                    onClick={() => setSelectedService(null)}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reject Reason Modal */}
      <AnimatePresence>
        {rejectingService && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-zinc-900 border border-red-500/20 rounded-2xl w-full max-w-md p-6 text-zinc-300 shadow-2xl relative"
            >
              <h3 className="text-xl font-bold text-white mb-2">Reject Partner Service</h3>
              <p className="text-xs text-zinc-400 mb-4">
                Provide feedback for <strong className="text-white">{rejectingService.name}</strong> so the vendor can update their listing.
              </p>

              <form onSubmit={handleRejectSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Rejection Reason / Feedback *
                  </label>
                  <textarea
                    rows={3}
                    value={rejectReason}
                    onChange={e => setRejectReason(e.target.value)}
                    placeholder="e.g. Please provide clearer photos and accurate pricing unit."
                    required
                    className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white text-sm focus:border-red-500 focus:outline-none resize-none"
                  />
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setRejectingService(null)}
                    className="px-4 py-2 rounded-xl border border-white/10 text-zinc-400 hover:text-white text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingAction}
                    className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs shadow-lg shadow-red-600/30 transition disabled:opacity-50"
                  >
                    {submittingAction ? 'Rejecting...' : 'Confirm Rejection'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
