// src/components/vendor/VendorOnboardingWizard.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { SessionUser } from '@/lib/auth';
import type { VendorRegistration } from '@/types/database';
import {
  User,
  Mail,
  Store,
  Phone,
  MapPin,
  Fingerprint,
  UploadCloud,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  FileText,
  Image as ImageIcon,
  Database,
} from 'lucide-react';

interface ProductImageDraft {
  id: string;
  image_url: string;
  image_path: string;
  fileName?: string;
}

const BUSINESS_CATEGORIES = [
  'Handmade Ceramics & Pottery',
  'Apparel & Sustainable Fashion',
  'Food & Beverage',
  'Jewelry & Accessories',
  'Home Decor & Lifestyle',
  'Art, Prints & Stationery',
  'Beauty & Wellness',
  'Commercial / Retail Brand',
  'Others',
];

export function VendorOnboardingWizard({
  session,
  initialRegistration,
}: {
  session: SessionUser;
  initialRegistration: VendorRegistration | null;
  supabaseConfigured?: boolean;
}) {
  const router = useRouter();

  // Basic Vendor & Brand Details
  const [vendorName, setVendorName] = useState(
    initialRegistration?.vendor_name || session.name || ''
  );
  const [email, setEmail] = useState(initialRegistration?.email || session.email || '');
  const [businessName, setBusinessName] = useState(
    initialRegistration?.business_name || ''
  );
  const initialCat = initialRegistration?.business_category || BUSINESS_CATEGORIES[0];
  const isPresetCat = BUSINESS_CATEGORIES.includes(initialCat);
  const [businessCategory, setBusinessCategory] = useState(
    isPresetCat ? initialCat : 'Others'
  );
  const [customCategory, setCustomCategory] = useState(
    isPresetCat ? '' : initialCat
  );
  const [savedResult, setSavedResult] = useState<{
    persistedTo: 'supabase' | 'sandbox';
    status: string;
  } | null>(null);

  const isEmailLocked = Boolean(
    (session.email && session.email.trim().length > 0) ||
      (initialRegistration?.email && initialRegistration.email.trim().length > 0) ||
      savedResult
  );
  const isPhoneLocked = Boolean(
    (session.phone && session.phone.trim().length > 0) ||
      (initialRegistration?.contact_phone && initialRegistration.contact_phone.trim().length > 0) ||
      savedResult
  );
  const [contactPhone, setContactPhone] = useState(
    session.phone || initialRegistration?.contact_phone || ''
  );
  const [gstOrFssai, setGstOrFssai] = useState(
    initialRegistration?.gst_or_fssai || ''
  );
  const [businessDescription, setBusinessDescription] = useState(
    initialRegistration?.business_description || ''
  );

  // Shop Location Details
  const [shopLocation, setShopLocation] = useState(
    initialRegistration?.shop_location || ''
  );
  const [city, setCity] = useState(initialRegistration?.city || '');
  const [stateName, setStateName] = useState(initialRegistration?.state || '');
  const [pincode, setPincode] = useState(initialRegistration?.pincode || '');

  // Aadhaar KYC Details
  const [aadharNumber, setAadharNumber] = useState(
    initialRegistration?.aadhar_number || ''
  );
  const [aadharCardUrl, setAadharCardUrl] = useState(
    initialRegistration?.aadhar_card_url || ''
  );
  const [aadharCardPath, setAadharCardPath] = useState(
    initialRegistration?.aadhar_card_path || ''
  );
  const [aadharFileName, setAadharFileName] = useState('');
  const [uploadingAadhar, setUploadingAadhar] = useState(false);

  // Product Images (up to 5 files)
  const [productImages, setProductImages] = useState<ProductImageDraft[]>(
    initialRegistration?.products && initialRegistration.products.length > 0
      ? initialRegistration.products
          .filter((p) => Boolean(p.image_url))
          .slice(0, 5)
          .map((p) => ({
            id: p.id,
            image_url: p.image_url || '',
            image_path: p.image_path || '',
            fileName: p.name,
          }))
      : []
  );
  const [uploadingProducts, setUploadingProducts] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function formatAadharInput(val: string) {
    const digits = val.replace(/\D/g, '').slice(0, 12);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  }

  async function handleAadharUpload(file: File | undefined) {
    if (!file) return;
    setUploadingAadhar(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('kind', 'aadhar');
      const res = await fetch('/api/v1/vendor/upload', {
        method: 'POST',
        body: fd,
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error?.message || 'Aadhaar upload failed');
      setAadharCardUrl(payload.data.url);
      setAadharCardPath(payload.data.path);
      setAadharFileName(payload.data.fileName || file.name);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Aadhaar upload failed');
    } finally {
      setUploadingAadhar(false);
    }
  }

  async function handleProductImagesUpload(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;

    const remainingSlots = 5 - productImages.length;
    if (remainingSlots <= 0) {
      setError('You can upload up to 5 product images.');
      return;
    }

    const files = Array.from(fileList).slice(0, remainingSlots);
    setUploadingProducts(true);
    setError(null);

    try {
      const uploaded: ProductImageDraft[] = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('kind', 'product');
        const res = await fetch('/api/v1/vendor/upload', {
          method: 'POST',
          body: fd,
        });
        const payload = await res.json();
        if (!res.ok) {
          throw new Error(payload.error?.message || 'Product image upload failed');
        }
        uploaded.push({
          id: crypto.randomUUID(),
          image_url: payload.data.url,
          image_path: payload.data.path,
          fileName: payload.data.fileName || file.name,
        });
      }
      setProductImages((prev) => [...prev, ...uploaded].slice(0, 5));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Product image upload failed');
    } finally {
      setUploadingProducts(false);
    }
  }

  function removeProductImage(id: string) {
    setProductImages((prev) => prev.filter((p) => p.id !== id));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/v1/vendor/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vendor_name: vendorName,
          email,
          business_name: businessName,
          business_category:
            businessCategory === 'Others'
              ? customCategory.trim() || 'Others'
              : businessCategory,
          contact_phone: contactPhone,
          gst_or_fssai: gstOrFssai,
          business_description: businessDescription,
          shop_location: shopLocation,
          city,
          state: stateName,
          pincode,
          aadhar_number: aadharNumber.replace(/\D/g, ''),
          aadhar_card_path: aadharCardPath,
          aadhar_card_url: aadharCardUrl,
          products: productImages.map((img, idx) => ({
            name: `Product Image ${idx + 1}`,
            category:
              businessCategory === 'Others'
                ? customCategory.trim() || 'Others'
                : businessCategory,
            price_rupees: 0,
            description: null,
            image_path: img.image_path,
            image_url: img.image_url,
          })),
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error?.message || 'Failed to save vendor registration');
      }

      setSavedResult({
        persistedTo: payload.persistedTo,
        status: payload.data.verification_status,
      });
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save vendor registration');
    } finally {
      setSubmitting(false);
    }
  }

  const aadharDigitsCount = aadharNumber.replace(/\D/g, '').length;
  const completedSteps = [
    Boolean(vendorName && email && businessName && contactPhone),
    Boolean(shopLocation && city && stateName && pincode),
    Boolean(aadharDigitsCount === 12 && aadharCardUrl),
    Boolean(productImages.length > 0),
  ];
  const progressPercent = Math.round(
    (completedSteps.filter(Boolean).length / 4) * 100
  );

  if (savedResult) {
    return (
      <div className="py-8">
        <div className="max-w-2xl mx-auto bg-[#D6A63A] rounded-3xl border-2 border-[#0B1F5B] shadow-ink-lg p-8 sm:p-10 text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-[#0B1F5B] text-[#D6A63A] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-[#0B1F5B] text-[#D6A63A] text-[10px] font-mono font-bold uppercase tracking-wider">
              Submission Received
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B1F5B]">
              Our Team Will Reach You Soon!
            </h2>
            <p className="text-xs sm:text-sm text-[#0B1F5B]/85 font-medium leading-relaxed max-w-lg mx-auto">
              Thank you for registering with Event.updates. Meanwhile, join our WhatsApp group for live Chennai event updates or DM us on Instagram.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <a
              href="https://chat.whatsapp.com/GMRmjW49D3IAJ8a50aqV8u"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#0B1F5B] text-[#FFFFFF] border-2 border-[#0B1F5B] text-xs font-extrabold transition-colors shadow-ink-sm"
            >
              <span>Join WhatsApp Group</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <a
              href="https://www.instagram.com/event.updates_"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFFFFF] hover:bg-[#0B1F5B] text-[#0B1F5B] hover:text-[#FFFFFF] border-2 border-[#0B1F5B] text-xs font-extrabold transition-colors shadow-ink-sm"
            >
              <span>DM Us on Instagram</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <a
              href="tel:+918610873714"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#FFFFFF] hover:bg-[#EEF1F9] text-[#0B1F5B] border-2 border-[#0B1F5B] text-xs font-extrabold transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call +91 86108 73714</span>
            </a>

            <a
              href="tel:+919345877019"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#FFFFFF] hover:bg-[#EEF1F9] text-[#0B1F5B] border-2 border-[#0B1F5B] text-xs font-extrabold transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call +91 93458 77019</span>
            </a>

            <Link
              href="/vendor"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B1F5B] text-[#D6A63A] border-2 border-[#0B1F5B] text-xs font-extrabold hover:bg-[#FFFFFF] hover:text-[#0B1F5B] transition-colors"
            >
              Go to Vendor Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Live Completion Progress Strip */}
      <div className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#5C657E]">
              Event.updates Vendor Registration
            </span>
            <h2 className="text-lg font-black text-[#0B1F5B] mt-0.5">
              Vendor Profile, Aadhaar Verification &amp; Product Catalog
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#D6A63A] border-2 border-[#0B1F5B] text-xs font-mono font-black">
            <Database className="w-3.5 h-3.5" />
            {progressPercent}% COMPLETE
          </div>
        </div>

        <div className="h-3 w-full bg-[#EEF1F9] border border-[#0B1F5B] rounded-full overflow-hidden p-0.5">
          <div
            className="h-full bg-[#0B1F5B] rounded-full transition-all duration-300"
            style={{ width: `${Math.max(8, progressPercent)}%` }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[11px] font-bold">
          {[
            '01. Identity & Brand',
            '02. Shop Location',
            '03. Aadhaar & Upload',
            '04. Products & Photos',
          ].map((label, i) => (
            <div
              key={label}
              className={`px-3 py-2 rounded-xl border flex items-center justify-between ${
                completedSteps[i]
                  ? 'bg-[#D6A63A] border-[#0B1F5B] text-[#0B1F5B]'
                  : 'bg-[#EEF1F9] border-[#E0E0DA] text-[#5C657E]'
              }`}
            >
              <span>{label}</span>
              {completedSteps[i] && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-[#FFF2EF] border-2 border-[#D6A63A] text-[#D6A63A] text-xs font-bold flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-8">
        {/* SECTION 1: Vendor Name, Email & Necessary Business Details */}
        <section className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between border-b-2 border-[#0B1F5B] pb-3">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#5C657E]">
                Step 01
              </span>
              <h3 className="text-xl font-black text-[#0B1F5B]">
                Vendor Identity &amp; Necessary Details
              </h3>
            </div>
            <Store className="w-5 h-5 text-[#0B1F5B]" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-[#0B1F5B] mb-1.5">
                Vendor Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#5C657E] absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                  placeholder="Your legal full name"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-[#EEF1F9] border-2 border-[#0B1F5B] rounded-xl text-xs font-semibold text-[#0B1F5B] focus:outline-none focus:bg-[#FFFFFF]"
                />
              </div>
            </div>

            <div>
              <label className="flex items-center justify-between text-xs font-extrabold text-[#0B1F5B] mb-1.5">
                <span>Email Address *</span>
                {isEmailLocked && (
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#EEF1F9] border border-[#0B1F5B] text-[#5C657E]">
                    Locked
                  </span>
                )}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#5C657E] absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  readOnly={isEmailLocked}
                  disabled={isEmailLocked}
                  tabIndex={isEmailLocked ? -1 : 0}
                  value={email}
                  onChange={(e) => {
                    if (!isEmailLocked) setEmail(e.target.value);
                  }}
                  placeholder="vendor@brand.in"
                  className={`w-full pl-10 pr-3.5 py-2.5 border-2 border-[#0B1F5B] rounded-xl text-xs font-semibold focus:outline-none ${
                    isEmailLocked
                      ? 'bg-[#EEF1F9] text-[#5C657E] cursor-not-allowed'
                      : 'bg-[#EEF1F9] text-[#0B1F5B] focus:bg-[#FFFFFF]'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#0B1F5B] mb-1.5">
                Brand / Shop Name *
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Clay & Craft Studio"
                className="w-full px-3.5 py-2.5 bg-[#EEF1F9] border-2 border-[#0B1F5B] rounded-xl text-xs font-semibold text-[#0B1F5B] focus:outline-none focus:bg-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#0B1F5B] mb-1.5">
                Primary Category *
              </label>
              <select
                value={businessCategory}
                onChange={(e) => setBusinessCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#EEF1F9] border-2 border-[#0B1F5B] rounded-xl text-xs font-semibold text-[#0B1F5B] focus:outline-none focus:bg-[#FFFFFF]"
              >
                {BUSINESS_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {businessCategory === 'Others' && (
                <input
                  type="text"
                  required
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Specify your category *"
                  className="mt-2 w-full px-3.5 py-2.5 bg-[#FFFFFF] border-2 border-[#0B1F5B] rounded-xl text-xs font-semibold text-[#0B1F5B] focus:outline-none"
                />
              )}
            </div>

            <div>
              <label className="flex items-center justify-between text-xs font-extrabold text-[#0B1F5B] mb-1.5">
                <span>Contact Phone Number *</span>
                {isPhoneLocked && (
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#EEF1F9] border border-[#0B1F5B] text-[#5C657E]">
                    Locked
                  </span>
                )}
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#5C657E] absolute left-3.5 top-3" />
                <input
                  type="tel"
                  required
                  readOnly={isPhoneLocked}
                  disabled={isPhoneLocked}
                  tabIndex={isPhoneLocked ? -1 : 0}
                  value={contactPhone}
                  onChange={(e) => {
                    if (!isPhoneLocked) setContactPhone(e.target.value);
                  }}
                  placeholder="+91 98765 43210"
                  className={`w-full pl-10 pr-3.5 py-2.5 border-2 border-[#0B1F5B] rounded-xl text-xs font-semibold focus:outline-none ${
                    isPhoneLocked
                      ? 'bg-[#EEF1F9] text-[#5C657E] cursor-not-allowed'
                      : 'bg-[#EEF1F9] text-[#0B1F5B] focus:bg-[#FFFFFF]'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#0B1F5B] mb-1.5">
                GSTIN / FSSAI / Udyam Number (Optional)
              </label>
              <input
                type="text"
                value={gstOrFssai}
                onChange={(e) => setGstOrFssai(e.target.value)}
                placeholder="e.g. 29ABCDE1234F1Z5"
                className="w-full px-3.5 py-2.5 bg-[#EEF1F9] border-2 border-[#0B1F5B] rounded-xl text-xs font-semibold text-[#0B1F5B] focus:outline-none focus:bg-[#FFFFFF]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-extrabold text-[#0B1F5B] mb-1.5">
                Brand &amp; Stall Story *
              </label>
              <textarea
                rows={2}
                required
                value={businessDescription}
                onChange={(e) => setBusinessDescription(e.target.value)}
                placeholder="Tell us about your craft, stall setup requirements, and exhibition experience..."
                className="w-full px-3.5 py-2.5 bg-[#EEF1F9] border-2 border-[#0B1F5B] rounded-xl text-xs font-medium text-[#0B1F5B] focus:outline-none focus:bg-[#FFFFFF]"
              />
            </div>
          </div>
        </section>

        {/* SECTION 2: Shop Location */}
        <section className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between border-b-2 border-[#0B1F5B] pb-3">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#5C657E]">
                Step 02
              </span>
              <h3 className="text-xl font-black text-[#0B1F5B]">Shop Location Details</h3>
            </div>
            <MapPin className="w-5 h-5 text-[#0B1F5B]" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-3">
              <label className="block text-xs font-extrabold text-[#0B1F5B] mb-1.5">
                Full Shop / Workshop / Studio Address *
              </label>
              <input
                type="text"
                required
                value={shopLocation}
                onChange={(e) => setShopLocation(e.target.value)}
                placeholder="Building no., street, landmark, locality"
                className="w-full px-3.5 py-2.5 bg-[#EEF1F9] border-2 border-[#0B1F5B] rounded-xl text-xs font-semibold text-[#0B1F5B] focus:outline-none focus:bg-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#0B1F5B] mb-1.5">City *</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Bengaluru"
                className="w-full px-3.5 py-2.5 bg-[#EEF1F9] border-2 border-[#0B1F5B] rounded-xl text-xs font-semibold text-[#0B1F5B] focus:outline-none focus:bg-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#0B1F5B] mb-1.5">State *</label>
              <input
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="e.g. Karnataka"
                className="w-full px-3.5 py-2.5 bg-[#EEF1F9] border-2 border-[#0B1F5B] rounded-xl text-xs font-semibold text-[#0B1F5B] focus:outline-none focus:bg-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#0B1F5B] mb-1.5">Pincode *</label>
              <input
                type="text"
                required
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="560038"
                className="w-full px-3.5 py-2.5 bg-[#EEF1F9] border-2 border-[#0B1F5B] rounded-xl text-xs font-mono font-bold text-[#0B1F5B] focus:outline-none focus:bg-[#FFFFFF]"
              />
            </div>
          </div>
        </section>

        {/* SECTION 3: Aadhaar Number & Aadhaar Card Upload */}
        <section className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between border-b-2 border-[#0B1F5B] pb-3">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#5C657E]">
                Step 03
              </span>
              <h3 className="text-xl font-black text-[#0B1F5B]">
                Aadhaar Number &amp; Aadhaar Card Upload
              </h3>
            </div>
            <Fingerprint className="w-5 h-5 text-[#0B1F5B]" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="space-y-3">
              <label className="block text-xs font-extrabold text-[#0B1F5B]">
                12-Digit Aadhaar Number *
              </label>
              <input
                type="text"
                required
                value={formatAadharInput(aadharNumber)}
                onChange={(e) => setAadharNumber(e.target.value.replace(/\D/g, '').slice(0, 12))}
                placeholder="XXXX XXXX XXXX"
                className="w-full px-4 py-3 bg-[#EEF1F9] border-2 border-[#0B1F5B] rounded-xl text-sm font-mono font-black tracking-widest text-[#0B1F5B] focus:outline-none focus:bg-[#FFFFFF]"
              />
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className={aadharDigitsCount === 12 ? 'text-[#16A34A] font-bold' : 'text-[#5C657E]'}>
                  {aadharDigitsCount}/12 digits entered
                </span>
                <span className="text-[#5C657E]">Encrypted &amp; Admin-only</span>
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-extrabold text-[#0B1F5B]">
                Upload Aadhaar Card (Image or PDF) *
              </label>

              <label className="block border-2 border-dashed border-[#0B1F5B] rounded-2xl bg-[#EEF1F9] hover:bg-[#D6A63A]/25 p-5 text-center cursor-pointer transition-colors">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  className="hidden"
                  onChange={(e) => handleAadharUpload(e.target.files?.[0])}
                />
                {uploadingAadhar ? (
                  <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#0B1F5B]">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Uploading Aadhaar document...
                  </div>
                ) : aadharCardUrl ? (
                  <div className="space-y-2">
                    {aadharCardUrl.endsWith('.pdf') ? (
                      <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0B1F5B] text-[#D6A63A] text-xs font-mono font-bold">
                        <FileText className="w-4 h-4" />
                        {aadharFileName || 'Aadhaar PDF Uploaded'}
                      </div>
                    ) : (
                      <img
                        src={aadharCardUrl}
                        alt="Aadhaar preview"
                        className="h-28 w-auto mx-auto rounded-xl border-2 border-[#0B1F5B] object-cover"
                      />
                    )}
                    <div className="text-[11px] font-bold text-[#16A34A] flex items-center justify-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Uploaded! Click to replace file
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <UploadCloud className="w-7 h-7 mx-auto text-[#0B1F5B]" />
                    <div className="text-xs font-extrabold text-[#0B1F5B]">
                      Click to Upload Aadhaar Card
                    </div>
                    <div className="text-[11px] text-[#5C657E]">
                      JPG, PNG, WEBP or PDF · Max 5MB
                    </div>
                  </div>
                )}
              </label>
            </div>
          </div>
        </section>

        {/* SECTION 4: Product Images (Up to 5 files) */}
        <section className="bg-[#FFFFFF] rounded-3xl border-2 border-[#0B1F5B] shadow-ink p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#0B1F5B] pb-3">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#5C657E]">
                Step 04
              </span>
              <h3 className="text-xl font-black text-[#0B1F5B]">Product Images</h3>
            </div>

            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#D6A63A] border border-[#0B1F5B] text-[11px] font-mono font-bold text-[#0B1F5B]">
              {productImages.length} / 5 Uploaded
            </span>
          </div>

          {/* Multi-file Upload Dropzone */}
          {productImages.length < 5 && (
            <label className="block border-2 border-dashed border-[#0B1F5B] rounded-2xl bg-[#EEF1F9] hover:bg-[#D6A63A]/20 p-7 text-center cursor-pointer transition-colors">
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  handleProductImagesUpload(e.target.files);
                  e.target.value = '';
                }}
              />
              {uploadingProducts ? (
                <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#0B1F5B]">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Uploading product images...
                </div>
              ) : (
                <div className="space-y-1.5">
                  <ImageIcon className="w-8 h-8 mx-auto text-[#0B1F5B]" />
                  <div className="text-sm font-extrabold text-[#0B1F5B]">
                    Click to Upload Product Images *
                  </div>
                  <div className="text-xs text-[#5C657E]">
                    Upload up to 5 files (JPG, PNG, WEBP · No file size limit)
                  </div>
                </div>
              )}
            </label>
          )}

          {/* Uploaded Product Images Grid */}
          {productImages.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {productImages.map((img, idx) => (
                <div
                  key={img.id}
                  className="relative group rounded-2xl border-2 border-[#0B1F5B] bg-[#EEF1F9] overflow-hidden shadow-ink-sm"
                >
                  <img
                    src={img.image_url}
                    alt={`Product ${idx + 1}`}
                    className="h-32 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeProductImage(img.id)}
                    aria-label="Remove product image"
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#0B1F5B] text-[#FFFFFF] hover:bg-[#D6A63A] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <div className="px-2.5 py-1.5 text-[10px] font-mono font-bold text-[#0B1F5B] truncate bg-[#FFFFFF] border-t border-[#0B1F5B]">
                    Image #{idx + 1}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Final Submit Button */}
        <button
          type="submit"
          disabled={submitting || uploadingAadhar || uploadingProducts}
          className="w-full py-4 px-6 rounded-2xl bg-[#0B1F5B] hover:bg-[#D6A63A] text-[#FFFFFF] hover:text-[#0B1F5B] border-2 border-[#0B1F5B] font-black text-sm flex items-center justify-center gap-2.5 transition-all shadow-ink cursor-pointer disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Saving Your Vendor Profile &amp; Product Catalog...
            </>
          ) : (
            <>
              <Database className="w-5 h-5" />
              Save Vendor Profile, Aadhaar &amp; Product Catalog
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
