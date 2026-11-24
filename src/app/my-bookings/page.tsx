'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Calendar, MapPin, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { offeringPrice, type ServiceOffering } from '@/lib/services';

interface Booking {
  id: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'CANCELLED' | 'COMPLETED' | 'EXPIRED';
  scheduledAt: string;
  address: string;
  declineReason: string | null;
  pin: string | null;
  provider: { id: string; name: string; phone: string | null };
  offering: ServiceOffering | null;
  review: { rating: number } | null;
}

const STATUS: Record<Booking['status'], { label: string; cls: string }> = {
  PENDING: { label: 'Waiting for provider', cls: 'text-orange-600 bg-orange-50' },
  ACCEPTED: { label: 'Confirmed', cls: 'text-green-700 bg-green-50' },
  DECLINED: { label: 'Declined', cls: 'text-red-600 bg-red-50' },
  CANCELLED: { label: 'Cancelled', cls: 'text-gray-500 bg-gray-100' },
  COMPLETED: { label: 'Completed', cls: 'text-blue-600 bg-blue-50' },
  EXPIRED: { label: 'Expired', cls: 'text-gray-500 bg-gray-100' },
};

function ReviewBox({ bookingId, onDone }: { bookingId: string; onDone: () => void }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const submit = useMutation({
    mutationFn: async () => api.post(`/api/services/bookings/${bookingId}/review`, { rating, comment: comment.trim() || undefined }),
    onSuccess: () => { toast.success('Thanks for your review!'); onDone(); },
    onError: (err: { response?: { data?: { error?: string } } }) => toast.error(err.response?.data?.error || 'Could not submit.'),
  });
  return (
    <div className="mt-3 p-3 rounded-xl border space-y-2" style={{ borderColor: 'var(--border)' }}>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" onClick={() => setRating(i)} className={`text-2xl ${i <= rating ? 'text-orange-500' : 'text-gray-300'}`} aria-label={`${i} stars`}>★</button>
        ))}
      </div>
      <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={2} maxLength={1000} placeholder="How was the job? (optional)" className="w-full px-3 py-2 rounded-xl border text-sm outline-none" style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--foreground)' }} />
      <button onClick={() => submit.mutate()} disabled={submit.isPending} className="ry-pill-btn text-sm !py-2 disabled:opacity-50">Submit review</button>
    </div>
  );
}

export default function MyBookingsPage() {
  const { user, hasHydrated } = useAuthStore();
  const router = useRouter();
  const qc = useQueryClient();
  const [reviewing, setReviewing] = useState<string | null>(null);

  useEffect(() => { if (hasHydrated && !user) router.push('/login'); }, [user, hasHydrated, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['my-service-bookings'],
    queryFn: async () => (await api.get('/api/services/bookings/mine')).data as Booking[],
    enabled: !!user,
    refetchInterval: 30_000,
  });

  const cancel = useMutation({
    mutationFn: async (id: string) => api.post(`/api/services/bookings/${id}/cancel`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-service-bookings'] }),
    onError: (err: { response?: { data?: { error?: string } } }) => toast.error(err.response?.data?.error || 'Could not cancel.'),
  });

  if (isLoading) return <div className="flex items-center justify-center py-20"><Loader2 className="animate-spin text-[var(--brand)]" size={40} /></div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-xl font-black text-gray-900 mb-6">My Service Bookings</h1>

      {!data?.length ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🔧</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">No bookings yet</h2>
          <p className="text-gray-500 text-sm mb-6">Book a provider from the Services tab.</p>
          <Link href="/" className="ry-pill-btn">Find a provider</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {data.map((b) => {
            const st = STATUS[b.status];
            return (
              <div key={b.id} className="ry-card p-4">
                <div className="flex items-start gap-2">
                  <Link href={`/service/${b.provider.id}`} className="flex-1 font-bold" style={{ color: 'var(--foreground)' }}>{b.provider.name}</Link>
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${st.cls}`}>{st.label}</span>
                </div>
                {b.offering && <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{b.offering.title} · {offeringPrice(b.offering)}</p>}
                <p className="flex items-center gap-1.5 text-sm mt-2" style={{ color: 'var(--foreground)' }}><Calendar size={14} />{new Date(b.scheduledAt).toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</p>
                <p className="flex items-start gap-1.5 text-xs mt-1" style={{ color: 'var(--text-muted)' }}><MapPin size={14} className="flex-shrink-0" />{b.address}</p>
                {b.status === 'DECLINED' && b.declineReason && <p className="text-xs text-red-500 mt-2">Reason: {b.declineReason}</p>}

                {b.status === 'ACCEPTED' && b.pin && (
                  <div className="mt-3 p-3 rounded-xl text-center bg-green-50">
                    <p className="text-[11px] font-bold text-green-700">Your PIN</p>
                    <p className="text-3xl font-black tracking-[0.4em] text-green-700">{b.pin}</p>
                    <p className="text-[11px] text-green-700">Give this to the provider only when the job is done.</p>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 mt-3">
                  {b.provider.phone && <a href={`tel:${b.provider.phone}`} className="flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold" style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}><Phone size={13} />Call</a>}
                  {(b.status === 'PENDING' || b.status === 'ACCEPTED') && (
                    <button onClick={() => { if (window.confirm('Cancel this booking? The provider will be told.')) cancel.mutate(b.id); }} disabled={cancel.isPending} className="px-3 py-2 rounded-xl border border-red-200 text-red-500 text-xs font-semibold">Cancel</button>
                  )}
                  {b.status === 'COMPLETED' && !b.review && reviewing !== b.id && (
                    <button onClick={() => setReviewing(b.id)} className="ry-pill-btn text-xs !py-2">Rate this job</button>
                  )}
                </div>
                {reviewing === b.id && <ReviewBox bookingId={b.id} onDone={() => { setReviewing(null); qc.invalidateQueries({ queryKey: ['my-service-bookings'] }); }} />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
