// src/app/vendor/bookings/[id]/pay/page.tsx
import { notFound, redirect } from 'next/navigation';
import { DataService } from '@/services/dataService';
import { formatPaiseToINR, formatDateOnly } from '@/lib/utils';
import { CheckoutButton } from '@/components/bookings/CheckoutButton';
import { 
  Calendar, 
  MapPin, 
  Clock, 
  AlertCircle 
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function BookingPaymentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const booking = await DataService.getBookingById(id);

  if (!booking) {
    notFound();
  }

  if (booking.status === 'confirmed') {
    redirect('/vendor/bookings');
  }

  const isHoldExpired = new Date(booking.hold_expires_at) <= new Date();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-[#DDB24A]/30 pb-5">
        <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#DDB24A]">
          ✦ Payment Checkout
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF] tracking-tight mt-1">
          Confirm Your{' '}
          <span className="text-gold-gradient">Stall Booking</span>
        </h1>
        <p className="text-sm text-[#B8C4E0] mt-1">
          Review approved booking summary and complete payment via Razorpay.
        </p>
      </div>

      {/* Hold Expiry Banner */}
      <div
        className={`p-4 rounded-2xl border flex items-center justify-between ${
          isHoldExpired
            ? 'bg-red-500/15 border-red-400/40 text-red-200'
            : 'silk-glass-soft text-[#FFFFFF]'
        }`}
      >
        <div className="flex items-center gap-3">
          <Clock className={`w-5 h-5 ${isHoldExpired ? 'text-red-300' : 'text-[#DDB24A]'}`} />
          <div>
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#DDB24A]">
              {isHoldExpired ? 'Reservation Hold Expired' : 'Active 30-Minute Hold'}
            </div>
            <div className="text-sm font-semibold text-[#FFFFFF]">
              {isHoldExpired
                ? 'The 30-minute reservation hold has passed. Capacity released.'
                : `Hold expires at: ${new Date(booking.hold_expires_at).toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}`}
            </div>
          </div>
        </div>
        {!isHoldExpired && (
          <span className="text-xs font-bold px-3 py-1 btn-gold-silk rounded-full">
            Hold Active
          </span>
        )}
      </div>

      {/* Itemized Order Breakdown */}
      <div className="silk-glass-card rounded-3xl p-6 sm:p-8 space-y-6">
        <h2 className="text-base font-bold text-[#FFFFFF] border-b border-[#DDB24A]/25 pb-3">
          Booking Summary
        </h2>

        <div className="space-y-4 text-sm">
          <div className="flex justify-between items-start">
            <div>
              <div className="font-bold text-[#FFFFFF]">{booking.event?.title}</div>
              <div className="text-xs text-[#C8D3EE] flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#DDB24A]" />
                {booking.event?.venue_name}, {booking.event?.city}
              </div>
            </div>
            <div className="text-xs font-medium text-[#DDB24A]">
              {formatDateOnly(booking.event?.starts_at || '')}
            </div>
          </div>

          <div className="p-4 silk-glass-soft rounded-xl space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#B8C4E0]">Stall Category:</span>
              <span className="font-bold text-[#FFFFFF]">{booking.stall_type?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#B8C4E0]">Allocated Quantity:</span>
              <span className="font-bold text-[#FFFFFF]">{booking.quantity} stall(s)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#B8C4E0]">Unit Rate:</span>
              <span className="font-semibold text-[#FFFFFF]">
                {formatPaiseToINR(booking.unit_price_paise)}
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-[#DDB24A]/25 flex justify-between items-center text-base">
            <span className="font-bold text-[#FFFFFF]">Total Payable Amount:</span>
            <span className="text-2xl font-black text-gold-gradient">
              {formatPaiseToINR(booking.total_amount_paise)}
            </span>
          </div>
        </div>

        {/* Checkout Component */}
        {!isHoldExpired ? (
          <CheckoutButton
            bookingId={booking.id}
            totalAmountPaise={booking.total_amount_paise}
            holdExpiresAt={booking.hold_expires_at}
          />
        ) : (
          <div className="text-center py-4 text-xs text-red-300 font-semibold">
            Hold has expired. Please return to the exhibition page to re-apply.
          </div>
        )}
      </div>
    </div>
  );
}
