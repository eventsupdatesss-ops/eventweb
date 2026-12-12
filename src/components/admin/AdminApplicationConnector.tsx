// src/components/admin/AdminApplicationConnector.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { OrganizerEventRecord, StallPassRecord } from '@/services/dataService';
import { CheckCircle2, XCircle, Link2, Loader2 } from 'lucide-react';

export function AdminApplicationConnector({
  pass,
  events,
}: {
  pass: StallPassRecord;
  events: OrganizerEventRecord[];
}) {
  const router = useRouter();
  const [selectedEventId, setSelectedEventId] = useState(pass.event_id);
  const [stallNumber, setStallNumber] = useState(pass.stall_number || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAction(decision: 'approved' | 'rejected') {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/admin/passes/${pass.id}/connect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision,
          event_id: selectedEventId,
          stall_number: stallNumber || undefined,
        }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error?.message || 'Action failed');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2.5 w-full lg:w-auto lg:min-w-[320px]">
      {error && (
        <div className="text-[11px] font-bold text-red-300 bg-red-500/15 border border-red-400/40 rounded-lg px-2.5 py-1.5">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <select
          value={selectedEventId}
          onChange={(e) => setSelectedEventId(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-xs font-semibold text-[#FFFFFF] focus:outline-none focus:border-[#DDB24A]"
        >
          {events.map((ev) => {
            const avail = Math.max(0, (ev.total_stalls || 0) - (ev.booked_stalls || 0));
            return (
              <option key={ev.id} value={ev.id} className="bg-[#07143D]">
                {ev.title} ({avail} left)
              </option>
            );
          })}
        </select>

        <input
          type="text"
          value={stallNumber}
          onChange={(e) => setStallNumber(e.target.value)}
          placeholder="Stall # (e.g. ST-01)"
          className="px-3 py-2 rounded-xl bg-[#040A1E]/80 border border-[#DDB24A]/35 text-xs font-semibold text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={loading}
          onClick={() => handleAction('approved')}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full btn-gold-silk text-xs font-black cursor-pointer disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Link2 className="w-3.5 h-3.5" />}
          Connect &amp; Issue Pass
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={() => handleAction('rejected')}
          className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-full bg-red-500/15 hover:bg-red-500/30 text-red-200 border border-red-400/40 text-xs font-bold cursor-pointer disabled:opacity-50"
        >
          <XCircle className="w-3.5 h-3.5" />
          Decline
        </button>
      </div>
    </div>
  );
}

