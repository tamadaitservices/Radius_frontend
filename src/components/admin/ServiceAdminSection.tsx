'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, BadgeCheck, Ban, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api';

type Tab = 'pending' | 'verified' | 'suspended' | 'bookings' | 'reviews' | 'suggestions';

interface ProviderRow {
  id: string;
  name: string;
  bio: string | null;
  categories: string[];
  phone: string;
  area: string;
  city: string;
  radiusKm: number;
  isVerified: boolean;
  isSuspended: boolean;
  suspendedReason: string | null;
  rating: number;
  reviewCount: number;
  createdAt: string;
  vendor: { name: string; phone: string; email: string | null };
  _count: { bookings: number; offerings: number };
}

interface BookingRow {
  id: string;
  status: string;
  scheduledAt: string;
  address: string;
  note: string | null;
  declineReason: string | null;
  createdAt: string;
  user: { name: string | null; phone: string | null; email: string | null };
  provider: { name: string; phone: string };
  offering: { title: string } | null;
}

interface ReviewRow {
  id: string;
  rating: number;
  comment: string | null;
  reply: string | null;
  createdAt: string;
  user: { name: string | null };
  booking: { provider: { name: string } };
}

interface SuggestionRow {
  id: string;
  label: string;
  parentKey: string | null;
  status: string;
  createdAt: string;
}

const TABS: { key: Tab; label: string }[] = [
  { key: 'pending', label: 'Waiting for approval' },
  { key: 'verified', label: 'Verified' },
  { key: 'suspended', label: 'Suspended' },
  { key: 'bookings', label: 'Bookings' },
  { key: 'reviews', label: 'Reviews' },
  { key: 'suggestions', label: 'Category suggestions' },
];

