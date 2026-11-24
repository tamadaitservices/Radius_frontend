'use client';

import { use } from 'react';
import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, MapPin, Clock, Star, Loader2, CalendarCheck } from 'lucide-react';
import api from '@/lib/api';
import { useCategories } from '@/hooks/useCategories';
import { useAuthStore } from '@/store/auth';
import GetPricingButton from '@/components/ui/GetPricingButton';
import { offeringPrice, type ServiceOffering } from '@/lib/services';

interface Review { id: string; rating: number; comment: string | null; reply: string | null; userName: string }
interface Provider {
  id: string;
  name: string;
  bio: string | null;
  categories: string[];
  area: string;
  city: string;
  radiusKm: number;
  openingTime: string;
  closingTime: string;
  coverImage: string | null;
  isAvailable: boolean;
  rating: number;
  reviewCount: number;
  completedJobs: number;
  offerings: ServiceOffering[];
  /** WhatsApp number to ask for prices; present only when some price is on request. */
  pricingWhatsapp: string | null;
  reviews: Review[];
}

export default function ServiceProviderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuthStore();
  const { labels, icons } = useCategories('services');
  const { data: p, isLoading } = useQuery({
    queryKey: ['service-provider', id],
    queryFn: async () => (await api.get(`/api/services/${id}`)).data as Provider,
  });

  if (isLoading) return <div className="flex items-center justify-center py-20"><Loader2 className="animate-spin text-gray-400" size={40} /></div>;
  if (!p) return <div className="text-center py-20 text-gray-500">Not found.</div>;

  const bookHref = user ? `/service/${p.id}/book` : '/login';

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <button onClick={() => router.back()} className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-800 mb-4">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="ry-card overflow-hidden mb-4">
        <div className="relative h-44" style={{ background: 'var(--brand-light)' }}>
          {p.coverImage ? (
            <Image src={p.coverImage} alt={p.name} fill className="object-cover" sizes="100vw" priority />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-6xl">{icons[p.categories[0]] ?? '🔧'}</div>
          )}
        </div>
        <div className="p-5 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {p.categories.map((k) => (
              <span key={k} className="text-[11px] font-bold px-3 py-1 rounded-full" style={{ background: 'var(--brand-light)', color: 'var(--brand-ink)' }}>{labels[k] ?? k}</span>
            ))}
          </div>
          <h1 className="text-2xl font-black" style={{ color: 'var(--foreground)' }}>{p.name}</h1>
          <div className="flex items-center gap-3 text-sm" style={{ color: 'var(--text-muted)' }}>
            <span className="flex items-center gap-1 font-semibold" style={{ color: 'var(--foreground)' }}><Star size={14} className="text-orange-500" />{p.reviewCount ? `${p.rating} (${p.reviewCount} reviews)` : 'New'}</span>
            <span>{p.completedJobs} jobs done</span>
          </div>
          <p className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-muted)' }}><MapPin size={14} />{p.area}, {p.city} · serves within {p.radiusKm} km</p>
          <p className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-muted)' }}><Clock size={14} />Works {p.openingTime} – {p.closingTime}</p>
          {p.bio && <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{p.bio}</p>}
        </div>
      </div>

      <div className="ry-card p-5 mb-4">
        <h2 className="font-bold mb-3" style={{ color: 'var(--foreground)' }}>Services &amp; prices</h2>
        {p.offerings.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Prices are discussed when you book.</p>
        ) : (
          <div className="space-y-2">
            {p.offerings.map((o) => (
              <div key={o.id} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: 'var(--border)' }}>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm" style={{ color: 'var(--foreground)' }}>{o.title}</p>
                  {o.description && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{o.description}</p>}
                </div>
                {o.hidePrice || o.price == null ? (
                  <GetPricingButton number={p.pricingWhatsapp} item={o.title} seller={p.name} size="sm" />
                ) : (
                  <p className="text-sm font-bold" style={{ color: 'var(--brand-ink)' }}>{offeringPrice(o)}</p>
                )}
              </div>
            ))}
          </div>
        )}
        <p className="text-xs mt-3" style={{ color: 'var(--text-muted)' }}>You pay the provider directly after the job. The final price is agreed with them.</p>
      </div>

      <div className="ry-card p-5 mb-24">
        <h2 className="font-bold mb-3" style={{ color: 'var(--foreground)' }}>Reviews</h2>
        {p.reviews.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No reviews yet.</p>
        ) : (
          <div className="space-y-3">
            {p.reviews.map((r) => (
              <div key={r.id} className="p-3 rounded-xl border" style={{ borderColor: 'var(--border)' }}>
                <div className="flex justify-between text-sm">
                  <span className="font-semibold" style={{ color: 'var(--foreground)' }}>{r.userName}</span>
                  <span className="text-orange-500">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                </div>
                {r.comment && <p className="text-sm mt-1" style={{ color: 'var(--foreground)' }}>{r.comment}</p>}
                {r.reply && <p className="text-xs mt-2 italic" style={{ color: 'var(--text-muted)' }}>Provider: {r.reply}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="fixed bottom-0 inset-x-0 p-4 border-t" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="max-w-3xl mx-auto">
          {p.isAvailable ? (
            <Link href={bookHref} className="ry-pill-btn w-full"><CalendarCheck size={18} /> Book now</Link>
          ) : (
            <p className="text-center text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>Not taking bookings right now</p>
          )}
        </div>
      </div>
    </div>
  );
}
