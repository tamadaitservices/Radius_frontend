'use client';

import { MessageCircle } from 'lucide-react';
import { whatsappUrl } from '@/lib/utils';

interface Props {
  /** Seller's WhatsApp (or phone) number. */
  number: string | null | undefined;
  /** What the customer is asking about, e.g. a product or service name. */
  item: string;
  seller?: string;
  size?: 'sm' | 'lg';
  className?: string;
}

/**
 * Shown instead of a price when the seller keeps it private: opens WhatsApp with a ready message.
 * Without a number it falls back to plain text so there is never a dead button.
 */
export default function GetPricingButton({ number, item, seller, size = 'lg', className = '' }: Props) {
  const text = `Hi! I found ${seller ? `${seller} ` : 'you '}on RadiuYes. Could you share the price for *${item}*?`;
  const href = whatsappUrl(number, text);
  const base = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-5 py-3 text-sm';
  if (!href) return <span className={`text-xs font-semibold ${className}`} style={{ color: 'var(--text-muted)' }}>Price on request</span>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full font-bold text-white transition hover:brightness-95 ${base} ${className}`}
      style={{ background: '#25D366' }}
    >
      <MessageCircle size={size === 'sm' ? 13 : 16} />
      Get pricing
    </a>
  );
}
