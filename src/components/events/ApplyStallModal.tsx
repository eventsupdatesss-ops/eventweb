// src/components/events/ApplyStallModal.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { EventStallType } from '@/types/database';
import { formatPaiseToINR } from '@/lib/utils';
import { Store, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { ModalOverlay } from '@/components/ui/ModalOverlay';

export function ApplyStallModal({
  eventId,
  eventTitle,
  stallTypes,
  availableCount,
}: {
  eventId: string;
  eventTitle?: string;
  stallTypes: EventStallType[];
  availableCount?: number;
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedStallId, setSelectedStallId] = useState(stallTypes[0]?.id || '');
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const selectedStall = stallTypes.find((s) => s.id === selectedStallId) || stallTypes[0];
  const totalPaise = selectedStall ? selectedStall.price_paise * quantity : 0;
  const maxQty = Math.max(1, selectedStall?.available_capacity || availableCount || 5);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/v1/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId,
          stallTypeId: selectedStall?.id || null,
          quantity: Number(quantity),
          message,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error?.message || 'Failed to submit stall booking');
      }

      setSuccess(true);
      setTimeout(() => {
        setIsOpen(false);
        router.push('/vendor');
        router.refresh();
      }, 1200);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit stall booking');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setIsOpen(true);
          setSuccess(false);
          setError(null);
        }}
        className="w-full py-3.5 px-5 btn-gold-silk font-black text-xs sm:text-sm rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer"
      >
        <Store className="w-4 h-4" />
        Book Stall
      </button>

      <ModalOverlay
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title={success ? 'Booking Confirmed' : eventTitle || 'Book Stall Space'}
        maxWidthClass="max-w-lg"
      >
        {success ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-12 h-12 rounded-full btn-gold-silk flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7 text-[#02040A]" />
            </div>
            <h3 className="text-lg font-black text-[#FFFFFF]">Stall Booking Submitted!</h3>
            <p className="text-xs text-[#C8D3EE] leading-relaxed max-w-sm mx-auto">
              Your stall booking has been sent to Event.updates Admin. Track your pass in your Vendor Dashboard.
            </p>
          </div>
        ) : (
          <>
            {error && (
              <div className="p-3 bg-red-500/15 border border-red-400/40 text-red-200 text-xs rounded-xl flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                  {stallTypes.length > 0 ? (
                    <div>
                      <label className="block text-xs font-bold text-[#DDB24A] mb-1.5">
                        Stall Category
                      </label>
                      <select
                        value={selectedStall?.id || ''}
                        onChange={(e) => setSelectedStallId(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#040A1E]/85 border border-[#DDB24A]/35 rounded-xl text-xs font-semibold text-[#FFFFFF] focus:outline-none focus:border-[#DDB24A]"
                      >
                        {stallTypes.map((stall) => (
                          <option key={stall.id} value={stall.id} className="bg-[#07143D] text-[#FFFFFF]">
                            {stall.name} ({formatPaiseToINR(stall.price_paise)}) · {stall.available_capacity ?? stall.total_capacity} available
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/30 text-xs font-bold text-[#F7E3A8]">
                      Standard Event Stall Space
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-[#DDB24A] mb-1.5">
                      Number of Stalls
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        min="1"
                        max={maxQty}
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-24 px-3 py-2 bg-[#040A1E]/80 border border-[#DDB24A]/35 rounded-xl text-xs font-bold text-center text-[#FFFFFF] focus:outline-none focus:border-[#DDB24A]"
                      />
                      {totalPaise > 0 && (
                        <span className="text-xs text-[#C8D3EE]">
                          Total: <strong className="text-[#DDB24A]">{formatPaiseToINR(totalPaise)}</strong>
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#DDB24A] mb-1.5">
                      Products You Will Sell
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Describe the products you plan to exhibit..."
                      className="w-full px-3.5 py-2.5 bg-[#040A1E]/80 border border-[#DDB24A]/35 rounded-xl text-xs text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 btn-gold-silk font-black text-xs rounded-full transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Booking...
                      </>
                    ) : (
                      'Confirm Stall Booking'
                    )}
                  </button>
            </form>
          </>
        )}
      </ModalOverlay>
    </>
  );
}
