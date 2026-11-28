'use client';

import React from 'react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

interface LottieLoaderProps {
  message?: string;
  size?: number;
  fullScreen?: boolean;
}

export default function LottieLoader({
  message = 'Loading celebrations...',
  size = 200,
  fullScreen = false,
}: LottieLoaderProps) {
  const content = (
    <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
      <div style={{ width: size, height: size }} className="relative flex items-center justify-center">
        <DotLottieReact
          src="https://lottie.host/abfdc7dc-4dd9-4ebf-92e6-d09d1c872d91/vq5G2El6Hk.lottie"
          loop
          autoplay
        />
      </div>
      {message && (
        <p className="mt-3 text-sm font-extrabold text-rose-600 tracking-wider uppercase animate-pulse">
          {message}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/95 backdrop-blur-md">
        {content}
      </div>
    );
  }

  return content;
}
