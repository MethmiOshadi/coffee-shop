'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function QRScanContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tableOrBanner = searchParams.get('location') || 'drive-thru-banner';

  useEffect(() => {
    localStorage.setItem('brew_order_type', 'Drive-Thru QR');
    localStorage.setItem('brew_qr_location', tableOrBanner);
    router.replace('/');
  }, [router, tableOrBanner]);

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#30251E] flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-white border border-[#E9E0D5] rounded-[28px] p-8 sm:p-12 shadow-sm max-w-md w-full space-y-4">
        <span className="mx-auto flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-[#30251E] shadow-md">
          <img
            src="/images/logo.png"
            alt="ELEPHANTREK logo"
            className="h-full w-full object-cover"
          />
        </span>
        <h1 className="text-xl font-extrabold tracking-tight">Connecting to ELEPHANTREK...</h1>
        <p className="text-xs text-[#77695C] leading-relaxed">
          Loading your drive-thru express menu. You can pick up your fresh brew as soon as you arrive at the shop!
        </p>
        <div className="pt-2">
          <div className="w-6 h-6 border-2 border-[#A17B50] border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </div>
    </div>
  );
}

export default function QRScanLandingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F5EF] text-[#30251E] flex items-center justify-center p-6">
          <div className="w-6 h-6 border-2 border-[#A17B50] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <QRScanContent />
    </Suspense>
  );
}