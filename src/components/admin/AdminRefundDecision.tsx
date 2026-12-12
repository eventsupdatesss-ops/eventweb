// src/components/admin/AdminRefundDecision.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Loader2 } from 'lucide-react';

export function AdminRefundDecision({
  refundId,
  currentStatus,
}: {
  refundId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  if (currentStatus !== 'requested' && currentStatus !== 'under_review') {
    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
          currentStatus === 'succeeded' || currentStatus === 'approved'
            ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
            : 'bg-red-500/20 text-red-200 border border-red-400/40'
        }`}
      >
        {currentStatus}
      </span>
    );
  }

  async function handleDecision(decision: 'approved' | 'rejected') {
    setLoading(true);
    try {
      await fetch(`/api/v1/admin/refunds/${refundId}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision,
          reason: decision === 'approved' ? 'Eligible per 7-day cancellation policy' : 'Policy ineligible',
        }),
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => handleDecision('approved')}
        disabled={loading}
        className="px-4 py-2 btn-gold-silk font-black text-xs rounded-full flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all"
      >
        {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
        Authorize Refund
      </button>

      <button
        onClick={() => handleDecision('rejected')}
        disabled={loading}
        className="px-4 py-2 bg-red-500/15 border border-red-400/40 text-red-200 hover:bg-red-500/30 text-xs font-bold rounded-full cursor-pointer disabled:opacity-50 transition-colors"
      >
        Decline
      </button>
    </div>
  );
}
