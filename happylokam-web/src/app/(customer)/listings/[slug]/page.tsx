'use client';

import React, { Suspense } from 'react';
import { useParams } from 'next/navigation';
import ItemDetailView from '@/components/ItemDetailView';

export default function VenueDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#070b14] text-white flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ItemDetailView overrideId={slug} />
    </Suspense>
  );
}
