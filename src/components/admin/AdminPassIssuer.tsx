// src/components/admin/AdminPassIssuer.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { VendorRegistration } from '@/types/database';
import type { OrganizerEventRecord } from '@/services/dataService';
import { Ticket, CheckCircle2, Sparkles } from 'lucide-react';

export function AdminPassIssuer({
  events,
  vendors,
}: {
  events: OrganizerEventRecord[];
  vendors: VendorRegistration[];
}) {
  const router = useRouter();
  const availableEvents = events.filter(
    (e) => (e.total_stalls || 0) - (e.booked_stalls || 0) > 0
  );
  const [eventId, setEventId] = useState(availableEvents[0]?.id || events[0]?.id || '');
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
      className="p-5 sm:p-6 rounded-2xl silk-glass-soft space-y-4"
    >
      <div className="flex items-center gap-2 text-[#FFFFFF]">
        <Ticket className="w-5 h-5 text-[#DDB24A]" />
        <h3 className="text-sm sm:text-base font-black">
          Add Vendor to Event (Based on Availability)
        </h3>
      </div>

      {message && (
        <div className="p-3 rounded-xl bg-[#040A1E]/80 border border-[#DDB24A]/35 text-xs font-bold text-[#F7E3A8] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <label className="block space-y-1">
          <span className="text-[11px] font-bold text-[#DDB24A]">Select Event *</span>
          <select
            required
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-[#DDB24A]/35 bg-[#040A1E]/85 text-xs font-bold text-[#FFFFFF] focus:outline-none focus:border-[#DDB24A]"
          >
            {events.length === 0 && <option value="" className="bg-[#07143D]">No events available</option>}
            {events.map((ev) => {
              const avail = Math.max(0, (ev.total_stalls || 0) - (ev.booked_stalls || 0));
              return (
                <option
                  key={ev.id}
                  value={ev.id}
                  disabled={avail === 0}
                  className="bg-[#07143D] text-[#FFFFFF]"
                >
                  {ev.title} ({ev.city}) · {avail}/{ev.total_stalls} left
                </option>
              );
            })}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-[11px] font-bold text-[#DDB24A]">Vendor Email *</span>
          {vendors.length > 0 ? (
            <select
              value={vendorEmail}
              onChange={(e) => handleVendorSelect(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#DDB24A]/35 bg-[#040A1E]/85 text-xs font-bold text-[#FFFFFF] focus:outline-none focus:border-[#DDB24A]"
            >
              {vendors.map((v) => (
                <option key={v.id} value={v.email} className="bg-[#07143D] text-[#FFFFFF]">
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
              className="w-full px-3 py-2.5 rounded-xl border border-[#DDB24A]/35 bg-[#040A1E]/80 text-xs font-bold text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
            />
          )}
        </label>

        <label className="block space-y-1">
          <span className="text-[11px] font-bold text-[#DDB24A]">Stall Tier</span>
          <input
            type="text"
            value={stallTypeName}
            onChange={(e) => setStallTypeName(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-[#DDB24A]/35 bg-[#040A1E]/80 text-xs font-bold text-[#FFFFFF] focus:outline-none focus:border-[#DDB24A]"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-[11px] font-bold text-[#DDB24A]">Stall No. (Optional)</span>
          <input
            type="text"
            value={stallNumber}
            onChange={(e) => setStallNumber(e.target.value)}
            placeholder="Auto e.g. ST-01"
            className="w-full px-3 py-2.5 rounded-xl border border-[#DDB24A]/35 bg-[#040A1E]/80 text-xs font-bold text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
          />
        </label>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading || !eventId || !vendorEmail}
            className="w-full py-2.5 px-4 rounded-full btn-gold-silk text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {loading ? 'Issuing...' : 'Issue Pass'}
          </button>
        </div>
      </div>
    </form>
  );
}
