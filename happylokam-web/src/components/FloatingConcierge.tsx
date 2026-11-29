"use client";

import React, { useState } from 'react';
import { MessageCircle, MessageSquare, X, Headphones, Sparkles, Bot } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import SarahAiChatModal from './SarahAiChatModal';

export default function FloatingConcierge() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSarahOpen, setIsSarahOpen] = useState(false);
  const pathname = usePathname();

  // Do not render the customer concierge widget on admin or internal dashboard pages
  if (
    pathname?.startsWith('/admin') ||
    (typeof window !== 'undefined' && window.location.hostname.startsWith('admin.'))
  ) {
    return null;
  }

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50 font-sans">
        {/* Popover Menu */}
        {isOpen && (
          <div className="mb-3 w-80 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl border border-slate-200/80 transition-all animate-in fade-in slide-in-from-bottom-4 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">Celebration Concierge</h4>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                aria-label="Close concierge menu"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 mb-3">
              How can our celebration planning specialists assist you today?
            </p>

            <div className="space-y-2">
              {/* Sarah AI Concierge */}
              <button
                onClick={() => {
                  setIsOpen(false);
                  setIsSarahOpen(true);
                }}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-gradient-to-r from-rose-50 to-pink-50 hover:from-rose-100 hover:to-pink-100 text-rose-900 border border-rose-200/60 transition-all group text-left"
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-600 to-rose-700 text-white flex items-center justify-center shrink-0 shadow-sm font-bold text-sm group-hover:scale-105 transition-transform">
                  S
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-extrabold text-rose-900">Sarah AI</p>
                    <span className="text-[9px] bg-rose-600 text-white font-bold px-1.5 py-0.2 rounded-full uppercase">Instant</span>
                  </div>
                  <p className="text-[10px] text-rose-700 truncate">Plan budget, venues, catering & music</p>
                </div>
              </button>

              {/* WhatsApp */}
              <a
                href="https://wa.me/918969255561?text=Hello%20happylokam%20Concierge%2C%20I%20need%20assistance%20with%20my%20event%20booking"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 transition-colors group"
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-900 group-hover:text-emerald-900">WhatsApp Specialist</p>
                  <p className="text-[10px] text-slate-500 truncate">+91 89692 55561 (Human agent)</p>
                </div>
              </a>

              {/* Message Support Desk */}
              <Link
                href="/contact"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 transition-colors group"
              >
                <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-900">Send Inquiry Message</p>
                  <p className="text-[10px] text-slate-500 truncate">Concierge support ticket</p>
                </div>
              </Link>
            </div>
          </div>
        )}

        {/* Floating Trigger Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-rose-600 via-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white rounded-full shadow-2xl shadow-rose-900/40 font-bold text-xs tracking-wide transition-all transform hover:scale-105 active:scale-95 group"
          aria-label="happylokam Concierge Support"
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
          </span>
          <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-bold">S</span>
          <span className="hidden sm:inline">Sarah AI Concierge</span>
        </button>
      </div>

      <SarahAiChatModal
        isOpen={isSarahOpen}
        onClose={() => setIsSarahOpen(false)}
      />
    </>
  );
}
