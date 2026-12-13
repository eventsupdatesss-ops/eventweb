// src/components/admin/AdminOrganizerManagerModal.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { OrganizerAccountRecord } from '@/services/dataService';
import { Plus, Pencil, Save, Loader2, AlertCircle } from 'lucide-react';
import { ModalOverlay } from '@/components/ui/ModalOverlay';

export function AdminOrganizerManagerModal({
  organizer,
}: {
  organizer?: OrganizerAccountRecord;
}) {
  const router = useRouter();
  const isEdit = Boolean(organizer);
  const [open, setOpen] = useState(false);

  const [orgName, setOrgName] = useState(organizer?.organization_name || '');
  const [contactPerson, setContactPerson] = useState(organizer?.contact_person || '');
  const [email, setEmail] = useState(organizer?.email || '');
  const [contactPhone, setContactPhone] = useState(organizer?.contact_phone || '');
  const [primaryLocation, setPrimaryLocation] = useState(organizer?.primary_location || '');
  const [address, setAddress] = useState(organizer?.address || '');
  const [city, setCity] = useState(organizer?.city || 'Chennai');
  const [stateName, setStateName] = useState(organizer?.state || 'Tamil Nadu');
  const [pincode, setPincode] = useState(organizer?.pincode || '');
  const [venueMapUrl, setVenueMapUrl] = useState(organizer?.venue_map_url || '');
  const [status, setStatus] = useState<'verified' | 'pending_review' | 'rejected'>(
    organizer?.verification_status || 'verified'
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openModal() {
    if (organizer) {
      setOrgName(organizer.organization_name);
      setContactPerson(organizer.contact_person);
      setEmail(organizer.email || '');
      setContactPhone(organizer.contact_phone || '');
      setPrimaryLocation(organizer.primary_location || '');
      setAddress(organizer.address || '');
      setCity(organizer.city || 'Chennai');
      setStateName(organizer.state || 'Tamil Nadu');
      setPincode(organizer.pincode || '');
      setVenueMapUrl(organizer.venue_map_url || '');
      setStatus(organizer.verification_status);
    }
    setError(null);
    setOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const endpoint = isEdit
        ? `/api/v1/admin/organizers/${organizer!.id}`
        : '/api/v1/admin/organizers';
      const res = await fetch(endpoint, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organization_name: orgName,
          contact_person: contactPerson,
          email,
          contact_phone: contactPhone,
          primary_location: primaryLocation,
          address,
          city,
          state: stateName,
          pincode,
          venue_map_url: venueMapUrl || null,
          verification_status: status,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message || 'Failed to save organizer');
      setOpen(false);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save organizer');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className={
          isEdit
            ? 'px-3 py-1.5 rounded-full silk-glass-soft hover:border-[#DDB24A] text-[11px] font-bold text-[#F7E3A8] inline-flex items-center gap-1 cursor-pointer'
            : 'px-4 py-2 rounded-full btn-gold-silk text-xs font-black inline-flex items-center gap-1.5 cursor-pointer'
        }
      >
        {isEdit ? <Pencil className="w-3 h-3" /> : <Plus className="w-3.5 h-3.5" />}
        {isEdit ? 'Edit' : 'Add Organizer'}
      </button>

      <ModalOverlay
        open={open}
        onClose={() => setOpen(false)}
        title={isEdit ? 'Edit Organizer Details' : 'Add New Organizer'}
      >
        {error && (
          <div className="p-3 rounded-xl bg-red-500/15 border border-red-400/40 text-red-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">Organization Name *</span>
                  <input
                    type="text"
                    required
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">Contact Person *</span>
                  <input
                    type="text"
                    required
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">Email *</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">Mobile Number</span>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="98722222222"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] placeholder-[#7D8BB2] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">Primary Venue / Location</span>
                  <input
                    type="text"
                    value={primaryLocation}
                    onChange={(e) => setPrimaryLocation(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">Status</span>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as 'verified' | 'pending_review' | 'rejected')
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/90 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
                  >
                    <option value="verified" className="bg-[#07143D]">Verified</option>
                    <option value="pending_review" className="bg-[#07143D]">Pending Review</option>
                    <option value="rejected" className="bg-[#07143D]">Rejected</option>
                  </select>
                </label>

                <label className="sm:col-span-2 block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">Full Venue Address</span>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">City</span>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">Pincode</span>
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <label className="sm:col-span-2 block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">Google Maps Link</span>
                  <input
                    type="url"
                    value={venueMapUrl}
                    onChange={(e) => setVenueMapUrl(e.target.value)}
                    placeholder="https://maps.google.com/..."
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
                {isEdit ? 'Save Organizer Changes' : 'Add Organizer'}
              </button>
        </form>
      </ModalOverlay>
    </>
  );
}

