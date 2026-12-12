// src/components/refunds/RefundForm.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Booking } from '@/types/database';
import { RotateCcw, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { formatPaiseToINR } from '@/lib/utils';

export function RefundForm({ bookings }: { bookings: Booking[] }) {
  const router = useRouter();
  const [selectedBookingId, setSelectedBookingId] = useState(bookings[0]?.id || '');
  const [reason, setReason] = useState('Medical emergency / Unforeseen circumstance');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBookingId) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/v1/refunds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: selectedBookingId,
          reason,
          requestedBy: '00000000-0000-0000-0000-000000000003',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Failed to submit refund request');

      setSuccess(true);
      setTimeout(() => router.refresh(), 1000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (bookings.length === 0) {
    return (
      <div className="p-5 silk-glass-card rounded-2xl text-xs text-[#B8C4E0] text-center">
        No eligible confirmed bookings found to request a refund for.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="silk-glass-card rounded-3xl p-6 space-y-4">
      <h3 className="font-bold text-sm text-[#FFFFFF] flex items-center gap-2 border-b border-[#DDB24A]/25 pb-3">
        <RotateCcw className="w-4 h-4 text-[#DDB24A]" />
        Submit Cancellation / Refund Request
      </h3>

      {success && (
        <div className="p-3 bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
          <span>Refund request submitted to platform admin for policy review.</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-500/15 border border-red-400/40 text-red-200 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-[#DDB24A] mb-1.5">
          Select Confirmed Booking
        </label>
        <select
          value={selectedBookingId}
          onChange={(e) => setSelectedBookingId(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-[#040A1E]/85 border border-[#DDB24A]/35 rounded-xl text-xs font-medium text-[#FFFFFF] focus:outline-none focus:border-[#DDB24A]"
        >
          {bookings.map((b) => (
            <option key={b.id} value={b.id} className="bg-[#07143D] text-[#FFFFFF]">
              {b.event?.title} - {b.stall_type?.name} ({formatPaiseToINR(b.total_amount_paise)})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#DDB24A] mb-1.5">
          Reason for Cancellation
        </label>
        <select
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-[#040A1E]/85 border border-[#DDB24A]/35 rounded-xl text-xs font-medium text-[#FFFFFF] focus:outline-none focus:border-[#DDB24A]"
        >
          <option value="Medical emergency / Unforeseen circumstance" className="bg-[#07143D] text-[#FFFFFF]">
            Medical emergency / Unforeseen circumstance
          </option>
          <option value="Inventory shortage or supply issue" className="bg-[#07143D] text-[#FFFFFF]">
            Inventory shortage or supply issue
          </option>
          <option value="Event date conflict with another exhibition" className="bg-[#07143D] text-[#FFFFFF]">
            Event date conflict with another exhibition
          </option>
          <option value="Duplicate booking submitted by mistake" className="bg-[#07143D] text-[#FFFFFF]">
            Duplicate booking submitted by mistake
          </option>
        </select>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 btn-gold-silk font-black text-xs rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Refund Request for Review'}
      </button>
    </form>
  );
}
