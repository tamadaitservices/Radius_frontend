'use client';

import { useQuery } from '@tanstack/react-query';
import { Loader2, LayoutGrid, ChevronRight } from 'lucide-react';
import api from '@/lib/api';
import GlassCard from '@/components/ui/GlassCard';
import { formatDistance } from '@/lib/utils';
import { useLocation } from '@/hooks/useLocation';
import { useRadiusStore } from '@/store/radius';
import { useHomeModeStore, type HomeMode } from '@/store/homeMode';
import RadiusMapControl from '@/components/home/RadiusMapControl';
import PromoBanners from '@/components/home/PromoBanners';

interface FeedItem {
  id: string;
  slug?: string;
  title: string;
  subtitle: string;
  image: string | null;
  emoji: string;
  distance: number;
  meta: string;
}
type Feed = Record<'shops' | 'services' | 'preowned' | 'food' | 'places', FeedItem[]>;

// Section order matches the tab order: Shops, Services, Resale, Food, Places.
const SECTIONS: { key: keyof Feed; mode: HomeMode; title: string; href: (i: FeedItem) => string }[] = [
  { key: 'shops', mode: 'shops', title: 'New shops', href: (i) => `/shop/${i.slug}` },
  { key: 'services', mode: 'services', title: 'Services', href: (i) => `/service/${i.id}` },
  { key: 'preowned', mode: 'preowned', title: 'Fresh in Resale', href: (i) => `/listing/${i.id}` },
  { key: 'food', mode: 'food', title: 'Food', href: (i) => `/place/${i.id}` },
  { key: 'places', mode: 'places', title: 'Places', href: (i) => `/place/${i.id}` },
];

export default function AllFeed() {
  const { location, loading } = useLocation();
  const { radiusKm } = useRadiusStore();
  const { setMode } = useHomeModeStore();

  const { data, isLoading } = useQuery({
    queryKey: ['feed-recent', location.lat, location.lng, radiusKm],
    queryFn: async () => (await api.get('/api/feed/recent', { params: { lat: location.lat, lng: location.lng, radius: radiusKm } })).data as Feed,
    enabled: !loading,
  });

  const sections = SECTIONS.filter((s) => data?.[s.key]?.length);

  return (
    <div className="space-y-6">
      <PromoBanners module="all" />
      <div>
        <h1 className="text-2xl font-black flex items-center gap-2" style={{ color: 'var(--foreground)' }}>
          <LayoutGrid size={22} style={{ color: 'var(--brand-ink)' }} /> What&apos;s new near you
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>The latest from shops, services, resale, food and places</p>
      </div>

      <RadiusMapControl />

      {isLoading || loading ? (
        <div className="flex items-center justify-center py-16"><Loader2 className="animate-spin" style={{ color: 'var(--brand)' }} size={32} /></div>
      ) : sections.length === 0 ? (
        <div className="ry-card flex flex-col items-center justify-center gap-2 py-16">
          <p className="font-semibold text-sm" style={{ color: 'var(--foreground)' }}>Nothing new near you yet</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Try widening your search radius above.</p>
        </div>
      ) : (
        sections.map((s) => (
          <section key={s.key} className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black" style={{ color: 'var(--foreground)' }}>{s.title}</h2>
              <button onClick={() => { setMode(s.mode); window.scrollTo({ top: 0 }); }} className="flex items-center gap-0.5 text-xs font-bold" style={{ color: 'var(--brand-ink)' }}>
                See all <ChevronRight size={14} />
              </button>
            </div>
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4">
              {data![s.key].map((item, i) => (
                <div key={item.id} className="w-44 flex-shrink-0">
                  <GlassCard
                    href={s.href(item)}
                    image={item.image ?? undefined}
                    fallbackEmoji={item.emoji}
                    title={item.title}
                    subtitle={`${formatDistance(item.distance)} · ${item.subtitle}`}
                    price={item.meta}
                    tint={(i % 5) + 1}
                  />
                </div>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
