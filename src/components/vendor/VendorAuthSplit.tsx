import { Search, CalendarCheck, BadgePercent } from 'lucide-react';

const BENEFITS = [
  { icon: Search, title: 'Get found by product', text: 'Customers nearby search for what they need and see your shop.' },
  { icon: CalendarCheck, title: 'Manage reservations', text: 'Accept or decline customer requests from your dashboard.' },
  { icon: BadgePercent, title: 'Keep what you earn', text: 'No commission on your sales.' },
];

/** Vendor sign-up / login frame: brand panel on the left and the form on the right on desktop; just the form on mobile. */
export default function VendorAuthSplit({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-full bg-gray-50 flex items-center justify-center px-4 py-10 lg:p-0 lg:items-stretch lg:justify-start lg:h-full">
      {/* Desktop only: brand panel filling the left side */}
      <aside className="hidden lg:flex lg:w-1/2 flex-col overflow-y-auto bg-vendor-navy text-white px-12 xl:px-20 py-10">
        <div className="my-auto max-w-lg">
          <p className="text-2xl font-black">Radiu<span className="text-orange-400">Yes</span></p>
          <h2 className="text-4xl xl:text-5xl font-black leading-tight mt-8">Put your shop in front of nearby customers.</h2>
          <p className="text-base text-slate-300 mt-4">Free for 6 months. 0% commission. Ever.</p>
          <ul className="mt-10 space-y-6">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="w-11 h-11 rounded-xl bg-vendor flex items-center justify-center flex-shrink-0"><Icon size={20} /></span>
                <div>
                  <p className="font-bold">{title}</p>
                  <p className="text-sm text-slate-300 mt-0.5">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main className="w-full flex justify-center lg:w-1/2 lg:flex-col lg:justify-start lg:overflow-y-auto lg:bg-[var(--surface)] lg:px-12 xl:px-20 lg:py-10">
        {children}
      </main>
    </div>
  );
}
