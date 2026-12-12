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

  // Aadhaar Upload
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

  const completedSteps = [
    Boolean(vendorName && email && businessName && contactPhone),
    Boolean(shopLocation && city && stateName && pincode),
    Boolean(aadharCardUrl),
    Boolean(productImages.length > 0),
  ];
  const progressPercent = Math.round(
    (completedSteps.filter(Boolean).length / 4) * 100
  );

  if (savedResult) {
    return (
      <div className="py-8">
        <div className="max-w-2xl mx-auto silk-glass-card rounded-3xl p-8 sm:p-10 text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl btn-gold-silk flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-[#07143D]" />
          </div>

          <div className="space-y-2">
            <span className="inline-block px-3.5 py-1 rounded-full btn-gold-silk text-[10px] font-mono font-bold uppercase tracking-wider">
              ✦ Submission Received
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#FFFFFF]">
              Our Team Will{' '}
              <span className="text-gold-gradient">
                Reach You Soon!
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-[#C8D3EE] font-medium leading-relaxed max-w-lg mx-auto">
              Thank you for registering with Event.updates. Meanwhile, join our WhatsApp group for live Chennai event updates or DM us on Instagram.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <a
              href="https://chat.whatsapp.com/GMRmjW49D3IAJ8a50aqV8u"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#25D366] hover:bg-[#1EB856] text-[#FFFFFF] text-xs font-extrabold transition-colors shadow-lg"
            >
              <span>Join WhatsApp Group</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <a
              href="https://www.instagram.com/event.updates_"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 text-[#FFFFFF] border border-[#DDB24A]/45 text-xs font-extrabold transition-colors"
            >
              <span>DM Us on Instagram</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <a
              href="tel:+918610873714"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full silk-glass-soft hover:border-[#DDB24A] text-[#F7E3A8] text-xs font-extrabold transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call +91 86108 73714</span>
            </a>

            <a
              href="tel:+919345877019"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full silk-glass-soft hover:border-[#DDB24A] text-[#F7E3A8] text-xs font-extrabold transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call +91 93458 77019</span>
            </a>

            <Link
              href="/vendor"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full btn-gold-silk text-xs font-extrabold transition-all"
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
    <div className="space-y-6">
      {error && (
        <div className="p-4 rounded-2xl bg-red-500/15 border border-red-400/45 text-red-200 text-xs font-bold flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Box 1: Vendor Profile & Aadhaar Upload */}
        <div className="bg-gradient-to-br from-[#0B1F5B]/82 via-[#040919]/92 to-[#02040A]/96 backdrop-blur-2xl border border-[#DDB24A]/45 shadow-[0_24px_65px_rgba(0,0,0,0.92),0_0_32px_rgba(11,31,91,0.45)] rounded-[28px] p-6 sm:p-10 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-[#DDB24A] mb-1.5">
                Vendor Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#DDB24A] absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                  placeholder="Your legal full name"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-[#040A1E]/75 border border-[#DDB24A]/35 rounded-xl text-xs font-semibold text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
                />
              </div>
            </div>

            <div>
              <label className="flex items-center justify-between text-xs font-extrabold text-[#DDB24A] mb-1.5">
                <span>Email Address *</span>
                {isEmailLocked && (
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-white/10 border border-[#DDB24A]/35 text-[#C8D3EE]">
                    Locked
                  </span>
                )}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#DDB24A] absolute left-3.5 top-3" />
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
                  className={`w-full pl-10 pr-3.5 py-2.5 border border-[#DDB24A]/35 rounded-xl text-xs font-semibold focus:outline-none ${
                    isEmailLocked
                      ? 'bg-[#040A1E]/50 text-[#8F9EC4] cursor-not-allowed'
                      : 'bg-[#040A1E]/75 text-[#FFFFFF] placeholder-[#7D8BB2] focus:border-[#DDB24A]'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#DDB24A] mb-1.5">
                Brand / Shop Name *
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Clay & Craft Studio"
                className="w-full px-3.5 py-2.5 bg-[#040A1E]/75 border border-[#DDB24A]/35 rounded-xl text-xs font-semibold text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#DDB24A] mb-1.5">
                Primary Category *
              </label>
              <select
                value={businessCategory}
                onChange={(e) => setBusinessCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#040A1E]/85 border border-[#DDB24A]/35 rounded-xl text-xs font-semibold text-[#FFFFFF] focus:outline-none focus:border-[#DDB24A]"
              >
                {BUSINESS_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-[#07143D] text-[#FFFFFF]">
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
                  className="mt-2 w-full px-3.5 py-2.5 bg-[#040A1E]/75 border border-[#DDB24A]/35 rounded-xl text-xs font-semibold text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
                />
              )}
            </div>

            <div>
              <label className="flex items-center justify-between text-xs font-extrabold text-[#DDB24A] mb-1.5">
                <span>Contact Phone Number *</span>
                {isPhoneLocked && (
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-white/10 border border-[#DDB24A]/35 text-[#C8D3EE]">
                    Locked
                  </span>
                )}
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#DDB24A] absolute left-3.5 top-3" />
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
                  className={`w-full pl-10 pr-3.5 py-2.5 border border-[#DDB24A]/35 rounded-xl text-xs font-semibold focus:outline-none ${
                    isPhoneLocked
                      ? 'bg-[#040A1E]/50 text-[#8F9EC4] cursor-not-allowed'
                      : 'bg-[#040A1E]/75 text-[#FFFFFF] placeholder-[#7D8BB2] focus:border-[#DDB24A]'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#DDB24A] mb-1.5">
                GSTIN / FSSAI / Udyam Number (Optional)
              </label>
              <input
                type="text"
                value={gstOrFssai}
                onChange={(e) => setGstOrFssai(e.target.value)}
                placeholder="e.g. 29ABCDE1234F1Z5"
                className="w-full px-3.5 py-2.5 bg-[#040A1E]/75 border border-[#DDB24A]/35 rounded-xl text-xs font-semibold text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
              />
            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#DDB24A]/20">
            <div className="sm:col-span-3">
              <label className="block text-xs font-extrabold text-[#DDB24A] mb-1.5">
                Full Shop / Workshop / Studio Address *
              </label>
              <input
                type="text"
                required
                value={shopLocation}
                onChange={(e) => setShopLocation(e.target.value)}
                placeholder="Building no., street, landmark, locality"
                className="w-full px-3.5 py-2.5 bg-[#040A1E]/75 border border-[#DDB24A]/35 rounded-xl text-xs font-semibold text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#DDB24A] mb-1.5">City *</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Bengaluru"
                className="w-full px-3.5 py-2.5 bg-[#040A1E]/75 border border-[#DDB24A]/35 rounded-xl text-xs font-semibold text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#DDB24A] mb-1.5">State *</label>
              <input
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="e.g. Karnataka"
                className="w-full px-3.5 py-2.5 bg-[#040A1E]/75 border border-[#DDB24A]/35 rounded-xl text-xs font-semibold text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#DDB24A] mb-1.5">Pincode *</label>
              <input
                type="text"
                required
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="560038"
                className="w-full px-3.5 py-2.5 bg-[#040A1E]/75 border border-[#DDB24A]/35 rounded-xl text-xs font-mono font-bold text-[#FFFFFF] placeholder-[#7D8BB2] focus:outline-none focus:border-[#DDB24A]"
              />
            </div>
          </div>

          {/* Aadhaar Upload */}
          <div className="space-y-2 pt-2 border-t border-[#DDB24A]/20">
            <label className="block text-xs font-extrabold text-[#DDB24A]">
              Aadhaar Card Upload *
            </label>
            <label className="block border-2 border-dashed border-[#DDB24A]/45 rounded-2xl silk-glass-soft hover:border-[#F7E3A8] p-6 text-center cursor-pointer transition-colors">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="hidden"
                onChange={(e) => handleAadharUpload(e.target.files?.[0])}
              />
              {uploadingAadhar ? (
                <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#F7E3A8]">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uploading...
                </div>
              ) : aadharCardUrl ? (
                <div className="space-y-2">
                  {aadharCardUrl.endsWith('.pdf') ? (
                    <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl btn-gold-silk text-xs font-mono font-bold">
                      <FileText className="w-4 h-4" />
                      {aadharFileName || 'Aadhaar PDF Uploaded'}
                    </div>
                  ) : (
                    <img
                      src={aadharCardUrl}
                      alt="Aadhaar preview"
                      className="h-24 w-auto mx-auto rounded-xl border border-[#DDB24A]/45 object-cover"
                    />
                  )}
                  <div className="text-[11px] font-bold text-[#4ADE80] flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Uploaded · Click to replace
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <UploadCloud className="w-7 h-7 mx-auto text-[#DDB24A]" />
                  <div className="text-xs font-extrabold text-[#FFFFFF]">
                    Upload Aadhaar Card
                  </div>
                  <div className="text-[11px] text-[#B8C4E0]">
                    JPG, PNG, WEBP or PDF
                  </div>
                </div>
              )}
            </label>
          </div>
        </div>

        {/* Box 2: Product Images (0/5) + Save Button */}
        <div className="bg-gradient-to-br from-[#0B1F5B]/82 via-[#040919]/92 to-[#02040A]/96 backdrop-blur-2xl border border-[#DDB24A]/45 shadow-[0_24px_65px_rgba(0,0,0,0.92),0_0_32px_rgba(11,31,91,0.45)] rounded-[28px] p-6 sm:p-10 space-y-6">
          <div className="space-y-2">
            <label className="block text-xs font-extrabold text-[#DDB24A]">
              Product Images ({productImages.length}/5) *
            </label>
            {productImages.length < 5 && (
              <label className="block border-2 border-dashed border-[#DDB24A]/45 rounded-2xl silk-glass-soft hover:border-[#F7E3A8] p-6 text-center cursor-pointer transition-colors">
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
                  <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#F7E3A8]">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Uploading...
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <ImageIcon className="w-7 h-7 mx-auto text-[#DDB24A]" />
                    <div className="text-xs font-extrabold text-[#FFFFFF]">
                      Upload Product Images
                    </div>
                    <div className="text-[11px] text-[#B8C4E0]">
                      Up to 5 photos (JPG, PNG, WEBP)
                    </div>
                  </div>
                )}
              </label>
            )}
          </div>

          {/* Uploaded Product Images Grid */}
          {productImages.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {productImages.map((img, idx) => (
                <div
                  key={img.id}
                  className="relative group rounded-2xl border border-[#DDB24A]/40 silk-glass-soft overflow-hidden"
                >
                  <img
                    src={img.image_url}
                    alt={`Product ${idx + 1}`}
                    className="h-28 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeProductImage(img.id)}
                    aria-label="Remove product image"
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#07143D]/90 text-[#FFFFFF] hover:bg-[#DDB24A] hover:text-[#07143D] border border-[#DDB24A]/50 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <div className="px-2.5 py-1.5 text-[10px] font-mono font-bold text-[#F7E3A8] truncate bg-[#040A1E]/85 border-t border-[#DDB24A]/30">
                    Image #{idx + 1}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Save Button */}
          <button
            type="submit"
            disabled={submitting || uploadingAadhar || uploadingProducts}
            className="w-full py-4 px-6 rounded-full btn-gold-silk font-black text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <span>Save Profile</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
