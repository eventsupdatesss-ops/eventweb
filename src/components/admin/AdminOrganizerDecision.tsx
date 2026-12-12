// src/components/admin/AdminOrganizerDecision.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, X, Loader2 } from 'lucide-react';

export function AdminOrganizerDecision({
  organizerId,
  currentStatus,
}: {
  organizerId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDecision(decision: 'verified' | 'rejected') {
    setLoading(true);
    try {
      await fetch(`/api/v1/admin/organizers/${organizerId}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision }),
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {currentStatus !== 'verified' && (
        <button
          type="button"
          onClick={() => handleDecision('verified')}
          disabled={loading}
          className="px-3 py-1.5 btn-gold-silk font-black text-[11px] rounded-full flex items-center gap-1 cursor-pointer disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
          Approve
        </button>
      )}

      {currentStatus !== 'rejected' && (
        <button
          type="button"
          onClick={() => handleDecision('rejected')}
          disabled={loading}
          className="px-3 py-1.5 bg-red-500/15 hover:bg-red-500/30 text-red-200 border border-red-400/40 font-bold text-[11px] rounded-full flex items-center gap-1 cursor-pointer disabled:opacity-50"
        >
          <X className="w-3 h-3" />
          Decline
        </button>
      )}
    </div>
  );
}