export default function ServiceAdminSection() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>('pending');

  const isProviderTab = tab === 'pending' || tab === 'verified' || tab === 'suspended';
  const [bookingStatus, setBookingStatus] = useState('ALL');
  const { data: bookings, isLoading: loadingBookings } = useQuery({
    queryKey: ['admin-service-bookings', bookingStatus],
    enabled: tab === 'bookings',
    queryFn: async () => (await api.get('/api/admin/services/bookings', { params: { status: bookingStatus } })).data as BookingRow[],
  });
  const { data: reviews, isLoading: loadingReviews } = useQuery({
    queryKey: ['admin-service-reviews'],
    enabled: tab === 'reviews',
    queryFn: async () => (await api.get('/api/admin/services/reviews')).data as ReviewRow[],
  });
  const removeReview = useMutation({
    mutationFn: async (id: string) => api.delete(`/api/admin/services/reviews/${id}`),
    onSuccess: () => { toast.success('Review removed.'); qc.invalidateQueries({ queryKey: ['admin-service-reviews'] }); },
    onError: (err: { response?: { data?: { error?: string } } }) => toast.error(err.response?.data?.error || 'Failed.'),
  });

  const { data: providers, isLoading } = useQuery({
    queryKey: ['admin-service-providers', tab],
    enabled: isProviderTab,
    queryFn: async () => (await api.get('/api/admin/services/providers', { params: { status: tab } })).data as ProviderRow[],
  });
  const { data: suggestions, isLoading: loadingSuggestions } = useQuery({
    queryKey: ['admin-service-suggestions'],
    enabled: tab === 'suggestions',
    queryFn: async () => (await api.get('/api/admin/services/suggestions', { params: { status: 'PENDING' } })).data as SuggestionRow[],
  });

  const update = useMutation({
    mutationFn: async ({ id, body }: { id: string; body: Record<string, unknown> }) => api.patch(`/api/admin/services/providers/${id}`, body),
    onSuccess: () => { toast.success('Updated.'); qc.invalidateQueries({ queryKey: ['admin-service-providers'] }); },
    onError: (err: { response?: { data?: { error?: string } } }) => toast.error(err.response?.data?.error || 'Failed.'),
  });

  const review = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'APPROVED' | 'REJECTED' }) => api.patch(`/api/admin/services/suggestions/${id}`, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-service-suggestions'] }),
    onError: (err: { response?: { data?: { error?: string } } }) => toast.error(err.response?.data?.error || 'Failed.'),
  });

  const suspend = (p: ProviderRow) => {
    const reason = window.prompt(`Suspend "${p.name}"? Enter a reason (shown to the provider):`);
    if (reason === null) return;
    update.mutate({ id: p.id, body: { isSuspended: true, suspendedReason: reason } });
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-xl text-sm font-bold border-2 whitespace-nowrap transition-colors ${tab === t.key ? 'bg-green-600 border-green-600 text-white' : 'bg-white border-gray-200 text-gray-600 hover:border-green-600'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'bookings' ? (
        <div className="space-y-3">
          <select value={bookingStatus} onChange={(e) => setBookingStatus(e.target.value)} className="px-3 py-2 border-2 border-gray-200 rounded-xl text-sm text-gray-800">
            {['ALL', 'PENDING', 'ACCEPTED', 'COMPLETED', 'DECLINED', 'CANCELLED', 'EXPIRED'].map((st) => <option key={st} value={st}>{st === 'ALL' ? 'All statuses' : st}</option>)}
          </select>
          {loadingBookings ? (
            <div className="flex justify-center py-12"><Loader2 className="animate-spin text-green-600" size={28} /></div>
          ) : !bookings?.length ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 text-sm text-gray-500">No bookings.</div>
          ) : bookings.map((b) => (
            <div key={b.id} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm text-sm">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-bold text-gray-900">{b.provider.name}</p>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{b.status}</span>
                <span className="text-xs text-gray-400 ml-auto">{new Date(b.createdAt).toLocaleString()}</span>
              </div>
              <p className="text-gray-600 mt-1">{b.offering?.title ?? 'Service'} · for {new Date(b.scheduledAt).toLocaleString()}</p>
              <p className="text-xs text-gray-500">Customer: {b.user.name ?? 'Unnamed'} · {b.user.phone ?? b.user.email ?? '—'} · Provider: {b.provider.phone}</p>
              <p className="text-xs text-gray-500">{b.address}</p>
              {b.declineReason && <p className="text-xs text-red-500">Declined: {b.declineReason}</p>}
            </div>
          ))}
        </div>
      ) : tab === 'reviews' ? (
        loadingReviews ? (
          <div className="flex justify-center py-12"><Loader2 className="animate-spin text-green-600" size={28} /></div>
        ) : !reviews?.length ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 text-sm text-gray-500">No reviews.</div>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm flex gap-3">
                <div className="flex-1 min-w-0 text-sm">
                  <p className="font-bold text-gray-900">{r.booking.provider.name} <span className="text-orange-500 font-normal">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span></p>
                  <p className="text-xs text-gray-400">by {r.user.name ?? 'Customer'} · {new Date(r.createdAt).toLocaleDateString()}</p>
                  {r.comment && <p className="text-gray-700 mt-1">{r.comment}</p>}
                  {r.reply && <p className="text-xs text-gray-500 mt-1 italic">Provider replied: {r.reply}</p>}
                </div>
                <button
                  onClick={() => { if (window.confirm('Remove this review? The provider rating will be recalculated.')) removeReview.mutate(r.id); }}
                  className="p-2 rounded-lg text-red-400 hover:bg-red-50 self-start" title="Remove review"
                ><X size={16} /></button>
              </div>
            ))}
          </div>
        )
      ) : tab === 'suggestions' ? (
        loadingSuggestions ? (
          <div className="flex justify-center py-12"><Loader2 className="animate-spin text-green-600" size={28} /></div>
        ) : !suggestions?.length ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 text-sm text-gray-500">No pending suggestions.</div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-gray-500">Approve means &quot;I will add it&quot;. Create the sub-category under Categories → Services.</p>
            {suggestions.map((s) => (
              <div key={s.id} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900">{s.label}</p>
                  <p className="text-xs text-gray-400">{new Date(s.createdAt).toLocaleDateString()}</p>
                </div>
                <button onClick={() => review.mutate({ id: s.id, status: 'APPROVED' })} className="p-2 rounded-lg text-green-600 hover:bg-green-50" title="Approve"><Check size={18} /></button>
                <button onClick={() => review.mutate({ id: s.id, status: 'REJECTED' })} className="p-2 rounded-lg text-red-500 hover:bg-red-50" title="Reject"><X size={18} /></button>
              </div>
            ))}
          </div>
        )
      ) : isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-green-600" size={28} /></div>
      ) : !providers?.length ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 text-sm text-gray-500">No providers here.</div>
      ) : (
        <div className="space-y-3">
          {providers.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
              <div className="flex flex-wrap items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-gray-900">{p.name}</p>
                    {p.isVerified && <BadgeCheck size={16} className="text-green-600" />}
                    {p.isSuspended && <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white bg-red-400">Suspended</span>}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{p.area}, {p.city} · covers {p.radiusKm} km · {p.phone}</p>
                  <p className="text-xs text-gray-500">Owner: {p.vendor.name} · {p.vendor.phone}{p.vendor.email ? ` · ${p.vendor.email}` : ''}</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {p.categories.map((k) => <span key={k} className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{k}</span>)}
                  </div>
                  {p.bio && <p className="text-sm text-gray-700 mt-2">{p.bio}</p>}
                  <p className="text-xs text-gray-400 mt-2">{p._count.offerings} services listed · {p._count.bookings} bookings · {p.reviewCount ? `${p.rating} ★ (${p.reviewCount})` : 'no reviews'}</p>
                  {p.isSuspended && p.suspendedReason && <p className="text-xs text-red-500 mt-1">Reason: {p.suspendedReason}</p>}
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {!p.isVerified && !p.isSuspended && (
                    <button onClick={() => update.mutate({ id: p.id, body: { isVerified: true } })} disabled={update.isPending} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-white font-bold text-xs bg-green-600 hover:bg-green-700 disabled:opacity-50">
                      <BadgeCheck size={14} /> Verify
                    </button>
                  )}
                  {p.isSuspended ? (
                    <button onClick={() => update.mutate({ id: p.id, body: { isSuspended: false } })} disabled={update.isPending} className="px-3 py-2 rounded-xl border-2 border-gray-200 text-xs font-semibold text-gray-700">Reinstate</button>
                  ) : (
                    <button onClick={() => suspend(p)} disabled={update.isPending} className="flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-red-200 text-red-500 text-xs font-bold hover:bg-red-50">
                      <Ban size={14} /> Suspend
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
