'use client';

import { use, useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { useLocation } from '@/hooks/useLocation';
import { offeringPrice, type ServiceOffering } from '@/lib/services';

const inputCls = 'w-full px-3 py-2.5 rounded-xl border text-sm outline-none focus:border-[var(--brand)]';
const inputStyle = { background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--foreground)' };

// <input type="date|time"> want local values in these formats.
const pad = (n: number) => String(n).padStart(2, '0');
const toDateValue = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export default function BookServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const qc = useQueryClient();
  const { user, hasHydrated } = useAuthStore();
  const { location } = useLocation();
  const [offeringId, setOfferingId] = useState<string | null>(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  // Captured once on mount: the server re-checks the real lead time, this only drives the hint and date limits.
  const [mountedAt] = useState(() => Date.now());

  useEffect(() => { if (hasHydrated && !user) router.push('/login'); }, [user, hasHydrated, router]);

  const { data: provider, isLoading } = useQuery({
    queryKey: ['service-provider', id],
    queryFn: async () => (await api.get(`/api/services/${id}`)).data as { name: string; offerings: ServiceOffering[] },
  });

  const book = useMutation({
    mutationFn: async () => {
      const when = new Date(`${date}T${time}`);
      return api.post('/api/services/bookings', {
        providerId: id,
        offeringId: offeringId || undefined,
        scheduledAt: when.toISOString(),
        address: address.trim(),
        // The header location is where the customer searched from, our best guess for the job site.
        latitude: location.lat,
        longitude: location.lng,
        note: note.trim() || undefined,
      });
    },
    onSuccess: () => {
      toast.success('Request sent! You will be notified when the provider responds.');
      qc.invalidateQueries({ queryKey: ['my-service-bookings'] });
      router.push('/my-bookings');
    },
    onError: (err: { response?: { data?: { error?: string } } }) => toast.error(err.response?.data?.error || 'Could not send your request.'),
  });

  if (isLoading) return <div className="flex items-center justify-center py-20"><Loader2 className="animate-spin text-gray-400" size={40} /></div>;

  const when = date && time ? new Date(`${date}T${time}`) : null;
  const tooSoon = when ? when.getTime() < mountedAt + 30 * 60_000 : false;
  const ready = !!when && !tooSoon && address.trim().length >= 5;
  const today = new Date(mountedAt);
  const maxDate = new Date(mountedAt + 30 * 86_400_000);

  return (
    <div className="max-w-xl mx-auto px-4 py-6 space-y-5">
      <button onClick={() => router.back()} className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-800">
        <ArrowLeft size={16} /> Back
      </button>
      <h1 className="text-xl font-black" style={{ color: 'var(--foreground)' }}>Book {provider?.name}</h1>

      {!!provider?.offerings.length && (
        <div className="space-y-2">
          <p className="text-sm font-bold" style={{ color: 'var(--foreground)' }}>What do you need?</p>
          {provider.offerings.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setOfferingId(offeringId === o.id ? null : o.id)}
              className="w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left"
              style={{ borderColor: offeringId === o.id ? 'var(--brand)' : 'var(--border)', background: 'var(--surface)' }}
            >
              <span className="flex-1 font-semibold text-sm" style={{ color: 'var(--foreground)' }}>{o.title}</span>
              <span className="text-sm font-bold" style={{ color: 'var(--brand-ink)' }}>{offeringPrice(o)}</span>
            </button>
          ))}
        </div>
      )}

      <div className="space-y-2">
        <p className="text-sm font-bold" style={{ color: 'var(--foreground)' }}>When?</p>
        <div className="grid grid-cols-2 gap-3">
          <input type="date" value={date} min={toDateValue(today)} max={toDateValue(maxDate)} onChange={(e) => setDate(e.target.value)} className={inputCls} style={inputStyle} />
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={inputCls} style={inputStyle} />
        </div>
        {tooSoon && <p className="text-xs text-red-500">Pick a time at least 30 minutes from now.</p>}
      </div>

      <div className="space-y-2">
        <p className="text-sm font-bold" style={{ color: 'var(--foreground)' }}>Address *</p>
        <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={2} maxLength={500} placeholder="House no., street, landmark" className={inputCls} style={inputStyle} />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-bold" style={{ color: 'var(--foreground)' }}>Anything the provider should know?</p>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={500} placeholder="e.g. kitchen tap is leaking" className={inputCls} style={inputStyle} />
      </div>

      <p className="text-xs p-3 rounded-xl" style={{ background: 'var(--brand-light)', color: 'var(--foreground)' }}>
        The provider will accept or decline. You pay them directly after the job. When it is done, give them your 4-digit PIN to confirm.
      </p>

      <button onClick={() => book.mutate()} disabled={!ready || book.isPending} className="ry-pill-btn w-full disabled:opacity-50">
        {book.isPending ? <><Loader2 size={16} className="animate-spin" /> Sending…</> : 'Send booking request'}
      </button>
    </div>
  );
}
