import { formatPrice } from '@/lib/utils';

export interface ServiceOffering {
  id: string;
  title: string;
  description?: string | null;
  priceType: 'FIXED' | 'PER_HOUR' | 'FROM';
  /** null when the provider keeps the price private. */
  price: number | null;
  hidePrice?: boolean;
}

/** "From ₹500", "₹500 / hour" or "₹500". */
export function offeringPrice(o: Pick<ServiceOffering, 'priceType' | 'price'> & { hidePrice?: boolean }): string {
  if (o.hidePrice || o.price == null) return 'Price on request';
  const price = formatPrice(o.price);
  if (o.priceType === 'PER_HOUR') return `${price} / hour`;
  if (o.priceType === 'FIXED') return price;
  return `From ${price}`;
}
