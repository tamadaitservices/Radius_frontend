'use client';

interface Props {
  price: string;
  priceMax: string;
  rangeEnabled: boolean;
  onPrice: (v: string) => void;
  onPriceMax: (v: string) => void;
  onToggle: (v: boolean) => void;
  compact?: boolean;
}

const inputCls = 'w-full pl-7 pr-3 border-2 border-gray-200 rounded-2xl text-sm focus:border-[var(--brand)] focus:outline-none';

/** Fixed price by default; an opt-in toggle swaps it for an expected from–to range. */
export default function PriceFields({ price, priceMax, rangeEnabled, onPrice, onPriceMax, onToggle, compact }: Props) {
  const pad = compact ? 'py-2' : 'py-2.5';
  return (
    <div className="space-y-2">
      <div className={rangeEnabled ? 'grid grid-cols-2 gap-2' : ''}>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
          <input type="number" min={0} value={price} onChange={(e) => onPrice(e.target.value)}
            placeholder={rangeEnabled ? 'From *' : 'Price *'} className={`${inputCls} ${pad}`} />
        </div>
        {rangeEnabled && (
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
            <input type="number" min={0} value={priceMax} onChange={(e) => onPriceMax(e.target.value)}
              placeholder="To *" className={`${inputCls} ${pad}`} />
          </div>
        )}
      </div>
      <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 cursor-pointer select-none">
        <input type="checkbox" checked={rangeEnabled} onChange={(e) => onToggle(e.target.checked)} className="accent-[var(--brand)]" />
        Expected price range (e.g. ₹35,000 – ₹60,000)
      </label>
    </div>
  );
}

/** Returns an error message, or null when the price inputs are valid. */
export function priceRangeError(price: string, priceMax: string, rangeEnabled: boolean): string | null {
  if (!price || Number(price) <= 0) return 'Enter a valid price.';
  if (rangeEnabled) {
    if (!priceMax || Number(priceMax) <= 0) return 'Enter the maximum expected price.';
    if (Number(priceMax) <= Number(price)) return 'Maximum price must be greater than the minimum price.';
  }
  return null;
}
