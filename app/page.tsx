'use client'

import { useState } from 'react'
import { Search, Users, Car, MapPin, Shield, Clock, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()
  const [fromLocation, setFromLocation] = useState('')
  const [toLocation, setToLocation] = useState('')

  const goSearch = () => {
    const q = new URLSearchParams()
    if (fromLocation.trim()) q.set('from', fromLocation.trim())
    if (toLocation.trim()) q.set('to', toLocation.trim())
    const suffix = q.toString() ? `?${q.toString()}` : ''
    router.push(`/dashboard${suffix}`)
  }

  const features = [
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Sath safar',
      description: 'Karachi, Lahore, Islamabad & intercity — find companions on your route.',
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: 'PKR fuel split',
      description: 'Transparent per-seat pricing in rupees — no surge games, just fair sharing.',
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'Trust & safety',
      description: 'Profiles, ratings, and in-app chat so you coordinate before you sit in the car.',
    },
    {
      icon: <Clock className="w-8 h-8" />,
      title: 'Flexible timing',
      description: 'Post early for Motorway M-2 / M-9 trips or grab a last-minute seat nearby.',
    },
  ]

  return (
    <div className="min-h-screen bg-pk-stripes">
      <nav className="bg-white/90 backdrop-blur-md border-b border-slate-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center shadow-md">
                <Car className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-lg font-bold text-slate-900 tracking-tight">RIDE SYNC</span>
                <p className="text-[10px] text-primary-700 font-semibold -mt-0.5 hidden sm:block">
                  🇵🇰 Built for Pakistan
                </p>
              </div>
            </Link>
            <div className="flex items-center gap-3">
              <Link href="/login" className="nav-link text-sm">
                Sign in
              </Link>
              <Link href="/register" className="btn-primary text-sm py-2 px-4">
                Get started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="text-center max-w-4xl mx-auto">
          <p className="text-primary-800 font-semibold text-sm uppercase tracking-widest mb-4">
            Safar sath · Kharcha aadha
          </p>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 leading-tight mb-6">
            Pakistan&apos;s friendly{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-emerald-800">
              ride sync network
            </span>
          </h1>
          <p className="text-lg text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Drivers post routes. Passengers book seats. Everyone splits petrol & toll in{' '}
            <strong>PKR</strong> — with chat to coordinate pickup, Motorway entry, or university runs.
          </p>

          <div className="max-w-2xl mx-auto mb-10">
            <div className="card shadow-soft border-primary-100/60">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-primary-500" />
                  <input
                    type="text"
                    placeholder="From (e.g. Johar Town, LHE)"
                    value={fromLocation}
                    onChange={(e) => setFromLocation(e.target.value)}
                    className="input-field pl-10"
                    onKeyDown={(e) => e.key === 'Enter' && goSearch()}
                  />
                </div>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-primary-500" />
                  <input
                    type="text"
                    placeholder="To (e.g. Saddar, KHI)"
                    value={toLocation}
                    onChange={(e) => setToLocation(e.target.value)}
                    className="input-field pl-10"
                    onKeyDown={(e) => e.key === 'Enter' && goSearch()}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={goSearch}
                className="w-full btn-primary mt-4 flex items-center justify-center gap-2"
              >
                <Search className="w-5 h-5" />
                Find rides
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" className="btn-primary text-base px-8 py-3 inline-flex justify-center">
              Create free account
            </Link>
            <Link href="/how-it-works" className="btn-secondary text-base px-8 py-3 inline-flex justify-center">
              How it works
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">Why RIDE SYNC?</h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Less congestion, lower fuel bills, and real human company — from Saddar to DHA, or Lahore to Islamabad.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="card text-center hover:border-primary-200/80 transition-all duration-300 hover:shadow-lg"
            >
              <div className="text-primary-600 mb-4 flex justify-center">{feature.icon}</div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">{feature.title}</h3>
              <p className="text-slate-600 text-sm leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-br from-primary-700 via-primary-800 to-slate-900 py-20 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready for your next trip?</h2>
          <p className="text-lg text-emerald-100/90 mb-8 max-w-2xl mx-auto">
            Join as a driver or passenger — post your Civic or Corolla route, or grab a seat going your way.
          </p>
          <Link
            href="/dashboard"
            className="inline-block bg-white text-primary-800 font-bold py-3 px-10 rounded-xl hover:bg-emerald-50 transition-colors shadow-lg"
          >
            Open ride board
          </Link>
        </div>
      </div>

      <footer className="bg-slate-950 text-slate-300 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Car className="w-8 h-8 text-primary-400" />
                <span className="text-xl font-bold text-white tracking-wide">RIDE SYNC</span>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">
                Connecting travelers for shared rides across Pakistan — responsibly and affordably.
              </p>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/features" className="hover:text-white">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-white">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/safety" className="hover:text-white">
                    Safety
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/about" className="hover:text-white">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/careers" className="hover:text-white">
                    Careers
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/help" className="hover:text-white">
                    Help
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white">
                    Terms
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-white">
                    Privacy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-10 pt-8 text-center text-slate-500 text-sm">
            <p>© {new Date().getFullYear()} RIDE SYNC · Rawail Ahmed</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
