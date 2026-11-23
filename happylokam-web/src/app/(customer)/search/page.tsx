'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ExplorePage from '../explore/page';

function SearchPageContent() {
  const searchParams = useSearchParams();
  const q = searchParams.get('q') || searchParams.get('query') || '';
  const location = searchParams.get('location') || searchParams.get('city') || '';
  const category = searchParams.get('category') || 'All';

  return <ExplorePage initialQuery={q} initialLocation={location} initialCategory={category} />;
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 font-bold">Loading search results...</div>}>
      <SearchPageContent />
    </Suspense>
  );
}
