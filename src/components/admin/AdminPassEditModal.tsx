// src/components/admin/AdminPassEditModal.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { OrganizerEventRecord, StallPassRecord } from '@/services/dataService';
import { Pencil, Save, Loader2, AlertCircle } from 'lucide-react';
import { ModalOverlay } from '@/components/ui/ModalOverlay';

export function AdminPassEditModal({
  pass,
  events,
}: {
  pass: StallPassRecord;
  events: OrganizerEventRecord[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const [eventId, setEventId] = useState(pass.event_id);
  const [businessName, setBusinessName] = useState(pass.business_name);
  const [vendorName, setVendorName] = useState(pass.vendor_name);
  const [vendorEmail, setVendorEmail] = useState(pass.vendor_email);
  const [vendorPhone, setVendorPhone] = useState(pass.vendor_phone || '');
  const [stallNumber, setStallNumber] = useState(pass.stall_number || '');
  const [stallTypeName, setStallTypeName] = useState(pass.stall_type_name);
  const [quantity, setQuantity] = useState(String(pass.quantity || 1));
  const [priceRupees, setPriceRupees] = useState(
    String(Math.round((pass.amount_paise || 0) / 100))
  );
  const [venueMapUrl, setVenueMapUrl] = useState(pass.venue_map_url || '');
  const [passStatus, setPassStatus] = useState<'issued' | 'pending_approval' | 'revoked'>(
    pass.pass_status
  );
  const [message, setMessage] = useState(pass.message || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openModal() {
    setEventId(pass.event_id);
    setBusinessName(pass.business_name);
    setVendorName(pass.vendor_name);
    setVendorEmail(pass.vendor_email);
    setVendorPhone(pass.vendor_phone || '');
    setStallNumber(pass.stall_number || '');
    setStallTypeName(pass.stall_type_name);
    setQuantity(String(pass.quantity || 1));
    setPriceRupees(String(Math.round((pass.amount_paise || 0) / 100)));
    setVenueMapUrl(pass.venue_map_url || '');
    setPassStatus(pass.pass_status);
    setMessage(pass.message || '');
    setError(null);
    setOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/admin/passes/${pass.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_id: eventId,
          business_name: businessName,
          vendor_name: vendorName,
          vendor_email: vendorEmail,
          vendor_phone: vendorPhone || null,
          stall_number: stallNumber || null,
          stall_type_name: stallTypeName,
          quantity: Number(quantity) || 1,
          amount_paise: Math.max(0, Math.round(Number(priceRupees || 0) * 100)),
          venue_map_url: venueMapUrl || null,
          pass_status: passStatus,
          message: message || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message || 'Failed to update pass');
      setOpen(false);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update pass');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="px-3 py-1 rounded-full silk-glass-soft hover:border-[#DDB24A] text-[11px] font-bold text-[#F7E3A8] inline-flex items-center gap-1 cursor-pointer"
      >
        <Pencil className="w-3 h-3" />
        Edit
      </button>

      <ModalOverlay
        open={open}
        onClose={() => setOpen(false)}
        title={`Edit Pass · ${pass.pass_code}`}
      >
        {error && (
          <div className="p-3 rounded-xl bg-red-500/15 border border-red-400/40 text-red-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="sm:col-span-2 block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Assigned Event *</span>
              <select
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/90 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
              >
                {!events.some((ev) => ev.id === pass.event_id) && (
                  <option value={pass.event_id} className="bg-[#07143D]">
                    {pass.event_title} ({pass.venue_name})
                  </option>
                )}
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id} className="bg-[#07143D]">
                    {ev.title} · {ev.venue_name}, {ev.city}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Brand / Business Name *</span>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Vendor Name *</span>
              <input
                type="text"
                required
                value={vendorName}
                onChange={(e) => setVendorName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Vendor Email *</span>
              <input
                type="email"
                required
                value={vendorEmail}
                onChange={(e) => setVendorEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Vendor Phone</span>
              <input
                type="tel"
                value={vendorPhone}
                onChange={(e) => setVendorPhone(e.target.value)}
                placeholder="98722222222"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] placeholder-[#7D8BB2] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Stall Number</span>
              <input
                type="text"
                value={stallNumber}
                onChange={(e) => setStallNumber(e.target.value)}
                placeholder="e.g. ST-01"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] placeholder-[#7D8BB2] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Stall Category *</span>
              <input
                type="text"
                required
                value={stallTypeName}
                onChange={(e) => setStallTypeName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Quantity *</span>
              <input
                type="number"
                min="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-bold focus:outline-none focus:border-[#DDB24A]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Amount (INR)</span>
              <input
                type="number"
                min="0"
                value={priceRupees}
                onChange={(e) => setPriceRupees(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-bold focus:outline-none focus:border-[#DDB24A]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Pass Status</span>
              <select
                value={passStatus}
                onChange={(e) =>
                  setPassStatus(
                    e.target.value as 'issued' | 'pending_approval' | 'revoked'
                  )
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/90 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
              >
                <option value="issued" className="bg-[#07143D]">Issued (Active)</option>
                <option value="pending_approval" className="bg-[#07143D]">Pending Approval</option>
                <option value="revoked" className="bg-[#07143D]">Revoked</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Venue Google Maps Link</span>
              <input
                type="url"
                value={venueMapUrl}
                onChange={(e) => setVenueMapUrl(e.target.value)}
                placeholder="https://maps.google.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] placeholder-[#7D8BB2] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
              />
            </label>

            <label className="sm:col-span-2 block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Products / Notes</span>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-full btn-gold-silk text-xs font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Pass Changes
          </button>
        </form>
      </ModalOverlay>
    </>
  );
}

