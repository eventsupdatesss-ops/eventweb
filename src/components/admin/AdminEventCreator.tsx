// src/components/admin/AdminEventCreator.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarPlus, Plus, Trash2, CheckCircle2, AlertCircle, Upload, Image as ImageIcon } from 'lucide-react';

const EVENT_CATEGORIES = [
  'College Cultural Fest',
  'Apartment Community Carnival',
  'Tech Park & Corporate Pop-Up',
  'Weekend Flea Market',
  'Lifestyle & Fashion Expo',
  'Food & Artisan Bazaar',
];

export function AdminEventCreator() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(EVENT_CATEGORIES[0]);
  const [venueName, setVenueName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Chennai');
  const [venueMapUrl, setVenueMapUrl] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [totalStalls, setTotalStalls] = useState('25');
  const [posterUrl, setPosterUrl] = useState('');
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [description, setDescription] = useState('');
  const [stalls, setStalls] = useState([
    { name: 'Standard Canopy Stall (6x6 ft)', total_capacity: '15', price_rupees: '3500' },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function addStall() {
    setStalls((prev) => [
      ...prev,
      { name: 'Premium Stall (10x10 ft)', total_capacity: '10', price_rupees: '6000' },
    ]);
  }

  function removeStall(idx: number) {
    setStalls((prev) => prev.filter((_, i) => i !== idx));
  }

  function updateStall(idx: number, field: 'name' | 'total_capacity' | 'price_rupees', value: string) {
    setStalls((prev) => prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s)));
  }

  async function handlePosterUpload(file: File | undefined) {
    if (!file) return;
    setUploadingPoster(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/v1/uploads/poster', { method: 'POST', body: formData });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error?.message || 'Poster upload failed');
      setPosterUrl(payload.data.url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Poster upload failed');
    } finally {
      setUploadingPoster(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setMessage(null);

    try {
      const res = await fetch('/api/v1/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          event_category: category,
          venue_name: venueName,
          address,
          city,
          state: 'Tamil Nadu',
          venue_map_url: venueMapUrl || undefined,
          poster_url: posterUrl || undefined,
          starts_at: startsAt,
          ends_at: endsAt,
          total_stalls: Number(totalStalls) || 20,
          description: description || `${title} at ${venueName}, ${city}`,
          stall_types: stalls.map((s) => ({
            name: s.name,
            vendor_category: 'All Categories',
            total_capacity: Number(s.total_capacity) || 10,
            price_rupees: Number(s.price_rupees) || 0,
          })),
        }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error?.message || 'Failed to post event');

      setMessage('Event published live! Vendors can now apply.');
      setTitle('');
      setVenueName('');
      setAddress('');
      setVenueMapUrl('');
      setPosterUrl('');
      setDescription('');
      setOpen(false);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to post event');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {message && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
            <span>{message}</span>
          </div>
        )}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="ml-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-full btn-gold-silk text-xs font-black cursor-pointer"
        >
          <CalendarPlus className="w-4 h-4" />
          {open ? 'Close Event Form' : 'Post New Event'}
        </button>
      </div>

      {open && (
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 rounded-2xl silk-glass-soft space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-400/40 text-red-200 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Event Title *</span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Anna Nagar Weekend Flea"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/80 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Category *</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
              >
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-[#07143D]">
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Venue Name *</span>
              <input
                type="text"
                required
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                placeholder="e.g. Tower Park Grounds"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/80 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Full Address *</span>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, Area, Landmark"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/80 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">City *</span>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/80 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Total Stalls *</span>
              <input
                type="number"
                min="1"
                required
                value={totalStalls}
                onChange={(e) => setTotalStalls(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/80 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-bold focus:outline-none focus:border-[#DDB24A]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Starts At *</span>
              <input
                type="datetime-local"
                required
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/80 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A] [color-scheme:dark]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Ends At *</span>
              <input
                type="datetime-local"
                required
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/80 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A] [color-scheme:dark]"
              />
            </label>

            <label className="sm:col-span-2 block space-y-1">
              <span className="text-xs font-bold text-[#DDB24A]">Google Maps Link (Auto-generated if empty)</span>
              <input
                type="url"
                value={venueMapUrl}
                onChange={(e) => setVenueMapUrl(e.target.value)}
                placeholder="https://maps.google.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/80 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
              />
            </label>

            <div className="sm:col-span-2 p-4 rounded-xl bg-[#040A1E]/60 border border-[#DDB24A]/30 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#DDB24A] flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4" />
                  Event Poster Image (Shows on Events Page)
                </span>
                {posterUrl && (
                  <button
                    type="button"
                    onClick={() => setPosterUrl('')}
                    className="text-[11px] font-bold text-red-300 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
              {posterUrl && (
                <img
                  src={posterUrl}
                  alt="Event poster preview"
                  className="w-full h-44 object-cover rounded-xl border border-[#DDB24A]/35"
                />
              )}
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full btn-gold-silk text-xs font-black cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingPoster ? 'Uploading Poster...' : posterUrl ? 'Change Poster' : 'Upload Poster Image'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handlePosterUpload(e.target.files?.[0])}
                />
              </label>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#DDB24A]/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#FFFFFF]">Stall Tiers</span>
              <button
                type="button"
                onClick={addStall}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full btn-gold-silk text-[11px] font-black cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Tier
              </button>
            </div>
            {stalls.map((st, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                <input
                  type="text"
                  required
                  value={st.name}
                  onChange={(e) => updateStall(idx, 'name', e.target.value)}
                  placeholder="Stall Name"
                  className="sm:col-span-5 px-3 py-2 rounded-lg bg-[#040A1E]/80 border border-[#DDB24A]/30 text-[#FFFFFF] text-xs font-semibold"
                />
                <input
                  type="number"
                  min="1"
                  required
                  value={st.total_capacity}
                  onChange={(e) => updateStall(idx, 'total_capacity', e.target.value)}
                  placeholder="Qty"
                  className="sm:col-span-3 px-3 py-2 rounded-lg bg-[#040A1E]/80 border border-[#DDB24A]/30 text-[#FFFFFF] text-xs font-bold"
                />
                <input
                  type="number"
                  min="0"
                  required
                  value={st.price_rupees}
                  onChange={(e) => updateStall(idx, 'price_rupees', e.target.value)}
                  placeholder="INR"
                  className="sm:col-span-3 px-3 py-2 rounded-lg bg-[#040A1E]/80 border border-[#DDB24A]/30 text-[#FFFFFF] text-xs font-bold"
                />
                <div className="sm:col-span-1 flex justify-end">
                  {stalls.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeStall(idx)}
                      className="p-2 rounded-lg bg-red-500/15 text-red-200 border border-red-400/40 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={submitting || uploadingPoster}
            className="px-6 py-3 rounded-full btn-gold-silk text-xs font-black cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'Publishing...' : 'Publish Event Live'}
          </button>
        </form>
      )}
    </div>
  );
}

