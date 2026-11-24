'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Wrench, Star, MapPin, Search, X } from 'lucide-react';
import api from '@/lib/api';
import RadiusMapControl from '@/components/home/RadiusMapControl';
import PromoBanners from '@/components/home/PromoBanners';
import { useLocation } from '@/hooks/useLocation';
import { useRadiusStore } from '@/store/radius';
import { useCategories } from '@/hooks/useCategories';
import { offeringPrice, type ServiceOffering } from '@/lib/services';

interface ProviderCard {
  id: string;
  name: string;
  categories: string[];
  area: string;
  coverImage: string | null;
  isAvailable: boolean;
  rating: number;
  reviewCount: number;
  distance: number;
  startingFrom: Pick<ServiceOffering, 'priceType' | 'price' | 'title'> | null;
}

const chip = (active: boolean) =>
  active
    ? { backgroundColor: 'var(--brand)', borderColor: 'var(--brand)', color: 'var(--on-brand)' }
    : { background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text-muted)' };

export default function ServiceBrowse() {
  const { location, loading } = useLocation();
  const { radiusKm } = useRadiusStore();
  const { categories, labels, icons } = useCategories('services');
  const [topId, setTopId] = useState<string | null>(null);
  const [sub, setSub] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [q, setQ] = useState('');

  const tops = categories.filter((c) => !c.parentId);
  const subs = topId ? categories.filter((c) => c.parentId === topId) : [];
  const topKey = tops.find((t) => t.id === topId)?.key;
  const category = sub ?? topKey ?? null;

  const { data, isLoading } = useQuery({
    queryKey: ['services-nearby', location.lat, location.lng, radiusKm, category, q],
    queryFn: async () => {
      const res = await api.get('/api/services/nearby', {
        params: { lat: location.lat, lng: location.lng, radius: radiusKm, category: category || undefined, q: q || undefined, limit: 40 },
      });
      return res.data.providers as ProviderCard[];
    },
    enabled: !loading,
  });

  return (
    <div className="space-y-6">
      <PromoBanners module="services" />
      <div>
        <h1 className="text-2xl font-black flex items-center gap-2" style={{ color: 'var(--foreground)' }}>
          <Wrench size={22} style={{ color: 'var(--brand-ink)' }} /> Services
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>Book plumbers, electricians, tutors and more near you</p>
      </div>

      <RadiusMapControl />

      <form
        onSubmit={(e) => { e.preventDefault(); setQ(text.trim()); }}
        className="flex items-center gap-2 px-4 py-2.5 rounded-2xl border"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <Search size={16} style={{ color: 'var(--text-muted)' }} />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder='Try "plumber" or "tap repair"'
          className="flex-1 bg-transparent outline-none text-sm"
          style={{ color: 'var(--foreground)' }}
        />
        {q && <button type="button" onClick={() => { setText(''); setQ(''); }} aria-label="Clear search"><X size={16} style={{ color: 'var(--text-muted)' }} /></button>}
      </form>

      <div className="space-y-2">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          <button onClick={() => { setTopId(null); setSub(null); }} className="flex-shrink-0 px-4 py-2 rounded-full text-xs font-semibold border" style={chip(!topId)}>All</button>
          {tops.map((t) => (
            <button key={t.id} onClick={() => { setTopId(t.id === topId ? null : t.id); setSub(null); }} className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border" style={chip(topId === t.id)}>
              <span>{t.icon}</span>{t.label}
            </button>
          ))}
        </div>
        {subs.length > 0 && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {subs.map((s) => (
              <button key={s.id} onClick={() => setSub(s.key === sub ? null : s.key)} className="flex-shrink-0 px-4 py-2 rounded-full text-xs font-semibold border" style={chip(sub === s.key)}>{s.label}</button>
            ))}
          </div>
        )}
      </div>

      {isLoading || loading ? (
        <div className="flex items-center justify-center py-16"><Loader2 className="animate-spin" style={{ color: 'var(--brand)' }} size={32} /></div>
      ) : data?.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map((p) => (
            <Link key={p.id} href={`/service/${p.id}`} className="ry-card flex gap-3 p-3 hover:shadow-md transition-shadow">
              <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center text-3xl" style={{ background: 'var(--brand-light)' }}>
                {p.coverImage ? <Image src={p.coverImage} alt={p.name} fill className="object-cover" sizes="80px" /> : <span>{icons[p.categories[0]] ?? '🔧'}</span>}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start gap-2">
                  <p className="font-bold text-sm truncate flex-1" style={{ color: 'var(--foreground)' }}>{p.name}</p>
                  {!p.isAvailable && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border" style={{ color: 'var(--text-muted)', borderColor: 'var(--border)' }}>Busy</span>}
                </div>
                <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{p.categories.map((k) => labels[k] ?? k).join(' · ')}</p>
                <div className="flex items-center gap-3 mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                  <span className="flex items-center gap-1 font-semibold" style={{ color: 'var(--foreground)' }}><Star size={12} className="text-orange-500" />{p.reviewCount ? `${p.rating} (${p.reviewCount})` : 'New'}</span>
                  <span className="flex items-center gap-1"><MapPin size={12} />{p.distance} km</span>
                </div>
                {p.startingFrom && <p className="text-xs font-bold mt-1" style={{ color: 'var(--brand-ink)' }}>{offeringPrice(p.startingFrom)}</p>}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="ry-card flex flex-col items-center justify-center gap-3 py-16">
          <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: 'var(--brand-light)' }}>
            <Wrench size={26} style={{ color: 'var(--brand-ink)' }} />
          </div>
          <div className="text-center">
            <p className="font-semibold text-sm" style={{ color: 'var(--foreground)' }}>No providers near you yet</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Try another category or widen your search radius above.</p>
          </div>
        </div>
      )}
    </div>
  );
}
