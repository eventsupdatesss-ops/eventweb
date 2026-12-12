// src/components/admin/AdminVendorDecision.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, X, Loader2 } from 'lucide-react';

export function AdminVendorDecision({
  registrationId,
  currentStatus,
}: {
  registrationId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDecision(decision: 'verified' | 'rejected') {
    setLoading(true);
    try {
      await fetch(`/api/v1/admin/vendors/${registrationId}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision,
          reason:
            decision === 'verified'
              ? 'Aadhaar, shop location, and product catalog verified'
              : 'Incomplete or unclear verification documentation',
        }),
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {currentStatus !== 'verified' && (
        <button
          onClick={() => handleDecision('verified')}
          disabled={loading}
          className="px-4 py-2 btn-gold-silk font-black text-xs rounded-full flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
          Verify Vendor
        </button>
      )}

      {currentStatus !== 'rejected' && (
        <button
          onClick={() => handleDecision('rejected')}
          disabled={loading}
          className="px-4 py-2 bg-red-500/15 hover:bg-red-500/30 text-red-200 border border-red-400/40 font-bold text-xs rounded-full flex items-center gap-1 cursor-pointer disabled:opacity-50 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
          Decline
        </button>
      )}
    </div>
  );
}

