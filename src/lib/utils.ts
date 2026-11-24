import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)}m`;
  return `${km.toFixed(1)}km`;
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

/** "₹35,000" for a fixed price, "₹35,000 – ₹60,000" when the seller enabled an expected range. */
export function formatListingPrice(l: { price: number; priceRangeEnabled?: boolean; priceMax?: number | null }): string {
  return l.priceRangeEnabled && l.priceMax ? `${formatPrice(l.price)} – ${formatPrice(l.priceMax)}` : formatPrice(l.price);
}

export function getTimeLeft(expiresAt: string): string {
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return 'Expired';
  const mins = Math.floor(diff / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Category icons/labels (Shops, Resale, Places, Food) are admin-managed — see
// `useCategories(module)` (hooks/useCategories.ts), which fetches `GET /api/categories?module=`.

export const LISTING_CONDITION_LABELS: Record<string, string> = {
  NEW: 'New',
  LIKE_NEW: 'Like New',
  USED_GOOD: 'Used - Good',
  USED_FAIR: 'Used - Fair',
};


/** wa.me link for an Indian mobile number (10 digits, or already with 91), or null if there is no usable number. */
export function whatsappUrl(number: string | null | undefined, text: string): string | null {
  const digits = (number ?? '').replace(/\D/g, '');
  const full = digits.length === 10 ? `91${digits}` : digits.length === 12 && digits.startsWith('91') ? digits : '';
  return full ? `https://wa.me/${full}?text=${encodeURIComponent(text)}` : null;
}
