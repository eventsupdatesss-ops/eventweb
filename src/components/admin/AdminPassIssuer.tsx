// src/components/admin/AdminPassIssuer.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { EventItem, VendorRegistration } from '@/types/database';
import { Ticket, CheckCircle2, Sparkles } from 'lucide-react';

export function AdminPassIssuer({
  events,
  vendors,
}: {
  events: EventItem[];
  vendors: VendorRegistration[];
}) {
  const router = useRouter();
  const [eventId, setEventId] = useState(events[0]?.id || '');
  const [vendorEmail, setVendorEmail] = useState(vendors[0]?.email || '');
  const [vendorName, setVendorName] = useState(vendors[0]?.vendor_name || '');
  const [businessName, setBusinessName] = useState(vendors[0]?.business_name || '');
  const [stallTypeName, setStallTypeName] = useState('Standard Canopy Stall');
  const [stallNumber, setStallNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function handleVendorSelect(email: string) {
    setVendorEmail(email);
    const match = vendors.find((v) => v.email === email);
    if (match) {
      setVendorName(match.vendor_name);
      setBusinessName(match.business_name);
    }
  }

  async function handleIssuePass(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/v1/admin/passes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_id: eventId,
          vendor_email: vendorEmail,
          vendor_name: vendorName || 'Vendor',
          business_name: businessName || `${vendorName || 'Vendor'} Studio`,
          stall_type_name: stallTypeName,
          stall_number: stallNumber || undefined,
          quantity: 1,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message || 'Failed to issue pass');
      setMessage(
        `Pass ${json.data?.pass_code} issued to ${vendorEmail} (Stall ${json.data?.stall_number})!`
      );
      setStallNumber('');
      router.refresh();
    } catch (err: unknown) {
      setMessage(err instanceof Error ? err.message : 'Failed to issue pass');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleIssuePass}
      className="p-5 sm:p-6 rounded-2xl bg-[#EEF1F9] border-2 border-[#0B1F5B] space-y-4"
    >
      <div className="flex items-center gap-2 text-[#0B1F5B]">
        <Ticket className="w-5 h-5 text-[#D6A63A]" />
        <h3 className="text-sm sm:text-base font-black">
          Issue Digital Stall Pass to Vendor
        </h3>
      </div>

      {message && (
        <div className="p-3 rounded-xl bg-[#FFFFFF] border border-[#0B1F5B] text-xs font-bold text-[#0B1F5B] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <label className="block space-y-1">
          <span className="text-[11px] font-bold text-[#0B1F5B]">Select Event *</span>
          <select
            required
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border-2 border-[#0B1F5B] bg-[#FFFFFF] text-xs font-bold text-[#0B1F5B]"
          >
            {events.length === 0 && <option value="">No events available</option>}
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title} ({ev.city})
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-[11px] font-bold text-[#0B1F5B]">Vendor Email *</span>
          {vendors.length > 0 ? (
            <select
              value={vendorEmail}
              onChange={(e) => handleVendorSelect(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-[#0B1F5B] bg-[#FFFFFF] text-xs font-bold text-[#0B1F5B]"
            >
              {vendors.map((v) => (
                <option key={v.id} value={v.email}>
                  {v.business_name} ({v.email})
                </option>
              ))}
            </select>
          ) : (
            <input
              type="email"
              required
              value={vendorEmail}
              onChange={(e) => setVendorEmail(e.target.value)}
              placeholder="vendor@gmail.com"
              className="w-full px-3 py-2.5 rounded-xl border-2 border-[#0B1F5B] bg-[#FFFFFF] text-xs font-bold"
            />
          )}
        </label>

        <label className="block space-y-1">
          <span className="text-[11px] font-bold text-[#0B1F5B]">Stall Tier</span>
          <input
            type="text"
            value={stallTypeName}
            onChange={(e) => setStallTypeName(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border-2 border-[#0B1F5B] bg-[#FFFFFF] text-xs font-bold"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-[11px] font-bold text-[#0B1F5B]">Stall No. (Optional)</span>
          <input
            type="text"
            value={stallNumber}
            onChange={(e) => setStallNumber(e.target.value)}
            placeholder="Auto e.g. ST-01"
            className="w-full px-3 py-2.5 rounded-xl border-2 border-[#0B1F5B] bg-[#FFFFFF] text-xs font-bold"
          />
        </label>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading || !eventId || !vendorEmail}
            className="w-full py-2.5 px-4 rounded-xl bg-[#0B1F5B] hover:bg-[#D6A63A] text-[#FFFFFF] hover:text-[#0B1F5B] border-2 border-[#0B1F5B] text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {loading ? 'Issuing...' : 'Issue Pass'}
          </button>
        </div>
      </div>
    </form>
  );
}
