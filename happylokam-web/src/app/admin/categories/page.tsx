'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  FolderPlus,
  Plus,
  Trash2,
  Edit3,
  Layers,
  Sparkles,
  ChevronRight,
  ArrowLeft,
  Image as ImageIcon,
  Check,
  AlertTriangle,
  RefreshCw,
  Search,
  ExternalLink,
  Tag,
  DollarSign,
  MapPin,
  Star,
  Eye,
  Sliders,
  CheckCircle2,
  Info
} from 'lucide-react';
import { authFetch } from '@/lib/auth-fetch';

interface SubCategoryItem {
  id: string;
  name: string;
  icon?: string;
  image?: string;
  tagline?: string;
  categoryKey?: string;
  order?: number;
}

interface CategoryItem {
  id: string;
  name: string;
  image: string;
  tag?: string;
  order?: number;
  isActive?: boolean;
  subCategories?: SubCategoryItem[];
  items?: any[];
}

export default function AdminCategoriesManagementPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Navigation hierarchy state
  // null = Level 1 (Categories list)
  // CategoryItem = Level 2 (Subcategories of this category)
  // SubCategoryItem = Level 3 (Items inside this subcategory)
  const [selectedCategory, setSelectedCategory] = useState<CategoryItem | null>(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState<SubCategoryItem | null>(null);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    image: '',
    tag: '',
    order: 0,
  });

  const [isSubCategoryModalOpen, setIsSubCategoryModalOpen] = useState(false);
  const [editingSubCategory, setEditingSubCategory] = useState<SubCategoryItem | null>(null);
  const [subCategoryForm, setSubCategoryForm] = useState({
    name: '',
    icon: '✨',
    image: '',
    tagline: '',
    categoryKey: 'GENERAL',
    order: 0,
  });

  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [itemForm, setItemForm] = useState({
    title: '',
    subtitle: '',
    price: '',
    priceUnit: 'per booking',
    image: '',
    location: '',
    description: '',
    features: '',
    rating: '4.9',
  });

  // Clear All Confirmation Modal
  const [isClearAllModalOpen, setIsClearAllModalOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  // Preset image library for fast selection
  const PRESET_IMAGES = [
    { label: 'Royal Wedding Mandap', url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80' },
    { label: 'Birthday Confetti & Cake', url: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=800&q=80' },
    { label: 'Corporate Gala Conference', url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80' },
    { label: 'Haldi & Sangeet Flowers', url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=800&q=80' },
    { label: 'Anniversary Candlelight', url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=800&q=80' },
    { label: 'Luxury Dining Buffet', url: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80' },
    { label: 'Bridal Mehndi & Henna', url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80' },
    { label: 'Acoustic DJ & Stage', url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80' },
  ];

  // Fetch Categories
  const fetchCategories = async () => {
    try {
      setRefreshing(true);
      const res = await authFetch('/api/v1/categories');
      if (res && res.ok) {
        const data = await res.json().catch(() => null);
        if (data && (data.data || Array.isArray(data))) {
          const list: CategoryItem[] = data.data || data;
          setCategories(list);

          // Update active selectedCategory reference if currently navigated
          if (selectedCategory) {
            const updatedSelected = list.find((c) => c.id === selectedCategory.id);
            if (updatedSelected) {
              setSelectedCategory(updatedSelected);
            }
          }
        }
      }
    } catch (err: any) {
      console.warn('Failed to load categories:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // =========================================================================
  // 1. CATEGORY CRUD ACTIONS
  // =========================================================================
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name.trim()) {
      toast.error('Please enter category name');
      return;
    }
    if (!categoryForm.image.trim()) {
      toast.error('Please enter or select an image URL');
      return;
    }

    try {
      if (editingCategory) {
        const res = await authFetch(`/api/v1/categories/${editingCategory.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(categoryForm),
        });
        if (res.ok) {
          toast.success(`Category "${categoryForm.name}" updated!`);
        } else {
          toast.error('Failed to update category');
        }
      } else {
        const res = await authFetch('/api/v1/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(categoryForm),
        });
        if (res.ok) {
          toast.success(`Category "${categoryForm.name}" created!`);
        } else {
          toast.error('Failed to create category');
        }
      }
      setIsCategoryModalOpen(false);
      setEditingCategory(null);
      setCategoryForm({ name: '', image: '', tag: '', order: 0 });
      fetchCategories();
    } catch (err: any) {
      toast.error(err.message || 'Error saving category');
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete category "${name}"?`)) return;
    try {
      const res = await authFetch(`/api/v1/categories/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success(`Category "${name}" deleted`);
        if (selectedCategory?.id === id) {
          setSelectedCategory(null);
          setSelectedSubCategory(null);
        }
        fetchCategories();
      } else {
        toast.error('Failed to delete category');
      }
    } catch (err: any) {
      toast.error('Error deleting category');
    }
  };

  // Clear All Categories
  const handleClearAllCategories = async () => {
    setClearing(true);
    try {
      const res = await authFetch('/api/v1/categories/clear/all', { method: 'DELETE' });
      if (res.ok) {
        toast.success('All categories and subcategories have been cleared! You can now start fresh.');
        setCategories([]);
        setSelectedCategory(null);
        setSelectedSubCategory(null);
        setIsClearAllModalOpen(false);
      } else {
        toast.error('Failed to clear categories');
      }
    } catch (err: any) {
      toast.error('Error clearing categories');
    } finally {
      setClearing(false);
    }
  };

  // =========================================================================
  // 2. SUBCATEGORY CRUD ACTIONS
  // =========================================================================
  const handleSaveSubCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory) return;
    if (!subCategoryForm.name.trim()) {
      toast.error('Please enter subcategory name');
      return;
    }

    try {
      if (editingSubCategory) {
        const res = await authFetch(
          `/api/v1/categories/${selectedCategory.id}/subcategories/${editingSubCategory.id}`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(subCategoryForm),
          }
        );
        if (res.ok) {
          toast.success(`Subcategory "${subCategoryForm.name}" updated!`);
        } else {
          toast.error('Failed to update subcategory');
        }
      } else {
        const res = await authFetch(`/api/v1/categories/${selectedCategory.id}/subcategories`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(subCategoryForm),
        });
        if (res.ok) {
          toast.success(`Subcategory "${subCategoryForm.name}" added!`);
        } else {
          toast.error('Failed to add subcategory');
        }
      }

      setIsSubCategoryModalOpen(false);
      setEditingSubCategory(null);
      setSubCategoryForm({
        name: '',
        icon: '✨',
        image: '',
        tagline: '',
        categoryKey: 'GENERAL',
        order: 0,
      });
      fetchCategories();
    } catch (err: any) {
      toast.error('Error saving subcategory');
    }
  };

  const handleDeleteSubCategory = async (subId: string, name: string) => {
    if (!selectedCategory) return;
    if (!confirm(`Delete subcategory "${name}"?`)) return;

    try {
      const res = await authFetch(
        `/api/v1/categories/${selectedCategory.id}/subcategories/${subId}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        toast.success(`Subcategory "${name}" removed`);
        if (selectedSubCategory?.id === subId) {
          setSelectedSubCategory(null);
        }
        fetchCategories();
      } else {
        toast.error('Failed to remove subcategory');
      }
    } catch (err: any) {
      toast.error('Error removing subcategory');
    }
  };

  // =========================================================================
  // 3. SUBCATEGORY ITEMS ACTIONS
  // =========================================================================
  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory) return;
    if (!itemForm.title.trim()) {
      toast.error('Please enter title');
      return;
    }
    if (!itemForm.price.trim()) {
      toast.error('Please enter price in ₹');
      return;
    }

    try {
      const payload = {
        title: itemForm.title.trim(),
        subtitle: itemForm.subtitle.trim() || selectedSubCategory?.name || selectedCategory.name,
        price: parseFloat(itemForm.price) || 0,
        priceUnit: itemForm.priceUnit || 'per booking',
        image: itemForm.image.trim() || selectedSubCategory?.image || selectedCategory.image,
        location: itemForm.location.trim() || 'Patna, Bihar',
        description: itemForm.description.trim(),
        features: itemForm.features
          ? itemForm.features.split(',').map((f) => f.trim()).filter(Boolean)
          : [],
        rating: parseFloat(itemForm.rating) || 4.9,
        tags: [
          `SUBCAT:${selectedSubCategory?.name || 'General'}`,
          `CAT:${selectedCategory.name}`,
        ],
        itemType: 'BOOKING',
      };

      const res = await authFetch(`/api/v1/categories/${selectedCategory.id}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(`Item "${itemForm.title}" added to subcategory!`);
        setIsItemModalOpen(false);
        setItemForm({
          title: '',
          subtitle: '',
          price: '',
          priceUnit: 'per booking',
          image: '',
          location: '',
          description: '',
          features: '',
          rating: '4.9',
        });
        fetchCategories();
      } else {
        toast.error('Failed to save item');
      }
    } catch (err: any) {
      toast.error('Error saving item');
    }
  };

  // Filtered categories
  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.tag && c.tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Top Header & Breadcrumb Bar */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 backdrop-blur-md shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400 mb-2">
              <button
                onClick={() => {
                  setSelectedCategory(null);
                  setSelectedSubCategory(null);
                }}
                className={`hover:text-white transition flex items-center gap-1 ${
                  !selectedCategory ? 'text-rose-400 font-bold' : ''
                }`}
              >
                <FolderPlus className="w-3.5 h-3.5" /> All Categories
              </button>

              {selectedCategory && (
                <>
                  <ChevronRight className="w-3 h-3 text-zinc-600" />
                  <button
                    onClick={() => setSelectedSubCategory(null)}
                    className={`hover:text-white transition ${
                      !selectedSubCategory ? 'text-rose-400 font-bold' : ''
                    }`}
                  >
                    {selectedCategory.name}
                  </button>
                </>
              )}

              {selectedSubCategory && (
                <>
                  <ChevronRight className="w-3 h-3 text-zinc-600" />
                  <span className="text-rose-400 font-bold flex items-center gap-1">
                    <span>{selectedSubCategory.icon || '✨'}</span>
                    {selectedSubCategory.name}
                  </span>
                </>
              )}
            </div>

            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <span className="text-rose-600">happylokam</span>
              <span className="text-zinc-400 font-medium text-base">|</span>
              <span>
                {!selectedCategory
                  ? 'Celebration Categories & Subcategories'
                  : !selectedSubCategory
                  ? `${selectedCategory.name} Subcategories`
                  : `${selectedSubCategory.name} Listings & Items`}
              </span>
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              {!selectedCategory
                ? 'Create, customize, reorder, or upload custom photography for your celebration categories.'
                : !selectedSubCategory
                ? `Manage verified services and subcategories under "${selectedCategory.name}".`
                : `Manage listings, packages, and pricing inside "${selectedSubCategory.name}".`}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={fetchCategories}
              disabled={refreshing}
              className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition cursor-pointer"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>

            {/* Level 1: Categories Actions */}
            {!selectedCategory && (
              <>
                <button
                  onClick={() => setIsClearAllModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-red-950/40 hover:bg-red-900/60 border border-red-800/50 text-red-300 hover:text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-lg shadow-red-950/30"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                  Clear All Categories
                </button>

                <button
                  onClick={() => {
                    setEditingCategory(null);
                    setCategoryForm({ name: '', image: '', tag: '', order: categories.length });
                    setIsCategoryModalOpen(true);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black transition flex items-center gap-2 cursor-pointer shadow-lg shadow-rose-600/30"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  Add Category
                </button>
              </>
            )}

            {/* Level 2: SubCategories Actions */}
            {selectedCategory && !selectedSubCategory && (
              <>
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>

                <button
                  onClick={() => {
                    setEditingSubCategory(null);
                    setSubCategoryForm({
                      name: '',
                      icon: '✨',
                      image: selectedCategory.image || '',
                      tagline: '',
                      categoryKey: 'GENERAL',
                      order: (selectedCategory.subCategories || []).length,
                    });
                    setIsSubCategoryModalOpen(true);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black transition flex items-center gap-2 cursor-pointer shadow-lg shadow-rose-600/30"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  Add Subcategory
                </button>
              </>
            )}

            {/* Level 3: Items Actions */}
            {selectedSubCategory && (
              <>
                <button
                  onClick={() => setSelectedSubCategory(null)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Subcategories
                </button>

                <button
                  onClick={() => {
                    setItemForm({
                      title: '',
                      subtitle: selectedSubCategory.name,
                      price: '',
                      priceUnit: 'per package',
                      image: selectedSubCategory.image || selectedCategory?.image || '',
                      location: 'Patna, Bihar',
                      description: '',
                      features: 'AC Hall, 4K Photography, Pure Veg Menu',
                      rating: '4.9',
                    });
                    setIsItemModalOpen(true);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black transition flex items-center gap-2 cursor-pointer shadow-lg shadow-rose-600/30"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  Add Listing / Item
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* LEVEL 1: CATEGORIES GRID VIEW                                         */}
      {/* ===================================================================== */}
      {!selectedCategory && (
        <div className="space-y-4">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search categories by title, occasion or tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl pl-11 pr-4 py-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500"
            />
          </div>

          {loading ? (
            <div className="text-center py-24 bg-zinc-900/40 rounded-2xl border border-zinc-800">
              <RefreshCw className="w-8 h-8 text-rose-500 animate-spin mx-auto mb-3" />
              <p className="text-sm font-bold text-zinc-400">Loading categories...</p>
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="text-center py-20 bg-zinc-900/40 rounded-2xl border border-zinc-800 p-8">
              <FolderPlus className="w-14 h-14 text-zinc-600 mx-auto mb-4" />
              <h3 className="text-lg font-black text-white">No Categories Found</h3>
              <p className="text-xs text-zinc-400 mt-1 max-w-md mx-auto">
                {categories.length === 0
                  ? 'All categories have been cleared. Click "Add Category" above to upload your custom categories and luxury photos!'
                  : 'No categories match your search filter.'}
              </p>
              <button
                onClick={() => {
                  setEditingCategory(null);
                  setCategoryForm({ name: '', image: '', tag: '', order: 0 });
                  setIsCategoryModalOpen(true);
                }}
                className="mt-5 px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition inline-flex items-center gap-2 cursor-pointer shadow-lg shadow-rose-600/20"
              >
                <Plus className="w-4 h-4" /> Add First Category
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredCategories.map((cat) => {
                const subCount = (cat.subCategories || []).length;
                const itemsCount = (cat.items || []).length;

                return (
                  <div
                    key={cat.id}
                    className="bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 rounded-2xl overflow-hidden shadow-xl backdrop-blur-md flex flex-col justify-between transition-all group"
                  >
                    {/* Category Photo with Gradient Overlay */}
                    <div className="relative h-48 w-full overflow-hidden bg-zinc-950">
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as any).src = PRESET_IMAGES[0].url;
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                      {/* Tag pill */}
                      {cat.tag && (
                        <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-full text-[10px] font-black text-rose-300">
                          {cat.tag}
                        </div>
                      )}

                      {/* Top Action Buttons */}
                      <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingCategory(cat);
                            setCategoryForm({
                              name: cat.name,
                              image: cat.image,
                              tag: cat.tag || '',
                              order: cat.order || 0,
                            });
                            setIsCategoryModalOpen(true);
                          }}
                          className="p-1.5 bg-black/70 hover:bg-black text-white rounded-lg backdrop-blur-md transition cursor-pointer border border-white/10"
                          title="Edit Category"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCategory(cat.id, cat.name);
                          }}
                          className="p-1.5 bg-black/70 hover:bg-red-600 text-white rounded-lg backdrop-blur-md transition cursor-pointer border border-white/10"
                          title="Delete Category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Bottom Info */}
                      <div className="absolute bottom-3 left-4 right-4">
                        <h3 className="text-lg font-black text-white leading-tight drop-shadow-md">
                          {cat.name}
                        </h3>
                        <p className="text-[11px] text-zinc-300 mt-0.5 flex items-center gap-2">
                          <span className="font-semibold text-rose-400">{subCount} Subcategories</span>
                          <span>•</span>
                          <span>{itemsCount} Items</span>
                        </p>
                      </div>
                    </div>

                    {/* Card Actions Footer */}
                    <div className="p-4 bg-zinc-950/40 border-t border-zinc-800/80 flex items-center justify-between">
                      <div className="text-[11px] font-mono text-zinc-500">
                        Order: #{cat.order ?? 0}
                      </div>

                      <button
                        onClick={() => {
                          setSelectedCategory(cat);
                          setSelectedSubCategory(null);
                        }}
                        className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-rose-600 text-zinc-200 hover:text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md"
                      >
                        <span>Manage Subcategories</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* LEVEL 2: SUBCATEGORIES GRID VIEW                                      */}
      {/* ===================================================================== */}
      {selectedCategory && !selectedSubCategory && (
        <div className="space-y-6">
          {/* Category Banner Summary */}
          <div className="relative rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950 h-36 flex items-end p-6">
            <img
              src={selectedCategory.image}
              alt={selectedCategory.name}
              className="absolute inset-0 w-full h-full object-cover opacity-40 blur-xs"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/80 to-transparent" />
            <div className="relative z-10 flex items-center justify-between w-full">
              <div>
                <span className="text-[10px] font-black uppercase text-rose-400 tracking-wider">
                  Selected Category
                </span>
                <h2 className="text-2xl font-black text-white">{selectedCategory.name}</h2>
                <p className="text-xs text-zinc-300 mt-0.5">
                  {(selectedCategory.subCategories || []).length} Verified Subcategories Attached
                </p>
              </div>

              <button
                onClick={() => {
                  setEditingSubCategory(null);
                  setSubCategoryForm({
                    name: '',
                    icon: '✨',
                    image: selectedCategory.image || '',
                    tagline: '',
                    categoryKey: 'GENERAL',
                    order: (selectedCategory.subCategories || []).length,
                  });
                  setIsSubCategoryModalOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-rose-600/30"
              >
                <Plus className="w-4 h-4" /> Add Subcategory
              </button>
            </div>
          </div>

          {/* Subcategories List */}
          {(selectedCategory.subCategories || []).length === 0 ? (
            <div className="text-center py-20 bg-zinc-900/40 rounded-2xl border border-zinc-800 p-8">
              <Layers className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-white">No Subcategories Created Yet</h3>
              <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
                Add specific service subcategories like Mandaps, Catering, Photography, Makeup, DJ, etc.
              </p>
              <button
                onClick={() => {
                  setEditingSubCategory(null);
                  setSubCategoryForm({
                    name: '',
                    icon: '✨',
                    image: selectedCategory.image || '',
                    tagline: '',
                    categoryKey: 'GENERAL',
                    order: 0,
                  });
                  setIsSubCategoryModalOpen(true);
                }}
                className="mt-4 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition inline-flex items-center gap-2 cursor-pointer shadow-lg shadow-rose-600/20"
              >
                <Plus className="w-4 h-4" /> Add First Subcategory
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {(selectedCategory.subCategories || []).map((sub) => {
                const subImage = sub.image || selectedCategory.image;
                return (
                  <div
                    key={sub.id}
                    className="bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 rounded-2xl overflow-hidden shadow-xl backdrop-blur-md flex flex-col justify-between transition-all group"
                  >
                    <div className="relative h-44 w-full overflow-hidden bg-zinc-950">
                      <img
                        src={subImage}
                        alt={sub.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as any).src = PRESET_IMAGES[0].url;
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                      {/* Icon Badge */}
                      <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-full text-sm font-bold text-white">
                        {sub.icon || '✨'}
                      </div>

                      {/* Edit / Delete */}
                      <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition">
                        <button
                          onClick={() => {
                            setEditingSubCategory(sub);
                            setSubCategoryForm({
                              name: sub.name,
                              icon: sub.icon || '✨',
                              image: sub.image || '',
                              tagline: sub.tagline || '',
                              categoryKey: sub.categoryKey || 'GENERAL',
                              order: sub.order || 0,
                            });
                            setIsSubCategoryModalOpen(true);
                          }}
                          className="p-1.5 bg-black/70 hover:bg-black text-white rounded-lg backdrop-blur-md transition cursor-pointer border border-white/10"
                          title="Edit Subcategory"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteSubCategory(sub.id, sub.name)}
                          className="p-1.5 bg-black/70 hover:bg-red-600 text-white rounded-lg backdrop-blur-md transition cursor-pointer border border-white/10"
                          title="Delete Subcategory"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="absolute bottom-3 left-4 right-4">
                        <h4 className="text-base font-black text-white leading-tight drop-shadow-md">
                          {sub.name}
                        </h4>
                        {sub.tagline && (
                          <p className="text-[11px] text-zinc-300 mt-0.5 line-clamp-1">
                            {sub.tagline}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="p-4 bg-zinc-950/40 border-t border-zinc-800/80 flex items-center justify-between">
                      <span className="text-[11px] font-mono text-zinc-500">
                        Type: {sub.categoryKey || 'General'}
                      </span>

                      <button
                        onClick={() => setSelectedSubCategory(sub)}
                        className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-rose-600 text-zinc-200 hover:text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md"
                      >
                        <span>View Items</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* LEVEL 3: ITEMS / SERVICES VIEW                                        */}
      {/* ===================================================================== */}
      {selectedCategory && selectedSubCategory && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 backdrop-blur-md">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-rose-600/20 border border-rose-500/30 flex items-center justify-center text-2xl">
                  {selectedSubCategory.icon || '✨'}
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-rose-400 tracking-wider">
                    {selectedCategory.name} &gt; {selectedSubCategory.name}
                  </span>
                  <h3 className="text-xl font-black text-white">
                    {selectedSubCategory.name} Services & Listings
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {selectedSubCategory.tagline || 'Manage verified packages, items, and pricing in this subcategory.'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setItemForm({
                    title: '',
                    subtitle: selectedSubCategory.name,
                    price: '',
                    priceUnit: 'per package',
                    image: selectedSubCategory.image || selectedCategory.image,
                    location: 'Patna, Bihar',
                    description: '',
                    features: 'AC Hall, 4K Drone, Pure Veg Menu',
                    rating: '4.9',
                  });
                  setIsItemModalOpen(true);
                }}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black transition flex items-center gap-2 cursor-pointer shadow-lg shadow-rose-600/30"
              >
                <Plus className="w-4 h-4 stroke-[3]" /> Add New Item / Service
              </button>
            </div>
          </div>

          {/* Items Grid */}
          {(() => {
            const allItems = selectedCategory.items || [];
            const subNameClean = selectedSubCategory.name.toLowerCase();
            const matchedItems = allItems.filter((it: any) => {
              const subCatTag = it.subCategory?.toLowerCase() || '';
              const tags = (it.tags || []).map((t: string) => t.toLowerCase()).join(' ');
              const title = (it.title || '').toLowerCase();
              return subCatTag.includes(subNameClean) || tags.includes(subNameClean) || title.includes(subNameClean);
            });

            const displayList = matchedItems.length > 0 ? matchedItems : allItems;

            if (displayList.length === 0) {
              return (
                <div className="text-center py-20 bg-zinc-900/40 rounded-2xl border border-zinc-800 p-8">
                  <Sparkles className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
                  <h4 className="text-base font-bold text-white">No Items in this Subcategory Yet</h4>
                  <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
                    Click "Add New Item / Service" to create verified listings with price, location & features!
                  </p>
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayList.map((item: any) => (
                  <div
                    key={item.id}
                    className="bg-zinc-900/80 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl flex flex-col justify-between"
                  >
                    <div className="relative h-44 w-full bg-zinc-950">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as any).src = PRESET_IMAGES[0].url;
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                      <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-bold text-white flex items-center gap-1">
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                        <span>{item.rating || 4.9}</span>
                      </div>
                      <div className="absolute bottom-3 left-4 right-4">
                        <h4 className="text-base font-black text-white leading-tight">
                          {item.title}
                        </h4>
                        <p className="text-[11px] text-zinc-300 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-rose-400" />
                          <span>{item.location || 'Patna'}</span>
                        </p>
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-zinc-400 uppercase font-semibold">Starting Price</span>
                          <p className="text-base font-black text-white">
                            ₹{item.price?.toLocaleString('en-IN')}{' '}
                            <span className="text-[11px] font-normal text-zinc-400">/{item.priceUnit || 'booking'}</span>
                          </p>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          Verified
                        </span>
                      </div>

                      {Array.isArray(item.features) && item.features.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {item.features.slice(0, 3).map((feat: string, fIdx: number) => (
                            <span
                              key={fIdx}
                              className="text-[10px] bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded-md"
                            >
                              {feat}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 1: ADD / EDIT CATEGORY                                          */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {isCategoryModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <div>
                  <h3 className="text-lg font-black text-white">
                    {editingCategory ? 'Edit Category' : 'Add New Category'}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Category will appear on user home slider & explore screens
                  </p>
                </div>
                <button
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveCategory} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Royal Weddings, Birthday Bashes, DJ Nights..."
                    value={categoryForm.name}
                    onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    Category Photo / Image URL *
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="Paste direct HTTPS image URL..."
                    value={categoryForm.image}
                    onChange={(e) => setCategoryForm({ ...categoryForm, image: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500"
                  />

                  {/* Image Preview */}
                  {categoryForm.image && (
                    <div className="mt-2 relative h-32 w-full rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950">
                      <img
                        src={categoryForm.image}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => ((e.target as any).src = PRESET_IMAGES[0].url)}
                      />
                      <div className="absolute bottom-2 left-2 bg-black/70 px-2 py-0.5 rounded text-[10px] text-white font-mono">
                        Live Preview
                      </div>
                    </div>
                  )}

                  {/* Quick Preset Selector */}
                  <div className="mt-3">
                    <span className="text-[10px] font-bold text-zinc-400 block mb-1.5">
                      Or Pick a Preset Luxury Photo:
                    </span>
                    <div className="grid grid-cols-4 gap-2">
                      {PRESET_IMAGES.slice(0, 4).map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCategoryForm({ ...categoryForm, image: p.url })}
                          className={`relative h-14 rounded-lg overflow-hidden border transition cursor-pointer ${
                            categoryForm.image === p.url ? 'border-rose-500 ring-2 ring-rose-500/40' : 'border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          <img src={p.url} alt={p.label} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1">
                      Occasion / Badge Tag
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. WEDDING, POPULAR"
                      value={categoryForm.tag}
                      onChange={(e) => setCategoryForm({ ...categoryForm, tag: e.target.value })}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1">
                      Display Order
                    </label>
                    <input
                      type="number"
                      value={categoryForm.order}
                      onChange={(e) => setCategoryForm({ ...categoryForm, order: parseInt(e.target.value) || 0 })}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setIsCategoryModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-400 hover:text-white transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black transition cursor-pointer shadow-lg shadow-rose-600/30"
                  >
                    {editingCategory ? 'Update Category' : 'Save Category'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* MODAL 2: ADD / EDIT SUBCATEGORY                                       */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {isSubCategoryModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <div>
                  <h3 className="text-lg font-black text-white">
                    {editingSubCategory ? 'Edit Subcategory' : 'Add New Subcategory'}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Adding to category: <span className="text-rose-400 font-bold">{selectedCategory?.name}</span>
                  </p>
                </div>
                <button
                  onClick={() => setIsSubCategoryModalOpen(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveSubCategory} className="space-y-4">
                <div className="grid grid-cols-4 gap-3">
                  <div className="col-span-3">
                    <label className="block text-xs font-bold text-zinc-300 mb-1">
                      Subcategory Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Mandaps & Venues, Royal Catering..."
                      value={subCategoryForm.name}
                      onChange={(e) => setSubCategoryForm({ ...subCategoryForm, name: e.target.value })}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1">
                      Icon Emoji
                    </label>
                    <input
                      type="text"
                      placeholder="🏛️"
                      value={subCategoryForm.icon}
                      onChange={(e) => setSubCategoryForm({ ...subCategoryForm, icon: e.target.value })}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white text-center focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    Tagline / Description
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. AC banquets, open heritage lawns & luxury resorts"
                    value={subCategoryForm.tagline}
                    onChange={(e) => setSubCategoryForm({ ...subCategoryForm, tagline: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    Subcategory Photo URL
                  </label>
                  <input
                    type="url"
                    placeholder="Optional: custom image URL (defaults to category photo)"
                    value={subCategoryForm.image}
                    onChange={(e) => setSubCategoryForm({ ...subCategoryForm, image: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1">
                      Service Key
                    </label>
                    <select
                      value={subCategoryForm.categoryKey}
                      onChange={(e) => setSubCategoryForm({ ...subCategoryForm, categoryKey: e.target.value })}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500"
                    >
                      <option value="VENUE">VENUE (Banquets/Resorts)</option>
                      <option value="CATERING">CATERING (Buffets/Dining)</option>
                      <option value="PHOTOGRAPHY">PHOTOGRAPHY (4K Cinema)</option>
                      <option value="MAKEUP">MAKEUP (Bridal Styling)</option>
                      <option value="MEHNDI">MEHNDI (Henna Artists)</option>
                      <option value="DECOR">DECOR (Floral/Theme Stage)</option>
                      <option value="MUSIC">MUSIC (DJ/Baraat Dhol)</option>
                      <option value="GENERAL">GENERAL SERVICE</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1">
                      Display Order
                    </label>
                    <input
                      type="number"
                      value={subCategoryForm.order}
                      onChange={(e) => setSubCategoryForm({ ...subCategoryForm, order: parseInt(e.target.value) || 0 })}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setIsSubCategoryModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-400 hover:text-white transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black transition cursor-pointer shadow-lg shadow-rose-600/30"
                  >
                    {editingSubCategory ? 'Update Subcategory' : 'Add Subcategory'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* MODAL 3: ADD ITEM / SERVICE TO SUBCATEGORY                           */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {isItemModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <div>
                  <h3 className="text-lg font-black text-white">Add Service / Listing</h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Adding to: <span className="text-rose-400 font-bold">{selectedSubCategory?.name}</span>
                  </p>
                </div>
                <button
                  onClick={() => setIsItemModalOpen(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveItem} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Maharani Grand Ballroom & Lawn"
                    value={itemForm.title}
                    onChange={(e) => setItemForm({ ...itemForm, title: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1">Price (₹) *</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 85000"
                      value={itemForm.price}
                      onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1">Pricing Unit</label>
                    <input
                      type="text"
                      placeholder="e.g. per package, per plate, per day"
                      value={itemForm.priceUnit}
                      onChange={(e) => setItemForm({ ...itemForm, priceUnit: e.target.value })}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">Image URL</label>
                  <input
                    type="url"
                    placeholder="Paste image URL..."
                    value={itemForm.image}
                    onChange={(e) => setItemForm({ ...itemForm, image: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">Location</label>
                  <input
                    type="text"
                    placeholder="e.g. Bailey Road, Patna"
                    value={itemForm.location}
                    onChange={(e) => setItemForm({ ...itemForm, location: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">Features (comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. AC Banquet, Valet Parking, 4K Drone, Bridal Suite"
                    value={itemForm.features}
                    onChange={(e) => setItemForm({ ...itemForm, features: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setIsItemModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-400 hover:text-white transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black transition cursor-pointer shadow-lg shadow-rose-600/30"
                  >
                    Save Item
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* MODAL 4: CLEAR ALL CATEGORIES CONFIRMATION                            */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {isClearAllModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-900 border border-red-900/60 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-red-950/60 border border-red-800 flex items-center justify-center text-red-400 mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>

              <div className="text-center">
                <h3 className="text-lg font-black text-white">Clear All Categories & Subcategories?</h3>
                <p className="text-xs text-zinc-400 mt-2">
                  This will remove all current default and custom categories, subcategories, and their linked items so you can start completely fresh with your own uploaded photos.
                </p>
              </div>

              <div className="p-3 bg-red-950/20 border border-red-900/40 rounded-xl text-[11px] text-red-300 flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                <span>
                  After clearing, you can upload new photos and add custom categories with subcategories as needed!
                </span>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsClearAllModalOpen(false)}
                  disabled={clearing}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold text-zinc-300 hover:text-white bg-zinc-800 hover:bg-zinc-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleClearAllCategories}
                  disabled={clearing}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-black transition cursor-pointer shadow-lg shadow-red-600/30 flex items-center justify-center gap-2"
                >
                  {clearing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  <span>{clearing ? 'Clearing...' : 'Yes, Clear All'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
