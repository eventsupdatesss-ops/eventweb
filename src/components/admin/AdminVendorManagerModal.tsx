// src/components/admin/AdminVendorManagerModal.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { VendorRegistration, VendorVerificationStatus } from '@/types/database';
import { Plus, Pencil, Save, Loader2, AlertCircle } from 'lucide-react';
import { ModalOverlay } from '@/components/ui/ModalOverlay';

export function AdminVendorManagerModal({ vendor }: { vendor?: VendorRegistration }) {
  const router = useRouter();
  const isEdit = Boolean(vendor);
  const [open, setOpen] = useState(false);

  const [vendorName, setVendorName] = useState(vendor?.vendor_name || '');
  const [email, setEmail] = useState(vendor?.email || '');
  const [businessName, setBusinessName] = useState(vendor?.business_name || '');
  const [businessCategory, setBusinessCategory] = useState(
    vendor?.business_category || 'Handmade & Crafts'
  );
  const [contactPhone, setContactPhone] = useState(vendor?.contact_phone || '');
  const [shopLocation, setShopLocation] = useState(vendor?.shop_location || '');
  const [city, setCity] = useState(vendor?.city || 'Chennai');
  const [stateName, setStateName] = useState(vendor?.state || 'Tamil Nadu');
  const [pincode, setPincode] = useState(vendor?.pincode || '');
  const [gstOrFssai, setGstOrFssai] = useState(vendor?.gst_or_fssai || '');
  const [verificationStatus, setVerificationStatus] = useState<VendorVerificationStatus>(
    vendor?.verification_status || 'verified'
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openModal() {
    if (vendor) {
      setVendorName(vendor.vendor_name);
      setEmail(vendor.email);
      setBusinessName(vendor.business_name);
      setBusinessCategory(vendor.business_category);
      setContactPhone(vendor.contact_phone);
      setShopLocation(vendor.shop_location);
      setCity(vendor.city);
      setStateName(vendor.state);
      setPincode(vendor.pincode);
      setGstOrFssai(vendor.gst_or_fssai || '');
      setVerificationStatus(vendor.verification_status);
    }
    setError(null);
    setOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const endpoint = isEdit ? `/api/v1/admin/vendors/${vendor!.id}` : '/api/v1/admin/vendors';
      const res = await fetch(endpoint, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vendor_name: vendorName,
          email,
          business_name: businessName,
          business_category: businessCategory,
          contact_phone: contactPhone,
          shop_location: shopLocation,
          city,
          state: stateName,
          pincode,
          gst_or_fssai: gstOrFssai || null,
          verification_status: verificationStatus,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message || 'Failed to save vendor');
      setOpen(false);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save vendor');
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
            ? 'px-3.5 py-2 rounded-full silk-glass-soft hover:border-[#DDB24A] text-xs font-bold text-[#F7E3A8] inline-flex items-center gap-1.5 cursor-pointer'
            : 'px-4 py-2 rounded-full btn-gold-silk text-xs font-black inline-flex items-center gap-1.5 cursor-pointer'
        }
      >
        {isEdit ? <Pencil className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
        {isEdit ? 'Edit' : 'Add Vendor'}
      </button>

      <ModalOverlay
        open={open}
        onClose={() => setOpen(false)}
        title={isEdit ? 'Edit Vendor Details' : 'Add New Vendor'}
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
                  <span className="text-xs font-bold text-[#DDB24A]">Category *</span>
                  <input
                    type="text"
                    required
                    value={businessCategory}
                    onChange={(e) => setBusinessCategory(e.target.value)}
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
                  <span className="text-xs font-bold text-[#DDB24A]">Status</span>
                  <select
                    value={verificationStatus}
                    onChange={(e) => setVerificationStatus(e.target.value as VendorVerificationStatus)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040A1E]/90 border border-[#DDB24A]/35 text-[#FFFFFF] text-xs font-semibold focus:outline-none focus:border-[#DDB24A]"
                  >
                    <option value="verified" className="bg-[#07143D]">Verified</option>
                    <option value="pending_review" className="bg-[#07143D]">Pending Review</option>
                    <option value="rejected" className="bg-[#07143D]">Rejected</option>
                  </select>
                </label>

                <label className="sm:col-span-2 block space-y-1">
                  <span className="text-xs font-bold text-[#DDB24A]">Shop Location / Address</span>
                  <input
                    type="text"
                    value={shopLocation}
                    onChange={(e) => setShopLocation(e.target.value)}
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
                  <span className="text-xs font-bold text-[#DDB24A]">GST / FSSAI (Optional)</span>
                  <input
                    type="text"
                    value={gstOrFssai}
                    onChange={(e) => setGstOrFssai(e.target.value)}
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
                {isEdit ? 'Save Vendor Changes' : 'Add Vendor'}
              </button>
        </form>
      </ModalOverlay>
    </>
  );
}

