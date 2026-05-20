import Link from 'next/link'
import { Plane, Search, Shield, Zap, Globe } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-800 to-brand-600 text-white">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-brand-500/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-brand-400/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-white/[0.02] border border-white/5" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 py-24 md:py-36 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-sm mb-8">
            <Zap className="w-3.5 h-3.5 text-yellow-300" />
            <span>Now with real-time seat availability</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-display font-bold mb-6 leading-tight">
            Fly Smarter,<br />
            <span className="text-brand-200">Book Better</span>
          </h1>

          <p className="text-lg md:text-xl text-brand-200 max-w-xl mx-auto mb-10 leading-relaxed">
            Search, book, and manage flights across India — all in one beautifully designed app.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/search" className="inline-flex items-center justify-center gap-2 bg-white text-brand-700 font-bold px-8 py-4 rounded-xl hover:bg-brand-50 transition-all shadow-lg hover:shadow-xl text-base">
              <Search className="w-5 h-5" />
              Search Flights
            </Link>
            <Link href="/auth/register" className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold px-8 py-4 rounded-xl hover:bg-white/20 transition-all text-base">
              Create Account
            </Link>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 60L1440 60L1440 30C1440 30 1080 0 720 0C360 0 0 30 0 30L0 60Z" fill="#f8faff"/>
          </svg>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-4">Everything you need to travel</h2>
          <p className="text-slate-500 text-lg">A complete flight management experience from search to boarding.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: Search,
              title: 'Smart Search',
              desc: 'Find flights by route, date, and class. Compare prices and choose the best option for your journey.',
              color: 'bg-brand-100 text-brand-700',
            },
            {
              icon: Plane,
              title: 'Live Seat Map',
              desc: 'Pick your perfect seat with our real-time interactive seat map. See availability update live as others book.',
              color: 'bg-emerald-100 text-emerald-700',
            },
            {
              icon: Shield,
              title: 'Easy Management',
              desc: 'Reschedule or cancel your bookings any time. All your trips in one place, with instant PNR generation.',
              color: 'bg-purple-100 text-purple-700',
            },
          ].map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="card p-6 hover:shadow-md transition-shadow">
              <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mb-4`}>
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">{title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Routes */}
      <section className="bg-white border-y border-slate-100 py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center gap-2 mb-8">
            <Globe className="w-5 h-5 text-brand-600" />
            <h2 className="font-display font-bold text-xl text-slate-900">Popular Routes</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              ['DEL', 'BOM'], ['BOM', 'BLR'], ['DEL', 'MAA'], ['BLR', 'DEL'],
              ['HYD', 'DEL'], ['CCU', 'BOM'], ['GOI', 'DEL'], ['AMD', 'BLR'],
            ].map(([from, to]) => (
              <Link
                key={`${from}-${to}`}
                href={`/search?origin=${from}&destination=${to}`}
                className="flex items-center gap-2 p-3 rounded-xl border border-slate-100 hover:border-brand-200 hover:bg-brand-50 transition-all group"
              >
                <span className="text-xs font-bold text-slate-700">{from}</span>
                <Plane className="w-3 h-3 text-slate-300 group-hover:text-brand-400 transition-colors flex-shrink-0" />
                <span className="text-xs font-bold text-slate-700">{to}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-8 text-center text-sm text-slate-400">
        © 2025 SkyBook — Built with Next.js & Supabase
      </footer>
    </div>
  )
}
