'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Tag, Layers, Sparkles, Plus, X, Check } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import {
  PARTNER_CATEGORIES,
  getSubCategoriesForCategory,
  getSuggestedTagsForCategory,
} from '@/constants/partnerTaxonomy';

interface PartnerClassificationSectionProps {
  category: string;
  subCategory: string;
  tags: string[];
  onCategoryChange?: (category: string) => void;
  onSubCategoryChange: (subCategory: string) => void;
  onTagsChange: (tags: string[]) => void;
  theme?: 'light' | 'dark';
  allowCategorySwitch?: boolean;
}

export function PartnerClassificationSection({
  category,
  subCategory,
  tags,
  onCategoryChange,
  onSubCategoryChange,
  onTagsChange,
  theme = 'light',
  allowCategorySwitch = true,
}: PartnerClassificationSectionProps) {
  const [customTagInput, setCustomTagInput] = useState('');
  const [dynamicCategories, setDynamicCategories] = useState<any[]>([]);

  useEffect(() => {
    apiClient
      .get('/categories')
      .then((res: any) => {
        if (Array.isArray(res) && res.length > 0) {
          const mapped = res.map((c) => ({
            id: c.name?.toUpperCase().replace(/\s+/g, '_') || c.id,
            label: c.name,
            icon: c.tag || '✨',
            hint: c.description || 'Verified Service',
          }));
          setDynamicCategories(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const mergedCategories = useMemo(() => {
    const list = [...PARTNER_CATEGORIES];
    dynamicCategories.forEach((dc) => {
      if (!list.some((c) => c.id === dc.id || c.label.toLowerCase() === dc.label.toLowerCase())) {
        list.push(dc);
      }
    });
    return list;
  }, [dynamicCategories]);

  const subCategories = getSubCategoriesForCategory(category);
  const suggestedTags = getSuggestedTagsForCategory(category);
  const isDark = theme === 'dark';

  const cardBg = isDark
    ? 'bg-zinc-900/50 border border-white/10 rounded-2xl p-5 space-y-5'
    : 'bg-white border border-gray-200 rounded-2xl p-5 space-y-5 shadow-sm';
  const headingCls = isDark ? 'text-sm font-bold text-white' : 'text-sm font-bold text-gray-900';
  const subTextCls = isDark ? 'text-xs text-zinc-400' : 'text-xs text-gray-500';
  const inputCls = isDark
    ? 'w-full bg-black/50 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-rose-500 focus:outline-none'
    : 'w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-rose-500 focus:bg-white focus:outline-none';

  const toggleTag = (tagVal: string) => {
    const exists = tags.some((t) => t.toLowerCase() === tagVal.toLowerCase());
    if (exists) {
      onTagsChange(tags.filter((t) => t.toLowerCase() !== tagVal.toLowerCase()));
    } else {
      onTagsChange([...tags, tagVal]);
    }
  };

  const addCustomTag = () => {
    const clean = customTagInput.trim();
    if (!clean) return;
    const parts = clean.split(',').map((s) => s.trim()).filter(Boolean);
    const merged = [...tags];
    parts.forEach((p) => {
      if (!merged.some((t) => t.toLowerCase() === p.toLowerCase())) {
        merged.push(p);
      }
    });
    onTagsChange(merged);
    setCustomTagInput('');
  };

  return (
    <div className={cardBg}>
      {/* 1. Primary Service Category */}
      {allowCategorySwitch && onCategoryChange && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Layers className="w-4 h-4 text-rose-500" />
            <span className={headingCls}>1. Primary Service Category *</span>
          </div>
          <p className={`${subTextCls} mb-3`}>
            Choose what kind of celebration service this listing belongs to so customers find it under the exact tab.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {mergedCategories.map((c) => {
              const active = category.toUpperCase() === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onCategoryChange(c.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all flex items-start gap-2 ${
                    active
                      ? isDark
                        ? 'bg-rose-600/20 border-rose-500 text-white shadow-[0_0_12px_rgba(225,29,72,0.25)]'
                        : 'bg-rose-50 border-rose-500 text-rose-900 shadow-sm'
                      : isDark
                        ? 'bg-black/40 border-white/10 text-zinc-300 hover:border-white/25'
                        : 'bg-gray-50/70 border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span className="text-lg leading-none mt-0.5">{c.icon}</span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold leading-snug truncate">{c.label}</div>
                    <div className={`text-[10px] leading-tight mt-0.5 line-clamp-1 ${isDark ? 'text-zinc-400' : 'text-gray-500'}`}>
                      {c.hint}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Sub-Category / Specialization */}
      <div className={allowCategorySwitch ? 'pt-3 border-t border-white/10 border-gray-200/60' : ''}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-rose-500" />
            <span className={headingCls}>2. Sub-Category / Specialization *</span>
          </div>
          {subCategory && (
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-500 border border-rose-500/30">
              {subCategory}
            </span>
          )}
        </div>
        <p className={`${subTextCls} mb-2.5`}>
          Select a matching sub-category pill or enter your own specialty below.
        </p>

        <div className="flex flex-wrap gap-1.5 mb-3">
          {subCategories.map((sub) => {
            const active = subCategory.trim().toLowerCase() === sub.toLowerCase();
            return (
              <button
                key={sub}
                type="button"
                onClick={() => onSubCategoryChange(sub)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                  active
                    ? 'bg-rose-600 text-white border-rose-500 shadow-sm'
                    : isDark
                      ? 'bg-black/40 border-white/10 text-zinc-300 hover:border-rose-500/40'
                      : 'bg-gray-50 border-gray-200 text-gray-700 hover:border-rose-300'
                }`}
              >
                {active && <Check className="w-3 h-3" />}
                <span>{sub}</span>
              </button>
            );
          })}
        </div>

        <input
          type="text"
          value={subCategory}
          onChange={(e) => onSubCategoryChange(e.target.value)}
          placeholder="Or type a custom sub-category / specialization..."
          className={inputCls}
        />
      </div>

      {/* 3. Search Tags & Discovery Keywords */}
      <div className="pt-3 border-t border-white/10 border-gray-200/60">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-rose-500" />
            <span className={headingCls}>3. Search Tags & Filters ({tags.length} selected)</span>
          </div>
        </div>
        <p className={`${subTextCls} mb-2.5`}>
          Tap tags or add custom keywords so customers can filter &amp; find your listing instantly.
        </p>

        {/* Active Selected Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3 p-2.5 rounded-xl bg-rose-500/5 border border-rose-500/20">
            {tags.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-600 text-white"
              >
                <span>#{t}</span>
                <button
                  type="button"
                  onClick={() => toggleTag(t)}
                  className="hover:bg-black/20 rounded-full p-0.5"
                  aria-label={`Remove tag ${t}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Quick Suggested Tags */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {suggestedTags.map((st) => {
            const isSelected = tags.some((t) => t.toLowerCase() === st.toLowerCase());
            return (
              <button
                key={st}
                type="button"
                onClick={() => toggleTag(st)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                  isSelected
                    ? isDark
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                      : 'bg-emerald-50 border-emerald-400 text-emerald-800'
                    : isDark
                      ? 'bg-white/5 border-white/10 text-zinc-400 hover:text-white'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                {isSelected ? '✓ ' : '+ '}
                {st}
              </button>
            );
          })}
        </div>

        {/* Custom Tag Input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={customTagInput}
            onChange={(e) => setCustomTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustomTag();
              }
            }}
            placeholder="Add custom tags (comma separated, e.g. Riverfront Lawn, Jain Catering)..."
            className={inputCls}
          />
          <button
            type="button"
            onClick={addCustomTag}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1 shrink-0 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
