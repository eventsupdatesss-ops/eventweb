// src/lib/utils.ts
// Common Utilities for Formatting, Styling, and Calculations

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Combines class names with Tailwind CSS conflicts resolved
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format integer paise into Indian Rupee display (e.g. 150000 paise -> ₹1,500)
 */
export function formatPaiseToINR(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: paise % 100 === 0 ? 0 : 2,
  }).format(rupees);
}

/**
 * Convert standard rupees to integer paise (e.g. 1500 -> 150000)
 */
export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

/**
 * Format ISO date string into readable Indian standard format (e.g. "15 Nov 2026, 10:00 AM")
 */
export function formatDateTime(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

/**
 * Format ISO date string into readable date only (e.g. "15 Nov 2026")
 */
export function formatDateOnly(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Resolve curated event cover photography for Chennai event formats
 */
export function getEventCoverImage(eventCategory?: string | null, eventId?: string | null): string {
  const cat = (eventCategory || '').toLowerCase();
  if (cat.includes('college') || eventId === '33333333-3333-3333-3333-333333333333') {
    return '/images/event-college-fest.jpg';
  }
  if (cat.includes('apartment') || eventId === '33333333-3333-3333-3333-333333333334') {
    return '/images/event-apartment-mela.jpg';
  }
  return '/images/hero-chennai-market.jpg';
}

/**
 * Build an automatic Google Maps link for an event venue or organizer location
 */
export function buildGoogleMapsUrl(
  venueName?: string | null,
  address?: string | null,
  city?: string | null,
  customUrl?: string | null
): string {
  const trimmedCustom = (customUrl || '').trim();
  if (trimmedCustom && /^https?:\/\//i.test(trimmedCustom)) {
    return trimmedCustom;
  }
  const query = [venueName, address, city].filter((part) => part && part.trim().length > 0).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query || 'Chennai, India')}`;
}
