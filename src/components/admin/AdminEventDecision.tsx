// src/components/admin/AdminEventDecision.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Loader2 } from 'lucide-react';

export function AdminEventDecision({
  eventId,
  currentStatus,
}: {
  eventId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDecision(decision: 'approved' | 'rejected') {
    setLoading(true);
    try {
      await fetch(`/api/v1/admin/events/${eventId}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision,
          reason: decision === 'approved' ? 'Verified organizer credentials & terms' : 'Incomplete documentation',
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
        Approve &amp; Publish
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
