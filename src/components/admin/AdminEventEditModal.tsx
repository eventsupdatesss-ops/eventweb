// src/components/admin/AdminEventEditModal.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { OrganizerEventRecord } from '@/services/dataService';
import { Pencil, Save, Loader2, Upload, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { ModalOverlay } from '@/components/ui/ModalOverlay';

const EVENT_CATEGORIES = [
  'College Cultural Fest',
  'Apartment Community Carnival',
  'Tech Park & Corporate Pop-Up',
  'Weekend Flea Market',
  'Lifestyle & Fashion Expo',
  'Food & Artisan Bazaar',
];

function toDatetimeLocal(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function AdminEventEditModal({ event }: { event: OrganizerEventRecord }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState(event.title);
  const [category, setCategory] = useState(event.event_category || EVENT_CATEGORIES[0]);
  const [venueName, setVenueName] = useState(event.venue_name);
  const [address, setAddress] = useState(event.address);
  const [city, setCity] = useState(event.city);
  const [pincode, setPincode] = useState(event.pincode || '');
  const [venueMapUrl, setVenueMapUrl] = useState(event.venue_map_url || '');
  const [posterUrl, setPosterUrl] = useState(event.poster_url || '');
  const [startsAt, setStartsAt] = useState(toDatetimeLocal(event.starts_at));
  const [endsAt, setEndsAt] = useState(toDatetimeLocal(event.ends_at));
  const [totalStalls, setTotalStalls] = useState(String(event.total_stalls || 20));
  const [description, setDescription] = useState(event.description || '');
  const [reviewStatus, setReviewStatus] = useState<'pending_review' | 'approved' | 'rejected'>(
    event.review_status === 'approved'
      ? 'approved'
      : event.review_status === 'rejected'
      ? 'rejected'
      : 'pending_review'
  );
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePosterUpload(file: File | undefined) {
    if (!file) return;
    setUploadingPoster(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/v1/uploads/poster', { method: 'POST', body: formData });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message || 'Poster upload failed');
      setPosterUrl(json.data.url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Poster upload failed');
    } finally {
      setUploadingPoster(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/admin/events/${event.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          event_category: category,
          venue_name: venueName,
          address,
          city,
          pincode,
          venue_map_url: venueMapUrl || null,
          poster_url: posterUrl || null,
          starts_at: startsAt || undefined,
          ends_at: endsAt || undefined,
          total_stalls: Number(totalStalls) || 20,
          description,
          review_status: reviewStatus,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message || 'Failed to update event');
      setOpen(false);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update event');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="px-4 py-2 rounded-full silk-glass-soft hover:border-[#DDB24A] text-xs font-bold text-[#F7E3A8] inline-flex items-center gap-1.5 cursor-pointer"
      >
        <Pencil className="w-3.5 h-3.5" />
        Edit Event
      </button>

      <ModalOverlay
        open={open}
        onClose={() => setOpen(false)}
        title="Edit Event Details & Poster"
      >
        {error && (
          <div className="p-3 rounded-xl bg-red-500/15 border border-red-400/40 text-red-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
              {/* Poster Upload */}
              <div className="p-4 rounded-2xl silk-glass-soft space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#DDB24A] flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4" /> Event Poster Image
                  </span>
                  {posterUrl && (
                    <button
                      type="button"
                      onClick={() => setPosterUrl('')}
                      className="text-[11px] font-bold text-red-300 hover:underline cursor-pointer"
                    >
                      Remove Poster
                    </button>
                  )}
                </div>

                {posterUrl && (
                  <img
                    src={posterUrl}
                    alt={title}
                    className="w-full h-44 object-cover rounded-xl border border-[#DDB24A]/35"
                  />
                )}

                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full btn-gold-silk text-xs font-black cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingPoster ? 'Uploading...' : posterUrl ? 'Change Poster' : 'Upload Poster'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handlePosterUpload(e.target.files?.[0])}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">Event Title *</span>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">Category *</span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/90 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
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
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">Full Address *</span>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">City *</span>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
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
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-bold focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">Starts At</span>
                  <input
                    type="datetime-local"
                    value={startsAt}
                    onChange={(e) => setStartsAt(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A] [color-scheme:dark]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">Ends At</span>
                  <input
                    type="datetime-local"
                    value={endsAt}
                    onChange={(e) => setEndsAt(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A] [color-scheme:dark]"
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

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">Publication Status</span>
                  <select
                    value={reviewStatus}
                    onChange={(e) =>
                      setReviewStatus(
                        e.target.value as 'pending_review' | 'approved' | 'rejected'
                      )
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/90 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
                  >
                    <option value="approved" className="bg-[#07143D]">Approved &amp; Live on Events Page</option>
                    <option value="pending_review" className="bg-[#07143D]">Pending Review</option>
                    <option value="rejected" className="bg-[#07143D]">Declined</option>
                  </select>
                </label>

                <label className="sm:col-span-2 block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">Google Maps Link</span>
                  <input
                    type="url"
                    value={venueMapUrl}
                    onChange={(e) => setVenueMapUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <label className="sm:col-span-2 block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">Description</span>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/85 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={saving || uploadingPoster}
                className="w-full py-3 rounded-full btn-gold-silk text-xs font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Event Changes
              </button>
        </form>
      </ModalOverlay>
    </>
  );
}

