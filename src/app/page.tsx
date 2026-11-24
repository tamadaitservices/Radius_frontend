'use client';

import HeroBanner from '@/components/home/HeroBanner';
import PromoBanners from '@/components/home/PromoBanners';
import CategoryGrid from '@/components/home/CategoryGrid';
import FeaturedShops from '@/components/home/FeaturedShops';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import HowItWorks from '@/components/home/HowItWorks';
import PreOwnedBrowse from '@/components/listing/PreOwnedBrowse';
import PlaceBrowse from '@/components/place/PlaceBrowse';
import AllFeed from '@/components/home/AllFeed';
import ServiceBrowse from '@/components/service/ServiceBrowse';
import { useHomeModeStore } from '@/store/homeMode';

export default function HomePage() {
  const { mode } = useHomeModeStore();

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">
      {mode === 'all' && <AllFeed />}
      {mode === 'shops' && (
        <>
          <HeroBanner />
          <PromoBanners />
          <CategoryGrid />
          <FeaturedShops />
          <FeaturedProducts />
          <HowItWorks />
        </>
      )}
      {mode === 'preowned' && <PreOwnedBrowse />}
      {mode === 'places' && <PlaceBrowse type="PLACE" />}
      {mode === 'food' && <PlaceBrowse type="FOOD" />}
      {mode === 'services' && <ServiceBrowse />}
    </div>
  );
}
