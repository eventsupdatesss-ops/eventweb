// src/components/organizer/OrganizerDashboardClient.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { OrganizerAccountRecord, OrganizerEventRecord, StallPassRecord } from '@/services/dataService';
import type { SessionUser } from '@/lib/auth';
import { formatDateOnly } from '@/lib/utils';
import {
  Building2,
  MapPin,
  Plus,
  Store,
  Ticket,
  Save,
  Sparkles,
  ExternalLink,
  Upload,
  Image as ImageIcon,
  Lock,
} from 'lucide-react';

const EVENT_CATEGORIES = [
  'College Cultural Fest',
  'Apartment Community Carnival',
  'Tech Park & Corporate Pop-Up',
  'Weekend Flea Market',
  'Lifestyle & Fashion Expo',
  'Food & Artisan Bazaar',
];

export function OrganizerDashboardClient({
  session,
  initialProfile,
  initialEvents,
  initialPasses,
  defaultTab = 'events',
}: {
  session: SessionUser;
  initialProfile: OrganizerAccountRecord | null;
  initialEvents: OrganizerEventRecord[];
  initialPasses: StallPassRecord[];
  defaultTab?: 'profile' | 'events' | 'applications';
}) {
  const router = useRouter();
  const hasCompletedProfile = Boolean(
    initialProfile?.primary_location?.trim() && initialProfile?.address?.trim()
  );
  const [profileCompleted, setProfileCompleted] = useState(hasCompletedProfile);
  const [activeTab, setActiveTab] = useState<'profile' | 'events' | 'applications'>(
    hasCompletedProfile ? defaultTab : 'profile'
  );

  // Profile State (keep auto-seeded default names as placeholders on first setup)
  const [orgName, setOrgName] = useState(
    hasCompletedProfile ? initialProfile?.organization_name || '' : ''
  );
  const [contactPerson, setContactPerson] = useState(
    hasCompletedProfile ? initialProfile?.contact_person || '' : ''
  );
  const [contactPhone, setContactPhone] = useState(
    initialProfile?.contact_phone || session.phone || ''
  );
  const [primaryLocation, setPrimaryLocation] = useState(
    initialProfile?.primary_location || ''
  );
  const [address, setAddress] = useState(initialProfile?.address || '');
  const [city, setCity] = useState(initialProfile?.city || 'Chennai');
  const [stateName, setStateName] = useState(initialProfile?.state || 'Tamil Nadu');
  const [pincode, setPincode] = useState(initialProfile?.pincode || '');
  const [venueMapUrl, setVenueMapUrl] = useState(initialProfile?.venue_map_url || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  // Create Event State
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [evTitle, setEvTitle] = useState('');
  const [evCategory, setEvCategory] = useState(EVENT_CATEGORIES[0]);
  const [evVenueName, setEvVenueName] = useState(initialProfile?.primary_location || '');
  const [evAddress, setEvAddress] = useState(initialProfile?.address || '');
  const [evCity, setEvCity] = useState(initialProfile?.city || 'Chennai');
  const [evPincode, setEvPincode] = useState(initialProfile?.pincode || '');
  const [evMapUrl, setEvMapUrl] = useState(initialProfile?.venue_map_url || '');
  const [evStartsAt, setEvStartsAt] = useState('');
  const [evEndsAt, setEvEndsAt] = useState('');
  const [evTotalStalls, setEvTotalStalls] = useState('25');
  const [evPosterUrl, setEvPosterUrl] = useState('');
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [evDescription, setEvDescription] = useState('');
  const [creatingEvent, setCreatingEvent] = useState(false);
  const [eventMsg, setEventMsg] = useState<string | null>(null);

  // Passes State
  const passes = initialPasses;

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const res = await fetch('/api/v1/organizer/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organization_name: orgName,
          contact_person: contactPerson,
          contact_phone: contactPhone,
          primary_location: primaryLocation,
          address,
          city,
          state: stateName,
          pincode,
          venue_map_url: venueMapUrl || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message || 'Failed to save profile');
      const wasFirstSave = !profileCompleted;
      setProfileCompleted(true);
      setProfileMsg(
        wasFirstSave
          ? 'Organizer profile & venue location saved. Posting events is now unlocked!'
          : 'Organizer profile & venue location saved.'
      );
      if (wasFirstSave) {
        setActiveTab('events');
      }
      router.refresh();
    } catch (err: unknown) {
      setProfileMsg(err instanceof Error ? err.message : 'Error saving profile');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePosterUpload(file: File | undefined) {
    if (!file) return;
    setUploadingPoster(true);
    setEventMsg(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/v1/uploads/poster', { method: 'POST', body: formData });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message || 'Poster upload failed');
      setEvPosterUrl(json.data.url);
    } catch (err: unknown) {
      setEventMsg(err instanceof Error ? err.message : 'Poster upload failed');
    } finally {
      setUploadingPoster(false);
    }
  }

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    setCreatingEvent(true);
    setEventMsg(null);
    try {
      const res = await fetch('/api/v1/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organizer_name: orgName,
          title: evTitle,
          event_category: evCategory,
          venue_name: evVenueName,
          address: evAddress,
          city: evCity,
          state: stateName,
          pincode: evPincode,
          venue_map_url: evMapUrl || venueMapUrl || undefined,
          poster_url: evPosterUrl || undefined,
          starts_at: evStartsAt || undefined,
          ends_at: evEndsAt || undefined,
          total_stalls: Number(evTotalStalls || 20),
          description: evDescription,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message || 'Failed to create event');
      setEventMsg('Event submitted! Sent to Admin for live publication.');
      setShowCreateForm(false);
      setEvTitle('');
      setEvPosterUrl('');
      setEvDescription('');
      router.refresh();
    } catch (err: unknown) {
      setEventMsg(err instanceof Error ? err.message : 'Failed to submit event');
    } finally {
      setCreatingEvent(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Midnight Silk & Gold Header Banner */}
      <div className="silk-glass-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#DDB24A]/12 blur-2xl"
        />
        <div className="relative z-10">
          <h1 className="text-2xl sm:text-4xl font-black text-[#FFFFFF] tracking-tight">
            {orgName || initialProfile?.organization_name || 'Organizer'}{' '}
            <span className="text-gold-gradient">Console</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative z-10">
          {profileCompleted ? (
            <button
              type="button"
              onClick={() => {
                setActiveTab('events');
                setShowCreateForm(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-gold-silk text-xs font-black transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Post Event
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-gold-silk text-xs font-black transition-all cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              Complete My Profile First
            </button>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 silk-glass-soft p-1.5 rounded-full w-full sm:w-fit">
        {[
          { id: 'events', label: `Events Posted (${initialEvents.length})`, locked: !profileCompleted },
          { id: 'applications', label: `Passes (${passes.length})`, locked: !profileCompleted },
          { id: 'profile', label: 'My Profile', locked: false },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            disabled={tab.locked}
            title={tab.locked ? 'Complete My Profile first to unlock' : undefined}
            onClick={() => {
              if (!tab.locked) {
                setActiveTab(tab.id as 'profile' | 'events' | 'applications');
              }
            }}
            className={`flex-1 sm:flex-none px-5 py-2.5 rounded-full text-xs font-extrabold transition-all inline-flex items-center justify-center gap-1.5 ${
              tab.locked
                ? 'opacity-45 text-[#9FB0D8] cursor-not-allowed'
                : activeTab === tab.id
                ? 'btn-gold-silk cursor-pointer'
                : 'text-[#C8D3EE] hover:text-[#FFFFFF] hover:bg-white/10 cursor-pointer'
            }`}
          >
            {tab.locked && <Lock className="w-3 h-3" />}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {eventMsg && (
        <div className="p-4 rounded-2xl silk-glass-soft border-[#DDB24A]/45 text-xs font-bold text-[#F7E3A8] flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#DDB24A] shrink-0" />
          <span>{eventMsg}</span>
        </div>
      )}

      {/* TAB 1: PROFILE & LOCATION */}
      {activeTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-gradient-to-br from-[#0B1F5B]/82 via-[#040919]/92 to-[#02040A]/96 backdrop-blur-2xl border border-[#DDB24A]/45 shadow-[0_24px_65px_rgba(0,0,0,0.92),0_0_32px_rgba(11,31,91,0.45)] rounded-[28px] p-6 sm:p-10 space-y-5"
        >
          <div className="border-b border-[#DDB24A]/25 pb-3 flex items-center justify-between">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[#FFFFFF]">
                Organizer Profile &amp;{' '}
                <span className="text-gold-gradient">Venue Location</span>
              </h2>
              <p className="text-xs text-[#B8C4E0]">
                Shown on your published events.
              </p>
            </div>
            <Building2 className="w-6 h-6 text-[#DDB24A]" />
          </div>

          {!profileCompleted && (
            <div className="p-3.5 rounded-xl bg-gradient-to-r from-[#F7E3A8]/15 via-[#DDB24A]/15 to-[#B98B2A]/15 border border-[#DDB24A]/45 text-xs font-bold text-[#F7E3A8]">
              Fill out and save your Organizer Profile first. Once completed, you can post events and view passes.
            </div>
          )}

          {profileMsg && (
            <div className="p-3.5 rounded-xl silk-glass-soft text-xs font-bold text-[#F7E3A8]">
              {profileMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#DDB24A]">Organization / Brand Name *</span>
              <input
                type="text"
                required
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder={initialProfile?.organization_name || `${session.name} Events`}
                className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/35 text-[#FFFFFF] placeholder-[#7D8BB2] text-sm font-medium focus:outline-none focus:border-[#DDB24A]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#DDB24A]">Contact Person *</span>
              <input
                type="text"
                required
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder={initialProfile?.contact_person || session.name || 'Your full name'}
                className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/35 text-[#FFFFFF] placeholder-[#7D8BB2] text-sm font-medium focus:outline-none focus:border-[#DDB24A]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#DDB24A]">Mobile Number *</span>
              <input
                type="tel"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="98722222222"
                className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/35 text-[#FFFFFF] placeholder-[#7D8BB2] text-sm font-medium focus:outline-none focus:border-[#DDB24A]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#DDB24A]">Primary Venue / Campus / Community *</span>
              <input
                type="text"
                required
                value={primaryLocation}
                onChange={(e) => setPrimaryLocation(e.target.value)}
                placeholder="e.g. Besant Nagar Beachfront / Anna University Campus"
                className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/35 text-[#FFFFFF] placeholder-[#7D8BB2] text-sm font-medium focus:outline-none focus:border-[#DDB24A]"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[#DDB24A]">Full Venue Street Address *</span>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street, Landmark, Locality"
              className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/35 text-[#FFFFFF] placeholder-[#7D8BB2] text-sm font-medium focus:outline-none focus:border-[#DDB24A]"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#DDB24A]">City *</span>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/35 text-[#FFFFFF] text-sm font-medium focus:outline-none focus:border-[#DDB24A]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#DDB24A]">State *</span>
              <input
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/35 text-[#FFFFFF] text-sm font-medium focus:outline-none focus:border-[#DDB24A]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#DDB24A]">Pincode</span>
              <input
                type="text"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="600001"
                className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/35 text-[#FFFFFF] placeholder-[#7D8BB2] text-sm font-medium focus:outline-none focus:border-[#DDB24A]"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[#DDB24A]">
              Venue Google Maps Link (Auto-generated for passes if blank)
            </span>
            <input
              type="url"
              value={venueMapUrl}
              onChange={(e) => setVenueMapUrl(e.target.value)}
              placeholder="https://maps.google.com/..."
              className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/35 text-[#FFFFFF] placeholder-[#7D8BB2] text-sm font-medium focus:outline-none focus:border-[#DDB24A]"
            />
          </label>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full btn-gold-silk text-xs font-black transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      )}

      {/* TAB 2: EVENTS & STALL CONFIGURATION */}
      {activeTab === 'events' && (
        <div className="space-y-6">
          {showCreateForm && (
            <form
              onSubmit={handleCreateEvent}
              className="bg-gradient-to-br from-[#0B1F5B]/82 via-[#040919]/92 to-[#02040A]/96 backdrop-blur-2xl border border-[#DDB24A]/45 shadow-[0_24px_65px_rgba(0,0,0,0.92),0_0_32px_rgba(11,31,91,0.45)] rounded-[28px] p-6 sm:p-10 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[#DDB24A]/25 pb-3">
                <h2 className="text-lg sm:text-xl font-black text-[#FFFFFF]">
                  Post New{' '}
                  <span className="text-gold-gradient">Event</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="text-xs font-bold text-[#B8C4E0] hover:text-[#FFFFFF] cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#DDB24A]">Event Title *</span>
                  <input
                    type="text"
                    required
                    value={evTitle}
                    onChange={(e) => setEvTitle(e.target.value)}
                    placeholder="e.g. Besant Nagar Summer Makers Pop-Up"
                    className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/35 text-[#FFFFFF] placeholder-[#7D8BB2] text-sm font-medium focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#DDB24A]">Event Format / Category *</span>
                  <select
                    value={evCategory}
                    onChange={(e) => setEvCategory(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/90 border border-[#DDB24A]/35 text-[#FFFFFF] text-sm font-medium focus:outline-none focus:border-[#DDB24A]"
                  >
                    {EVENT_CATEGORIES.map((c) => (
                      <option key={c} value={c} className="bg-[#07143D] text-[#FFFFFF]">
                        {c}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#DDB24A]">Venue Name *</span>
                  <input
                    type="text"
                    required
                    value={evVenueName}
                    onChange={(e) => setEvVenueName(e.target.value)}
                    placeholder="e.g. Elliot's Promenade Grounds"
                    className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/35 text-[#FFFFFF] placeholder-[#7D8BB2] text-sm font-medium focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#DDB24A]">Full Venue Address *</span>
                  <input
                    type="text"
                    required
                    value={evAddress}
                    onChange={(e) => setEvAddress(e.target.value)}
                    placeholder="Street, Landmark, Area"
                    className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/35 text-[#FFFFFF] placeholder-[#7D8BB2] text-sm font-medium focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#DDB24A]">City *</span>
                  <input
                    type="text"
                    required
                    value={evCity}
                    onChange={(e) => setEvCity(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/35 text-[#FFFFFF] text-sm font-medium focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#DDB24A]">Total Number of Stalls *</span>
                  <input
                    type="number"
                    min="1"
                    required
                    value={evTotalStalls}
                    onChange={(e) => setEvTotalStalls(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/35 text-[#FFFFFF] text-sm font-bold focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#DDB24A]">Starts At *</span>
                  <input
                    type="datetime-local"
                    required
                    value={evStartsAt}
                    onChange={(e) => setEvStartsAt(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/35 text-[#FFFFFF] text-sm font-medium focus:outline-none focus:border-[#DDB24A] [color-scheme:dark]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#DDB24A]">Ends At *</span>
                  <input
                    type="datetime-local"
                    required
                    value={evEndsAt}
                    onChange={(e) => setEvEndsAt(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/35 text-[#FFFFFF] text-sm font-medium focus:outline-none focus:border-[#DDB24A] [color-scheme:dark]"
                  />
                </label>

                <label className="sm:col-span-2 block space-y-1.5">
                  <span className="text-xs font-bold text-[#DDB24A]">
                    Venue Google Maps Link (Auto-generated for passes if blank)
                  </span>
                  <input
                    type="url"
                    value={evMapUrl}
                    onChange={(e) => setEvMapUrl(e.target.value)}
                    placeholder="https://maps.google.com/..."
                    className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/35 text-[#FFFFFF] placeholder-[#7D8BB2] text-sm font-medium focus:outline-none focus:border-[#DDB24A]"
                  />
                </label>

                <div className="sm:col-span-2 p-4 rounded-xl bg-[#040A1E]/60 border border-[#DDB24A]/30 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#DDB24A] flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4" /> Event Poster Image (Optional)
                    </span>
                    {evPosterUrl && (
                      <button
                        type="button"
                        onClick={() => setEvPosterUrl('')}
                        className="text-[11px] font-bold text-red-300 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  {evPosterUrl && (
                    <img
                      src={evPosterUrl}
                      alt="Event poster preview"
                      className="w-full h-44 object-cover rounded-xl border border-[#DDB24A]/35"
                    />
                  )}
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full btn-gold-silk text-xs font-black cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingPoster ? 'Uploading...' : evPosterUrl ? 'Change Poster' : 'Upload Poster'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handlePosterUpload(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[#DDB24A]">Event Description &amp; Crowd Details *</span>
                <textarea
                  rows={2}
                  required
                  value={evDescription}
                  onChange={(e) => setEvDescription(e.target.value)}
                  placeholder="Describe expected crowd, venue amenities, parking, and electricity support..."
                  className="w-full px-4 py-3 rounded-xl bg-[#040A1E]/75 border border-[#DDB24A]/35 text-[#FFFFFF] placeholder-[#7D8BB2] text-sm font-medium focus:outline-none focus:border-[#DDB24A]"
                />
              </label>

              <button
                type="submit"
                disabled={creatingEvent || uploadingPoster}
                className="w-full sm:w-auto px-6 py-3.5 rounded-full btn-gold-silk text-xs font-black transition-all cursor-pointer disabled:opacity-50"
              >
                {creatingEvent ? 'Submitting to Admin...' : 'Submit Event for Admin Approval'}
              </button>
            </form>
          )}

          {/* Organizer Events List */}
          <div className="bg-gradient-to-br from-[#0B1F5B]/82 via-[#040919]/92 to-[#02040A]/96 backdrop-blur-2xl border border-[#DDB24A]/45 shadow-[0_24px_65px_rgba(0,0,0,0.92),0_0_32px_rgba(11,31,91,0.45)] rounded-[28px] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DDB24A]/25 pb-3">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-[#FFFFFF]">
                  Events{' '}
                  <span className="text-gold-gradient">Posted</span>
                </h2>
                <p className="text-xs text-[#B8C4E0]">
                  Approved events go live on the public events page.
                </p>
              </div>
              {!showCreateForm && (
                <button
                  type="button"
                  onClick={() => setShowCreateForm(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-gold-silk text-xs font-black cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Post Event
                </button>
              )}
            </div>

            {initialEvents.length === 0 ? (
              <div className="p-8 rounded-2xl silk-glass-soft border-dashed border-[#DDB24A]/40 text-center space-y-3">
                <Store className="w-10 h-10 text-[#DDB24A] mx-auto" />
                <h3 className="text-base font-black text-[#FFFFFF]">No events posted yet</h3>
                <p className="text-xs text-[#B8C4E0]">
                  Click &ldquo;Post Event&rdquo; above to submit your event location and dates.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {initialEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-5 rounded-2xl silk-glass-soft space-y-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-mono font-black uppercase px-2.5 py-0.5 rounded-full bg-[#DDB24A]/20 text-[#F7E3A8] border border-[#DDB24A]/40">
                          {ev.event_category}
                        </span>
                        <h3 className="text-base font-black text-[#FFFFFF] mt-2">{ev.title}</h3>
                        <p className="text-xs text-[#C8D3EE] flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-[#DDB24A] shrink-0" />
                          <span>
                            {ev.venue_name}, {ev.city}
                          </span>
                        </p>
                        {ev.venue_map_url && (
                          <a
                            href={ev.venue_map_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#DDB24A] hover:text-[#F7E3A8] mt-1"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Venue Map</span>
                          </a>
                        )}
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-black uppercase border ${
                          ev.review_status === 'approved'
                            ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
                            : ev.review_status === 'rejected'
                            ? 'bg-red-500/20 text-red-200 border-red-400/40'
                            : 'bg-[#DDB24A]/20 text-[#F7E3A8] border-[#DDB24A]/40'
                        }`}
                      >
                        {ev.review_status === 'approved'
                          ? 'Live'
                          : ev.review_status === 'rejected'
                          ? 'Rejected'
                          : 'Pending Admin'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[#040A1E]/65 border border-[#DDB24A]/25 text-xs">
                      <div>
                        <span className="text-[10px] text-[#B8C4E0] block">Date</span>
                        <strong className="text-[#FFFFFF]">{formatDateOnly(ev.starts_at)}</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#B8C4E0] block">Total Stalls</span>
                        <strong className="text-[#FFFFFF]">{ev.total_stalls}</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#B8C4E0] block">Passes Issued</span>
                        <strong className="text-[#4ADE80]">{ev.booked_stalls || 0}</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: EVENT PASSES */}
      {activeTab === 'applications' && (
        <div className="bg-gradient-to-br from-[#0B1F5B]/82 via-[#040919]/92 to-[#02040A]/96 backdrop-blur-2xl border border-[#DDB24A]/45 shadow-[0_24px_65px_rgba(0,0,0,0.92),0_0_32px_rgba(11,31,91,0.45)] rounded-[28px] p-6 sm:p-8 space-y-5">
          <div className="border-b border-[#DDB24A]/25 pb-3">
            <h2 className="text-lg sm:text-xl font-black text-[#FFFFFF]">
              Event{' '}
              <span className="text-gold-gradient">Passes</span>
            </h2>
            <p className="text-xs text-[#B8C4E0]">
              Passes issued for your posted events.
            </p>
          </div>

          {passes.length === 0 ? (
            <div className="p-8 rounded-2xl silk-glass-soft border-dashed border-[#DDB24A]/40 text-center space-y-2">
              <Ticket className="w-9 h-9 text-[#DDB24A] mx-auto" />
              <p className="text-sm font-bold text-[#FFFFFF]">No passes issued yet.</p>
              <p className="text-xs text-[#B8C4E0]">
                Issued passes for your events will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {passes.map((p) => (
                <div
                  key={p.id}
                  className="p-5 rounded-2xl silk-glass-soft space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-0.5 rounded-full btn-gold-silk font-mono text-[10px] font-black">
                      {p.pass_code}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black uppercase border ${
                        p.pass_status === 'issued'
                          ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
                          : 'bg-[#DDB24A]/20 text-[#F7E3A8] border-[#DDB24A]/40'
                      }`}
                    >
                      {p.pass_status === 'issued' ? 'Issued' : 'Pending'}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-black text-[#FFFFFF]">
                      {p.event_title}
                    </h3>
                    <p className="text-xs text-[#C8D3EE] flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#DDB24A] shrink-0" />
                      <span>
                        {p.venue_name}, {p.city}
                      </span>
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#040A1E]/70 border border-[#DDB24A]/25 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[#B8C4E0]">Pass / Stall No.</span>
                      <strong className="text-[#DDB24A]">
                        {p.stall_number || p.pass_code}
                      </strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#B8C4E0]">Event Date</span>
                      <strong className="text-[#FFFFFF]">
                        {formatDateOnly(p.starts_at)}
                      </strong>
                    </div>
                  </div>

                  {p.venue_map_url && (
                    <a
                      href={p.venue_map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#DDB24A] hover:text-[#F7E3A8]"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Open Venue Map</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

