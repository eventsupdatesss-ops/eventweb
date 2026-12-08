// src/components/organizer/OrganizerDashboardClient.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { OrganizerAccountRecord, OrganizerEventRecord, StallPassRecord } from '@/services/dataService';
import type { SessionUser } from '@/lib/auth';
import { formatPaiseToINR, formatDateOnly } from '@/lib/utils';
import {
  Building2,
  MapPin,
  Plus,
  Trash2,
  Calendar,
  Store,
  CheckCircle2,
  Clock,
  XCircle,
  Ticket,
  Users,
  Save,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

interface StallDraft {
  name: string;
  vendor_category: string;
  total_capacity: string;
  price_rupees: string;
  description: string;
}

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
  const [activeTab, setActiveTab] = useState<'profile' | 'events' | 'applications'>(defaultTab);

  // Profile State
  const [orgName, setOrgName] = useState(
    initialProfile?.organization_name || `${session.name} Events`
  );
  const [contactPerson, setContactPerson] = useState(
    initialProfile?.contact_person || session.name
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
  const [bio, setBio] = useState(initialProfile?.bio || '');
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
  const [evStartsAt, setEvStartsAt] = useState('');
  const [evEndsAt, setEvEndsAt] = useState('');
  const [evFootfall, setEvFootfall] = useState('3500');
  const [evTotalStalls, setEvTotalStalls] = useState('25');
  const [evDescription, setEvDescription] = useState('');
  const [stalls, setStalls] = useState<StallDraft[]>([
    {
      name: 'Standard Canopy Stall (6x6 ft)',
      vendor_category: 'All Categories',
      total_capacity: '15',
      price_rupees: '3500',
      description: 'Includes canopy, 1 table, 2 chairs, and lighting',
    },
    {
      name: 'Premium Corner Booth (10x10 ft)',
      vendor_category: 'All Categories',
      total_capacity: '10',
      price_rupees: '6000',
      description: 'High-footfall corner spot with power socket',
    },
  ]);
  const [creatingEvent, setCreatingEvent] = useState(false);
  const [eventMsg, setEventMsg] = useState<string | null>(null);

  // Applications / Passes State
  const [passes, setPasses] = useState<StallPassRecord[]>(initialPasses);
  const [decidingId, setDecidingId] = useState<string | null>(null);

  const totalStallsHosted = initialEvents.reduce((sum, e) => sum + (e.total_stalls || 0), 0);
  const issuedPassesCount = passes.filter((p) => p.pass_status === 'issued').length;
  const pendingAppsCount = passes.filter((p) => p.application_status === 'pending').length;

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
          bio,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message || 'Failed to save profile');
      setProfileMsg('Organizer profile & venue location saved.');
      router.refresh();
    } catch (err: unknown) {
      setProfileMsg(err instanceof Error ? err.message : 'Error saving profile');
    } finally {
      setSavingProfile(false);
    }
  }

  function addStallTier() {
    setStalls((prev) => [
      ...prev,
      {
        name: '',
        vendor_category: 'All Categories',
        total_capacity: '10',
        price_rupees: '3000',
        description: '',
      },
    ]);
  }

  function updateStallTier(idx: number, field: keyof StallDraft, val: string) {
    setStalls((prev) => prev.map((s, i) => (i === idx ? { ...s, [field]: val } : s)));
  }

  function removeStallTier(idx: number) {
    setStalls((prev) => prev.filter((_, i) => i !== idx));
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
          starts_at: evStartsAt || undefined,
          ends_at: evEndsAt || undefined,
          expected_footfall: Number(evFootfall || 2500),
          total_stalls: Number(evTotalStalls || 20),
          description: evDescription,
          stall_types: stalls,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message || 'Failed to create event');
      setEventMsg('Event & stalls submitted! Sent to Admin for live publication.');
      setShowCreateForm(false);
      setEvTitle('');
      setEvDescription('');
      router.refresh();
    } catch (err: unknown) {
      setEventMsg(err instanceof Error ? err.message : 'Failed to submit event');
    } finally {
      setCreatingEvent(false);
    }
  }

  async function handlePassDecision(passId: string, decision: 'approved' | 'rejected') {
    setDecidingId(passId);
    try {
      const res = await fetch(`/api/v1/organizer/passes/${passId}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision }),
      });
      const json = await res.json();
      if (res.ok && json.data) {
        setPasses((prev) => prev.map((p) => (p.id === passId ? { ...p, ...json.data } : p)));
        router.refresh();
      }
    } finally {
      setDecidingId(null);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Sapphire & Gold Header Banner */}
      <div className="bg-[#0B1F5B] text-[#FFFFFF] rounded-3xl p-6 sm:p-8 border-2 border-[#0B1F5B] shadow-ink flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-0.5 rounded-full bg-[#D6A63A] text-[#0B1F5B] text-[10px] font-mono font-black uppercase tracking-wider">
              Organizer Portal
            </span>
            <span className="text-xs font-mono text-[#D6DDF0]">{session.email}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#FFFFFF]">{orgName}</h1>
          <p className="text-xs sm:text-sm text-[#D6DDF0] flex flex-wrap items-center gap-2">
            <MapPin className="w-4 h-4 text-[#D6A63A] shrink-0" />
            <span>
              {primaryLocation
                ? `${primaryLocation} · ${city}, ${stateName}`
                : 'Load your venue location & stall inventory to go live'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveTab('events');
              setShowCreateForm(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D6A63A] hover:bg-[#FFFFFF] text-[#0B1F5B] border-2 border-[#D6A63A] text-xs font-black transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Load Venue &amp; Stalls
          </button>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="bg-[#D6A63A] text-[#0B1F5B] p-5 sm:p-6 rounded-3xl border-2 border-[#0B1F5B] shadow-ink space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase">
            <span>Hosted Events</span>
            <Calendar className="w-4 h-4" />
          </div>
          <div className="text-2xl sm:text-3xl font-black">{initialEvents.length}</div>
          <div className="text-xs font-bold opacity-85">Linked with Admin &amp; Vendors</div>
        </div>

        <div className="bg-[#FFFFFF] text-[#0B1F5B] p-5 sm:p-6 rounded-3xl border-2 border-[#0B1F5B] shadow-ink space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase text-[#5C657E]">
            <span>Total Stalls</span>
            <Store className="w-4 h-4 text-[#0B1F5B]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black">{totalStallsHosted}</div>
          <div className="text-xs text-[#5C657E]">Configured across venues</div>
        </div>

        <div className="bg-[#FFFFFF] text-[#0B1F5B] p-5 sm:p-6 rounded-3xl border-2 border-[#0B1F5B] shadow-ink space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase text-[#5C657E]">
            <span>Pending Vendors</span>
            <Users className="w-4 h-4 text-[#D6A63A]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black">{pendingAppsCount}</div>
          <div className="text-xs text-[#5C657E]">Awaiting pass approval</div>
        </div>

        <div className="bg-[#FFFFFF] text-[#0B1F5B] p-5 sm:p-6 rounded-3xl border-2 border-[#0B1F5B] shadow-ink space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase text-[#5C657E]">
            <span>Passes Issued</span>
            <Ticket className="w-4 h-4 text-[#16A34A]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black">{issuedPassesCount}</div>
          <div className="text-xs text-[#16A34A] font-bold">Active vendor stall passes</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 bg-[#EEF1F9] p-1.5 rounded-2xl border-2 border-[#0B1F5B] w-full sm:w-fit">
        {[
          { id: 'events', label: `Events & Stalls (${initialEvents.length})` },
          { id: 'applications', label: `Vendor Passes (${passes.length})` },
          { id: 'profile', label: 'Organizer Profile & Location' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as 'profile' | 'events' | 'applications')}
            className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#0B1F5B] text-[#D6A63A]'
                : 'text-[#0B1F5B] hover:bg-[#FFFFFF]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {eventMsg && (
        <div className="p-4 rounded-2xl bg-[#EEF1F9] border-2 border-[#0B1F5B] text-xs font-bold text-[#0B1F5B] flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#D6A63A] shrink-0" />
          <span>{eventMsg}</span>
        </div>
      )}

      {/* TAB 1: PROFILE & LOCATION */}
      {activeTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-6 sm:p-8 space-y-5"
        >
          <div className="border-b-2 border-[#0B1F5B] pb-3 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#0B1F5B]">
                Organizer Profile &amp; Venue Location
              </h2>
              <p className="text-xs text-[#5C657E]">
                Visible to Event.updates Admin and verified Vendors when you publish exhibitions.
              </p>
            </div>
            <Building2 className="w-6 h-6 text-[#D6A63A]" />
          </div>

          {profileMsg && (
            <div className="p-3.5 rounded-xl bg-[#EEF1F9] border border-[#0B1F5B] text-xs font-bold text-[#0B1F5B]">
              {profileMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#0B1F5B]">Organization / Brand Name *</span>
              <input
                type="text"
                required
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-[#0B1F5B] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D6A63A]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#0B1F5B]">Contact Person *</span>
              <input
                type="text"
                required
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-[#0B1F5B] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D6A63A]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#0B1F5B]">Mobile Number *</span>
              <input
                type="tel"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+91 86108 73714"
                className="w-full px-4 py-3 rounded-xl border-2 border-[#0B1F5B] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D6A63A]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#0B1F5B]">Primary Venue / Campus / Community *</span>
              <input
                type="text"
                required
                value={primaryLocation}
                onChange={(e) => setPrimaryLocation(e.target.value)}
                placeholder="e.g. Besant Nagar Beachfront / Anna University Campus"
                className="w-full px-4 py-3 rounded-xl border-2 border-[#0B1F5B] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D6A63A]"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[#0B1F5B]">Full Venue Street Address *</span>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street, Landmark, Locality"
              className="w-full px-4 py-3 rounded-xl border-2 border-[#0B1F5B] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D6A63A]"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#0B1F5B]">City *</span>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-[#0B1F5B] text-sm font-medium"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#0B1F5B]">State *</span>
              <input
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-[#0B1F5B] text-sm font-medium"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[#0B1F5B]">Pincode</span>
              <input
                type="text"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="600001"
                className="w-full px-4 py-3 rounded-xl border-2 border-[#0B1F5B] text-sm font-medium"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[#0B1F5B]">Organizer Bio &amp; Past Events</span>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell vendors about your crowd profile, past exhibitions, and stall amenities..."
              className="w-full px-4 py-3 rounded-xl border-2 border-[#0B1F5B] text-sm font-medium"
            />
          </label>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0B1F5B] hover:bg-[#D6A63A] text-[#FFFFFF] hover:text-[#0B1F5B] border-2 border-[#0B1F5B] text-xs font-black transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {savingProfile ? 'Saving...' : 'Save Organizer Profile & Location'}
          </button>
        </form>
      )}

      {/* TAB 2: EVENTS & STALL CONFIGURATION */}
      {activeTab === 'events' && (
        <div className="space-y-6">
          {showCreateForm && (
            <form
              onSubmit={handleCreateEvent}
              className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-center justify-between border-b-2 border-[#0B1F5B] pb-3">
                <h2 className="text-lg font-black text-[#0B1F5B]">
                  Load New Event Location &amp; Stall Inventory
                </h2>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="text-xs font-bold text-[#5C657E] hover:text-[#0B1F5B]"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#0B1F5B]">Event Title *</span>
                  <input
                    type="text"
                    required
                    value={evTitle}
                    onChange={(e) => setEvTitle(e.target.value)}
                    placeholder="e.g. Besant Nagar Summer Makers Pop-Up"
                    className="w-full px-4 py-3 rounded-xl border-2 border-[#0B1F5B] text-sm font-medium"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#0B1F5B]">Event Format / Category *</span>
                  <select
                    value={evCategory}
                    onChange={(e) => setEvCategory(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-[#0B1F5B] text-sm font-medium bg-[#FFFFFF]"
                  >
                    {EVENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#0B1F5B]">Venue Name *</span>
                  <input
                    type="text"
                    required
                    value={evVenueName}
                    onChange={(e) => setEvVenueName(e.target.value)}
                    placeholder="e.g. Elliot's Promenade Grounds"
                    className="w-full px-4 py-3 rounded-xl border-2 border-[#0B1F5B] text-sm font-medium"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#0B1F5B]">Full Venue Address *</span>
                  <input
                    type="text"
                    required
                    value={evAddress}
                    onChange={(e) => setEvAddress(e.target.value)}
                    placeholder="Street, Landmark, Area"
                    className="w-full px-4 py-3 rounded-xl border-2 border-[#0B1F5B] text-sm font-medium"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#0B1F5B]">City *</span>
                  <input
                    type="text"
                    required
                    value={evCity}
                    onChange={(e) => setEvCity(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-[#0B1F5B] text-sm font-medium"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#0B1F5B]">Total Number of Stalls *</span>
                  <input
                    type="number"
                    min="1"
                    required
                    value={evTotalStalls}
                    onChange={(e) => setEvTotalStalls(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-[#0B1F5B] text-sm font-bold"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#0B1F5B]">Starts At *</span>
                  <input
                    type="datetime-local"
                    required
                    value={evStartsAt}
                    onChange={(e) => setEvStartsAt(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-[#0B1F5B] text-sm font-medium"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#0B1F5B]">Ends At *</span>
                  <input
                    type="datetime-local"
                    required
                    value={evEndsAt}
                    onChange={(e) => setEvEndsAt(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-[#0B1F5B] text-sm font-medium"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[#0B1F5B]">Event Description &amp; Crowd Details *</span>
                <textarea
                  rows={2}
                  required
                  value={evDescription}
                  onChange={(e) => setEvDescription(e.target.value)}
                  placeholder="Describe expected crowd, venue amenities, parking, and electricity support..."
                  className="w-full px-4 py-3 rounded-xl border-2 border-[#0B1F5B] text-sm font-medium"
                />
              </label>

              {/* Stall Tiers Builder */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-[#0B1F5B]">
                    Stall Categories &amp; Pricing
                  </h3>
                  <button
                    type="button"
                    onClick={addStallTier}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#D6A63A] text-[#0B1F5B] border border-[#0B1F5B] text-xs font-black cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Stall Tier
                  </button>
                </div>

                <div className="space-y-3">
                  {stalls.map((st, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-[#EEF1F9] border-2 border-[#0B1F5B] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                    >
                      <label className="sm:col-span-4 block space-y-1">
                        <span className="text-[11px] font-bold text-[#0B1F5B]">Stall Type *</span>
                        <input
                          type="text"
                          required
                          value={st.name}
                          onChange={(e) => updateStallTier(idx, 'name', e.target.value)}
                          placeholder="e.g. Standard 6x6 Stall"
                          className="w-full px-3 py-2 rounded-lg border border-[#0B1F5B] bg-[#FFFFFF] text-xs font-semibold"
                        />
                      </label>
                      <label className="sm:col-span-3 block space-y-1">
                        <span className="text-[11px] font-bold text-[#0B1F5B]">How Many Stalls *</span>
                        <input
                          type="number"
                          min="1"
                          required
                          value={st.total_capacity}
                          onChange={(e) => updateStallTier(idx, 'total_capacity', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-[#0B1F5B] bg-[#FFFFFF] text-xs font-bold"
                        />
                      </label>
                      <label className="sm:col-span-3 block space-y-1">
                        <span className="text-[11px] font-bold text-[#0B1F5B]">Price (INR) *</span>
                        <input
                          type="number"
                          min="0"
                          required
                          value={st.price_rupees}
                          onChange={(e) => updateStallTier(idx, 'price_rupees', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-[#0B1F5B] bg-[#FFFFFF] text-xs font-bold"
                        />
                      </label>
                      <div className="sm:col-span-2 flex justify-end">
                        {stalls.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeStallTier(idx)}
                            className="p-2 rounded-lg bg-[#FFFFFF] border border-[#0B1F5B] text-[#B91C1C] hover:bg-[#FEE2E2]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={creatingEvent}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#0B1F5B] hover:bg-[#D6A63A] text-[#FFFFFF] hover:text-[#0B1F5B] border-2 border-[#0B1F5B] text-xs font-black transition-colors cursor-pointer"
              >
                {creatingEvent ? 'Submitting to Admin...' : 'Submit Event & Stalls for Admin Approval'}
              </button>
            </form>
          )}

          {/* Organizer Events List */}
          <div className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#0B1F5B] pb-3">
              <div>
                <h2 className="text-lg font-black text-[#0B1F5B]">Your Venues &amp; Stall Inventory</h2>
                <p className="text-xs text-[#5C657E]">
                  Once Admin approves your event, Vendors can immediately book stalls and receive passes.
                </p>
              </div>
              {!showCreateForm && (
                <button
                  type="button"
                  onClick={() => setShowCreateForm(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D6A63A] text-[#0B1F5B] border-2 border-[#0B1F5B] text-xs font-black cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Event
                </button>
              )}
            </div>

            {initialEvents.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#EEF1F9] border-2 border-dashed border-[#0B1F5B] text-center space-y-3">
                <Store className="w-10 h-10 text-[#0B1F5B] mx-auto" />
                <h3 className="text-base font-black text-[#0B1F5B]">No events loaded yet</h3>
                <p className="text-xs text-[#5C657E]">
                  Click &ldquo;Load Venue &amp; Stalls&rdquo; above to add your location, dates, and stall count.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {initialEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-5 rounded-2xl bg-[#EEF1F9] border-2 border-[#0B1F5B] space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-mono font-black uppercase px-2.5 py-0.5 rounded-full bg-[#0B1F5B] text-[#D6A63A]">
                          {ev.event_category}
                        </span>
                        <h3 className="text-base font-black text-[#0B1F5B] mt-2">{ev.title}</h3>
                        <p className="text-xs text-[#5C657E] flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-[#D6A63A] shrink-0" />
                          <span>
                            {ev.venue_name}, {ev.city}
                          </span>
                        </p>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-black uppercase border ${
                          ev.review_status === 'approved'
                            ? 'bg-[#DCFCE7] text-[#166534] border-[#166534]'
                            : ev.review_status === 'rejected'
                            ? 'bg-[#FEE2E2] text-[#991B1B] border-[#991B1B]'
                            : 'bg-[#FEF3C7] text-[#92400E] border-[#92400E]'
                        }`}
                      >
                        {ev.review_status === 'approved'
                          ? 'Live'
                          : ev.review_status === 'rejected'
                          ? 'Rejected'
                          : 'Pending Admin'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[#FFFFFF] border border-[#0B1F5B] text-xs">
                      <div>
                        <span className="text-[10px] text-[#5C657E] block">Date</span>
                        <strong className="text-[#0B1F5B]">{formatDateOnly(ev.starts_at)}</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#5C657E] block">Total Stalls</span>
                        <strong className="text-[#0B1F5B]">{ev.total_stalls}</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#5C657E] block">Passes Issued</span>
                        <strong className="text-[#166534]">{ev.booked_stalls || 0}</strong>
                      </div>
                    </div>

                    {ev.stall_types && ev.stall_types.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {ev.stall_types.map((st) => (
                          <span
                            key={st.id}
                            className="px-2.5 py-1 rounded-lg bg-[#FFFFFF] border border-[#0B1F5B] text-[11px] font-bold text-[#0B1F5B]"
                          >
                            {st.name} · {st.total_capacity} stalls · {formatPaiseToINR(st.price_paise)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: INTERCONNECTED VENDOR APPLICATIONS & STALL PASSES */}
      {activeTab === 'applications' && (
        <div className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-6 sm:p-8 space-y-5">
          <div className="border-b-2 border-[#0B1F5B] pb-3">
            <h2 className="text-lg font-black text-[#0B1F5B]">
              Vendor Applications &amp; Stall Pass Issuance
            </h2>
            <p className="text-xs text-[#5C657E]">
              Approve verified vendors to instantly generate their Digital Stall Pass in the Vendor Dashboard.
            </p>
          </div>

          {passes.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#EEF1F9] border-2 border-dashed border-[#0B1F5B] text-center space-y-2">
              <Ticket className="w-9 h-9 text-[#0B1F5B] mx-auto" />
              <p className="text-sm font-bold text-[#0B1F5B]">No vendor stall applications yet.</p>
              <p className="text-xs text-[#5C657E]">
                When vendors apply for stalls on your published events, they will appear here with their Admin KYC badge.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {passes.map((p) => (
                <div
                  key={p.id}
                  className="p-5 rounded-2xl bg-[#EEF1F9] border-2 border-[#0B1F5B] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#0B1F5B] text-[#D6A63A] font-mono text-[10px] font-black">
                        {p.pass_code}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold inline-flex items-center gap-1 ${
                          p.vendor_kyc_status === 'verified'
                            ? 'bg-[#DCFCE7] text-[#166534]'
                            : 'bg-[#FEF3C7] text-[#92400E]'
                        }`}
                      >
                        <ShieldCheck className="w-3 h-3" />
                        KYC: {p.vendor_kyc_status || 'pending'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                          p.pass_status === 'issued'
                            ? 'bg-[#DCFCE7] text-[#166534]'
                            : p.application_status === 'rejected'
                            ? 'bg-[#FEE2E2] text-[#991B1B]'
                            : 'bg-[#FFFFFF] text-[#0B1F5B] border border-[#0B1F5B]'
                        }`}
                      >
                        {p.pass_status === 'issued'
                          ? `Pass Issued (${p.stall_number})`
                          : p.application_status}
                      </span>
                    </div>

                    <h3 className="text-base font-black text-[#0B1F5B]">
                      {p.business_name} ({p.vendor_name})
                    </h3>
                    <p className="text-xs text-[#5C657E]">
                      Event: <strong className="text-[#0B1F5B]">{p.event_title}</strong> ·{' '}
                      {p.stall_type_name} × {p.quantity} · {formatPaiseToINR(p.amount_paise)}
                    </p>
                    <p className="text-[11px] font-mono text-[#5C657E]">
                      {p.vendor_email} {p.vendor_phone ? `· ${p.vendor_phone}` : ''}{' '}
                      {p.vendor_shop_location ? `· Shop: ${p.vendor_shop_location}` : ''}
                    </p>
                  </div>

                  {p.application_status === 'pending' ? (
                    <div className="flex flex-wrap gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={decidingId === p.id}
                        onClick={() => handlePassDecision(p.id, 'approved')}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B1F5B] hover:bg-[#D6A63A] text-[#FFFFFF] hover:text-[#0B1F5B] border-2 border-[#0B1F5B] text-xs font-black transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Approve &amp; Issue Pass
                      </button>
                      <button
                        type="button"
                        disabled={decidingId === p.id}
                        onClick={() => handlePassDecision(p.id, 'rejected')}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FFFFFF] hover:bg-[#FEE2E2] text-[#991B1B] border-2 border-[#991B1B] text-xs font-black transition-colors cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1F5B]">
                      <Clock className="w-4 h-4 text-[#D6A63A]" />
                      <span>{p.pass_status === 'issued' ? 'Digital Pass Active' : 'Closed'}</span>
                    </div>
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
