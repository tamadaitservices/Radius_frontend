'use client';

import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';

// Service-only vendors manage bookings in the vendor mobile app; the web panel is for shops.
export default function VendorMobileAppPage() {
  const router = useRouter();
  const { clearAuth } = useAuthStore();

  const logout = () => {
    clearAuth();
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    router.push('/vendor/login');
  };

  return (
    <div className="min-h-full flex items-center justify-center p-6 bg-white">
      <div className="max-w-md text-center space-y-4">
        <div className="text-6xl">🔧</div>
        <h1 className="text-2xl font-black text-gray-900">Manage your services in the app</h1>
        <p className="text-sm text-gray-600">
          Your account offers services. Bookings, your price list and your service profile are in the RadiuYes Vendor mobile app.
          This web panel is for shops with products.
        </p>
        <button onClick={logout} className="px-6 py-2.5 rounded-xl border-2 border-gray-200 text-sm font-semibold text-gray-700">Log out</button>
      </div>
    </div>
  );
}
