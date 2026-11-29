'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Bot, User, Sparkles, ChevronRight, MapPin, Star, Calendar, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { apiClient } from '@/lib/api-client';

export interface SarahListingCard {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  subCategory?: string;
  price: number;
  priceUnit?: string;
  image: string;
  location?: string;
  rating?: number;
  badge?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestedCards?: SarahListingCard[];
  suggestedQuestions?: string[];
}

interface SarahAiChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
}

export default function SarahAiChatModal({
  isOpen,
  onClose,
  initialQuery = '',
}: SarahAiChatModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      role: 'assistant',
      content:
        'Namaste! I am Sarah AI, your dedicated luxury celebration concierge at happylokam. 🌹✨\n\nI can help you plan grand weddings, milestone birthdays, cocktail evenings, or festive pujas across India with verified venues, royal feasts, high-bass DJs, and 4K cinema.\n\nWhat special celebration are you envisioning today?',
      timestamp: 'Just now',
      suggestedQuestions: [
        'Plan a 300-guest wedding in Patna under ₹3 Lakhs',
        'Show me top AC banquet halls with lawn',
        'Bachelor party with high-bass DJ & pyro',
        'What is included in the 20% token deposit?',
      ],
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [quickPrompts, setQuickPrompts] = useState<any[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Load quick prompts on mount
  useEffect(() => {
    apiClient
      .get('/ai/quick-prompts')
      .then((res: any) => {
        if (res.prompts) setQuickPrompts(res.prompts);
      })
      .catch(() => {
        setQuickPrompts([
          { id: 'p1', label: '💍 300-Guest Wedding', query: 'AC banquet hall in Patna for 300 guests with pure veg food under 2.5 lakhs' },
          { id: 'p2', label: '🕺 Bachelor Party & DJ', query: 'Private pool villa with high-bass DJ and cold pyro guns for bachelor party' },
          { id: 'p3', label: '🎂 100-Guest Birthday', query: 'Rooftop cafe or banquet in Patna for 100 guests with catering and balloon decor' },
        ]);
      });
  }, []);

  // Handle initialQuery if passed
  useEffect(() => {
    if (isOpen && initialQuery && initialQuery.trim()) {
      handleSendMessage(initialQuery.trim());
    }
  }, [isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: String(Date.now()),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const history = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response: any = await apiClient.post('/ai/chat', {
        messages: history,
        prompt: text,
        location: 'Patna',
      });

      const assistantMsg: ChatMessage = {
        id: String(Date.now() + 1),
        role: 'assistant',
        content: response.reply || 'I would be thrilled to help coordinate this celebration for you!',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedCards: response.suggestedCards || [],
        suggestedQuestions: response.suggestedQuestions || [],
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          role: 'assistant',
          content:
            "I'm here to assist you with every celebration detail! You can reserve any verified venue or service with just a 20% token deposit on happylokam. What is your approximate guest count and budget?",
          timestamp: 'Just now',
          suggestedQuestions: [
            'Show me AC banquet halls in Patna',
            'Multi-cuisine catering rates per plate',
            'DJ with cold pyro sparklers',
          ],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col h-[90vh] max-h-[720px]">
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-600 via-rose-700 to-rose-800 text-white px-5 py-4 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-11 h-11 rounded-full bg-white/20 backdrop-blur-md border border-white/40 flex items-center justify-center text-white font-bold text-lg shadow-inner">
                S
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-rose-800 rounded-full" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base tracking-tight">Sarah AI</h3>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-rose-100">
                  Concierge
                </span>
              </div>
              <p className="text-xs text-rose-100/90 font-medium">
                Luxury Celebration Planner • happylokam
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setMessages([
                  {
                    id: 'init-reset',
                    role: 'assistant',
                    content: 'Let us start a fresh celebration blueprint! What occasion are you planning today?',
                    timestamp: 'Just now',
                    suggestedQuestions: [
                      '300-Guest Wedding in Patna',
                      'Private Party DJ & Sound',
                      'Pre-Wedding 4K Cinema shoot',
                    ],
                  },
                ]);
              }}
              title="Reset conversation"
              className="p-2 text-rose-100 hover:text-white hover:bg-white/10 rounded-full transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-rose-100 hover:text-white hover:bg-white/10 rounded-full transition-colors"
              aria-label="Close Sarah AI chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick Prompts Carousel */}
        {quickPrompts.length > 0 && (
          <div className="px-4 py-2.5 bg-rose-50/70 border-b border-rose-100/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-bold text-rose-800 shrink-0 uppercase tracking-wider">
              Ideas:
            </span>
            {quickPrompts.map((p) => (
              <button
                key={p.id}
                onClick={() => handleSendMessage(p.query)}
                className="shrink-0 px-3 py-1 bg-white hover:bg-rose-100/60 border border-rose-200/80 text-rose-900 rounded-full text-xs font-medium transition-all shadow-sm"
              >
                {p.label}
              </button>
            ))}
          </div>
        )}

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50/50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center text-xs font-bold shrink-0 mt-1 shadow-sm">
                  S
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[80%] rounded-2xl p-4 shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-rose-600 text-white rounded-tr-none'
                    : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none'
                }`}
              >
                <div className="text-sm whitespace-pre-line leading-relaxed font-normal">
                  {msg.content}
                </div>

                {/* Interactive Cards if returned */}
                {msg.suggestedCards && msg.suggestedCards.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-2.5">
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Recommended Verified Options:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {msg.suggestedCards.map((card) => (
                        <div
                          key={card.id}
                          className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex flex-col justify-between hover:border-rose-400 transition-all group"
                        >
                          <div className="flex gap-2.5">
                            <img
                              src={card.image}
                              alt={card.title}
                              className="w-14 h-14 rounded-lg object-cover shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <h5 className="font-bold text-xs text-slate-900 truncate group-hover:text-rose-600 transition-colors">
                                {card.title}
                              </h5>
                              <p className="text-[11px] text-slate-500 truncate">
                                {card.subtitle || card.category}
                              </p>
                              <p className="text-xs font-extrabold text-rose-600 mt-0.5">
                                ₹{card.price?.toLocaleString('en-IN')}{' '}
                                <span className="text-[10px] text-slate-400 font-normal">
                                  /{card.priceUnit || 'booking'}
                                </span>
                              </p>
                            </div>
                          </div>

                          <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center justify-between">
                            <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">
                              20% Deposit
                            </span>
                            <Link
                              href={`/explore?q=${encodeURIComponent(card.title)}`}
                              onClick={onClose}
                              className="text-[11px] font-bold text-rose-600 hover:text-rose-800 flex items-center gap-0.5"
                            >
                              Explore <ChevronRight className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Follow-up question chips */}
                {msg.suggestedQuestions && msg.suggestedQuestions.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap gap-1.5">
                    {msg.suggestedQuestions.map((q, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(q)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 rounded-lg text-[11px] font-medium border border-slate-200 transition-all text-left"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}

                <div
                  className={`text-[10px] mt-2 font-medium ${
                    msg.role === 'user' ? 'text-rose-100' : 'text-slate-400'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-3 items-center">
              <div className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-sm">
                S
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-3.5 shadow-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-bounce" />
                <span
                  className="w-2 h-2 rounded-full bg-rose-500 animate-bounce"
                  style={{ animationDelay: '0.15s' }}
                />
                <span
                  className="w-2 h-2 rounded-full bg-rose-500 animate-bounce"
                  style={{ animationDelay: '0.3s' }}
                />
                <span className="text-xs text-slate-500 ml-1 font-medium">
                  Sarah AI is planning your celebration...
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 bg-white border-t border-slate-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2 bg-slate-50 border border-slate-300 rounded-full px-4 py-2 focus-within:border-rose-600 focus-within:bg-white transition-all shadow-inner"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Sarah (e.g. 300-guest wedding banquet in Patna under ₹2 Lakhs...)"
              className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="w-9 h-9 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white flex items-center justify-center transition-all shrink-0 shadow-sm"
              aria-label="Send message to Sarah AI"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <p className="text-[10px] text-center text-slate-400 mt-2 font-medium">
            Lock verified venues & vendors with a 20% token deposit • Free date rescheduling available
          </p>
        </div>
      </div>
    </div>
  );
}
