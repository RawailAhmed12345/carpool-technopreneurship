'use client'

import { useCallback, useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import {
  Search,
  MapPin,
  Calendar,
  Clock,
  Users,
  Car,
  Plus,
  MessageCircle,
  Star,
  User,
  LogOut,
  X,
  Edit,
  Trash2,
  Send,
  ChevronLeft,
  Info,
  Check,
  XCircle,
} from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { formatDatePk, formatPkr } from '@/lib/format'

type DriverBrief = {
  id: string
  firstName: string
  lastName: string
  rating: number
  reviewCount: number
}

type RideCard = {
  id: string
  fromLocation: string
  toLocation: string
  rideDate: string
  rideTime: string
  pricePerPerson: number
  seatsAvailable: number
  seatsTotal: number
  vehicle: string | null
  description: string | null
  driver: DriverBrief
}

type PassengerBrief = {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  rating: number
}

type RequestItem = {
  id: string
  status: string
  passenger: PassengerBrief
}

type MyRide = RideCard & {
  status: string
  requests: RequestItem[]
}

type Thread = {
  partnerId: string
  partnerName: string
  rideId: string | null
  lastMessage: string
  lastAt: string
  ride: { id: string; fromLocation: string; toLocation: string } | null
}

type ChatMsg = {
  id: string
  senderId: string
  receiverId: string
  body: string
  createdAt: string
}

export default function Dashboard() {
  const { data: session, status } = useSession()
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()

  const loginRedirect = () => {
    const q = searchParams.toString()
    const dest = q ? `${pathname}?${q}` : pathname
    router.push(`/login?callbackUrl=${encodeURIComponent(dest)}`)
  }
  const [activeTab, setActiveTab] = useState<'search' | 'my-rides' | 'messages' | 'profile'>('search')

  const [fromLocation, setFromLocation] = useState('')
  const [toLocation, setToLocation] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [showPostRideModal, setShowPostRideModal] = useState(false)
  const [editingRideId, setEditingRideId] = useState<string | null>(null)

  const [rides, setRides] = useState<RideCard[]>([])
  const [myRides, setMyRides] = useState<MyRide[]>([])
  const [myPassengerRequests, setMyPassengerRequests] = useState<
    { id: string; status: string; rideId: string }[]
  >([])
  const [loadingRides, setLoadingRides] = useState(true)

  const [profile, setProfile] = useState<{
    firstName: string
    lastName: string
    email: string
    phone: string
    vehicleInfo: string | null
    rating: number
    reviewCount: number
  } | null>(null)
  const [profileForm, setProfileForm] = useState({ phone: '', vehicleInfo: '' })

  const [postRideForm, setPostRideForm] = useState({
    from: '',
    to: '',
    date: '',
    time: '',
    price: '',
    seats: '',
    vehicle: '',
    description: '',
  })

  const [detailRide, setDetailRide] = useState<RideCard | null>(null)

  const [threads, setThreads] = useState<Thread[]>([])
  const [activeChat, setActiveChat] = useState<{
    partnerId: string
    partnerName: string
    rideId: string | null
  } | null>(null)
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([])
  const [chatInput, setChatInput] = useState('')

  const loadRides = useCallback(async () => {
    setLoadingRides(true)
    try {
      const q = new URLSearchParams()
      if (fromLocation.trim()) q.set('from', fromLocation.trim())
      if (toLocation.trim()) q.set('to', toLocation.trim())
      if (selectedDate) q.set('date', selectedDate)
      const res = await fetch(`/api/rides?${q.toString()}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setRides(data.rides)
    } catch {
      toast.error('Could not load rides')
    } finally {
      setLoadingRides(false)
    }
  }, [fromLocation, toLocation, selectedDate])

  const loadMyRides = useCallback(async () => {
    const res = await fetch('/api/rides/mine')
    if (!res.ok) return
    const data = await res.json()
    setMyRides(data.rides)
  }, [])

  const loadMyRequests = useCallback(async () => {
    const res = await fetch('/api/ride-requests/mine')
    if (!res.ok) return
    const data = await res.json()
    setMyPassengerRequests(
      (data.requests as { id: string; status: string; ride: { id: string } }[]).map((r) => ({
        id: r.id,
        status: r.status,
        rideId: r.ride.id,
      })),
    )
  }, [])

  const loadProfile = useCallback(async () => {
    const res = await fetch('/api/user/me')
    if (!res.ok) return
    const data = await res.json()
    setProfile(data.user)
    setProfileForm({
      phone: data.user.phone,
      vehicleInfo: data.user.vehicleInfo || '',
    })
  }, [])

  const loadThreads = useCallback(async () => {
    const res = await fetch('/api/messages')
    if (!res.ok) return
    const data = await res.json()
    setThreads(data.threads || [])
  }, [])

  const loadChat = useCallback(async (partnerId: string, rideId: string | null) => {
    const q = new URLSearchParams({ partnerId })
    if (rideId) q.set('rideId', rideId)
    const res = await fetch(`/api/messages?${q}`)
    if (!res.ok) return
    const data = await res.json()
    setChatMessages(data.messages || [])
  }, [])

  useEffect(() => {
    const f = searchParams.get('from') || ''
    const t = searchParams.get('to') || ''
    if (f) setFromLocation(f)
    if (t) setToLocation(t)
  }, [searchParams])

  useEffect(() => {
    loadRides()
  }, [loadRides])

  useEffect(() => {
    if (status === 'authenticated') {
      loadMyRides()
      loadMyRequests()
      loadProfile()
      loadThreads()
    }
  }, [status, loadMyRides, loadMyRequests, loadProfile, loadThreads])

  useEffect(() => {
    if (activeChat) {
      const id = window.setInterval(() => {
        loadChat(activeChat.partnerId, activeChat.rideId)
      }, 5000)
      return () => clearInterval(id)
    }
  }, [activeChat, loadChat])

  useEffect(() => {
    if (activeChat) loadChat(activeChat.partnerId, activeChat.rideId)
  }, [activeChat, loadChat])

  const requestStatusForRide = (rideId: string) =>
    myPassengerRequests.find((r) => r.rideId === rideId)?.status

  const handleSearch = () => {
    loadRides()
    toast.success('Updated results')
  }

  const handleRequestRide = async (rideId: string) => {
    if (!session) {
      toast.error('Sign in to request a seat')
      loginRedirect()
      return
    }
    const res = await fetch(`/api/rides/${rideId}/request`, { method: 'POST' })
    const data = await res.json()
    if (!res.ok) {
      toast.error(data.error || 'Request failed')
      return
    }
    toast.success(data.renewed ? 'Request sent again' : 'Request sent! Chat with the driver to coordinate.')
    loadMyRequests()
  }

  const handlePostRide = async () => {
    if (!session) {
      toast.error('Sign in to post a ride')
      loginRedirect()
      return
    }
    if (
      !postRideForm.from ||
      !postRideForm.to ||
      !postRideForm.date ||
      !postRideForm.time ||
      !postRideForm.price ||
      !postRideForm.seats
    ) {
      toast.error('Please fill all required fields')
      return
    }

    if (editingRideId) {
      const res = await fetch(`/api/rides/${editingRideId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromLocation: postRideForm.from,
          toLocation: postRideForm.to,
          date: postRideForm.date,
          time: postRideForm.time,
          pricePerPerson: postRideForm.price,
          seats: postRideForm.seats,
          vehicle: postRideForm.vehicle,
          description: postRideForm.description,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Update failed')
        return
      }
      toast.success('Ride updated')
    } else {
      const res = await fetch('/api/rides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromLocation: postRideForm.from,
          toLocation: postRideForm.to,
          date: postRideForm.date,
          time: postRideForm.time,
          pricePerPerson: postRideForm.price,
          seats: postRideForm.seats,
          vehicle: postRideForm.vehicle,
          description: postRideForm.description,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Could not post ride')
        return
      }
      toast.success('Ride posted!')
    }

    setShowPostRideModal(false)
    setEditingRideId(null)
    setPostRideForm({
      from: '',
      to: '',
      date: '',
      time: '',
      price: '',
      seats: '',
      vehicle: '',
      description: '',
    })
    loadRides()
    loadMyRides()
  }

  const handleDeleteRide = async (rideId: string) => {
    if (!confirm('Delete this ride?')) return
    const res = await fetch(`/api/rides/${rideId}`, { method: 'DELETE' })
    if (!res.ok) {
      toast.error('Could not delete')
      return
    }
    toast.success('Ride removed')
    loadMyRides()
    loadRides()
  }

  const handleEditRide = (ride: MyRide) => {
    const d = new Date(ride.rideDate)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    setPostRideForm({
      from: ride.fromLocation,
      to: ride.toLocation,
      date: `${y}-${m}-${day}`,
      time: ride.rideTime,
      price: String(ride.pricePerPerson),
      seats: String(ride.seatsTotal),
      vehicle: ride.vehicle || '',
      description: ride.description || '',
    })
    setEditingRideId(ride.id)
    setShowPostRideModal(true)
  }

  const handleRequestAction = async (requestId: string, action: 'accept' | 'reject') => {
    const res = await fetch(`/api/ride-requests/${requestId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })
    const data = await res.json()
    if (!res.ok) {
      toast.error(data.error || 'Action failed')
      return
    }
    toast.success(action === 'accept' ? 'Passenger accepted' : 'Request declined')
    loadMyRides()
    loadRides()
  }

  const openChat = (partnerId: string, partnerName: string, rideId: string | null) => {
    if (!session) {
      toast.error('Sign in to chat with drivers')
      loginRedirect()
      return
    }
    setActiveTab('messages')
    setActiveChat({ partnerId, partnerName, rideId })
  }

  const sendChat = async () => {
    if (!activeChat || !chatInput.trim()) return
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        receiverId: activeChat.partnerId,
        body: chatInput.trim(),
        rideId: activeChat.rideId,
      }),
    })
    if (!res.ok) {
      toast.error('Message not sent')
      return
    }
    setChatInput('')
    loadChat(activeChat.partnerId, activeChat.rideId)
    loadThreads()
  }

  const saveProfile = async () => {
    const res = await fetch('/api/user/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone: profileForm.phone,
        vehicleInfo: profileForm.vehicleInfo || null,
      }),
    })
    const data = await res.json()
    if (!res.ok) {
      toast.error(data.error || 'Could not save')
      return
    }
    setProfile(data.user)
    toast.success('Profile saved')
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-emerald-50/80 to-white">
        <div className="animate-pulse text-primary-700 font-medium">Loading…</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 via-white to-slate-50">
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 gap-4">
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center shadow-md">
                <Car className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-lg font-bold text-slate-900 tracking-tight">Carpool PK</span>
                <p className="text-[10px] text-primary-700 font-medium -mt-0.5 hidden sm:block">
                  Safar sath, kharcha aadha
                </p>
              </div>
            </Link>
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => {
                  if (!session) {
                    toast.error('Sign in to post a ride')
                    loginRedirect()
                    return
                  }
                  setEditingRideId(null)
                  setPostRideForm({
                    from: '',
                    to: '',
                    date: '',
                    time: '',
                    price: '',
                    seats: '',
                    vehicle: '',
                    description: '',
                  })
                  setShowPostRideModal(true)
                }}
                className="btn-primary flex items-center text-sm py-2 px-3 sm:px-5"
              >
                <Plus className="w-4 h-4 mr-1.5 sm:mr-2" />
                <span className="hidden sm:inline">Post Ride</span>
                <span className="sm:hidden">Post</span>
              </button>
              {session ? (
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-red-600 px-2 py-2 rounded-lg hover:bg-red-50 transition-colors"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden md:inline">Logout</span>
                </button>
              ) : (
                <Link href="/login" className="btn-secondary text-sm py-2 px-3 sm:px-4">
                  Sign in
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {showPostRideModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-900">
                {editingRideId ? 'Edit ride' : 'Post a ride'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setShowPostRideModal(false)
                  setEditingRideId(null)
                }}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">From *</label>
                <input
                  type="text"
                  placeholder="e.g. DHA Phase 5, Karachi"
                  value={postRideForm.from}
                  onChange={(e) => setPostRideForm((p) => ({ ...p, from: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">To *</label>
                <input
                  type="text"
                  placeholder="e.g. Gulberg, Lahore"
                  value={postRideForm.to}
                  onChange={(e) => setPostRideForm((p) => ({ ...p, to: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Date *</label>
                  <input
                    type="date"
                    value={postRideForm.date}
                    onChange={(e) => setPostRideForm((p) => ({ ...p, date: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Time *</label>
                  <input
                    type="time"
                    value={postRideForm.time}
                    onChange={(e) => setPostRideForm((p) => ({ ...p, time: e.target.value }))}
                    className="input-field"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    PKR / seat *
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="500"
                    value={postRideForm.price}
                    onChange={(e) => setPostRideForm((p) => ({ ...p, price: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Seats *</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={postRideForm.seats}
                    onChange={(e) => setPostRideForm((p) => ({ ...p, seats: e.target.value }))}
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Vehicle</label>
                <input
                  type="text"
                  placeholder="e.g. Honda Civic 2021"
                  value={postRideForm.vehicle}
                  onChange={(e) => setPostRideForm((p) => ({ ...p, vehicle: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Notes</label>
                <textarea
                  placeholder="Pickup point, AC, luggage, etc."
                  value={postRideForm.description}
                  onChange={(e) => setPostRideForm((p) => ({ ...p, description: e.target.value }))}
                  rows={3}
                  className="input-field resize-none"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={handlePostRide} className="flex-1 btn-primary">
                  {editingRideId ? 'Save changes' : 'Publish ride'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPostRideModal(false)
                    setEditingRideId(null)
                  }}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {detailRide && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-slate-100">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Info className="w-5 h-5 text-primary-600" />
                Ride details
              </h3>
              <button
                type="button"
                onClick={() => setDetailRide(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-3 text-sm text-slate-600">
              <p>
                <span className="font-semibold text-slate-800">Route:</span>{' '}
                {detailRide.fromLocation} → {detailRide.toLocation}
              </p>
              <p>
                <span className="font-semibold text-slate-800">When:</span>{' '}
                {formatDatePk(detailRide.rideDate)} at {detailRide.rideTime}
              </p>
              <p>
                <span className="font-semibold text-slate-800">Driver:</span>{' '}
                {detailRide.driver.firstName} {detailRide.driver.lastName} (
                {detailRide.driver.rating.toFixed(1)}★)
              </p>
              <p>
                <span className="font-semibold text-slate-800">Vehicle:</span>{' '}
                {detailRide.vehicle || 'Not specified'}
              </p>
              <p>
                <span className="font-semibold text-slate-800">Seats left:</span>{' '}
                {detailRide.seatsAvailable}/{detailRide.seatsTotal}
              </p>
              <p className="text-primary-700 font-bold text-lg">
                {formatPkr(detailRide.pricePerPerson)} per seat
              </p>
              {detailRide.description && (
                <p className="border-t border-slate-100 pt-3">{detailRide.description}</p>
              )}
            </div>
            <div className="flex gap-2 mt-6">
              <button
                type="button"
                className="flex-1 btn-primary"
                onClick={() => {
                  handleRequestRide(detailRide.id)
                  setDetailRide(null)
                }}
              >
                Request seat
              </button>
              <button
                type="button"
                className="flex-1 btn-secondary"
                onClick={() => {
                  openChat(
                    detailRide.driver.id,
                    `${detailRide.driver.firstName} ${detailRide.driver.lastName}`,
                    detailRide.id,
                  )
                  setDetailRide(null)
                }}
              >
                Message
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card mb-8">
          <h2 className="text-xl font-bold text-slate-900 mb-1">Find a ride</h2>
          <p className="text-sm text-slate-500 mb-5">
            Search intercity or within city — prices in Pakistani Rupees (PKR).
          </p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative md:col-span-1">
              <MapPin className="absolute left-3 top-3 w-5 h-5 text-primary-500" />
              <input
                type="text"
                placeholder="From (area / city)"
                value={fromLocation}
                onChange={(e) => setFromLocation(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <div className="relative md:col-span-1">
              <MapPin className="absolute left-3 top-3 w-5 h-5 text-primary-500" />
              <input
                type="text"
                placeholder="To (area / city)"
                value={toLocation}
                onChange={(e) => setToLocation(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <div className="relative md:col-span-1">
              <Calendar className="absolute left-3 top-3 w-5 h-5 text-primary-500" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <button
              type="button"
              onClick={handleSearch}
              className="btn-primary flex items-center justify-center gap-2"
            >
              <Search className="w-5 h-5" />
              Search
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 sm:gap-6 mb-8 border-b border-slate-200 pb-1">
          {(
            [
              ['search', 'Browse rides'],
              ['my-rides', `My rides (${myRides.length})`],
              ['messages', 'Chat'],
              ['profile', 'Profile'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`pb-3 px-2 text-sm font-semibold border-b-2 -mb-px transition-colors ${
                activeTab === id
                  ? 'border-primary-600 text-primary-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'search' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <h3 className="text-lg font-bold text-slate-900">
                {loadingRides ? 'Loading…' : `${rides.length} rides`}
              </h3>
              <p className="text-xs text-slate-500">Verified-style ratings shown; stay safe & share route on WhatsApp.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {rides.map((ride) => {
                const st = requestStatusForRide(ride.id)
                const isSelf = session?.user?.id === ride.driver.id
                return (
                  <div
                    key={ride.id}
                    className="card hover:border-primary-200/80 transition-all duration-200"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary-100 to-emerald-100 flex items-center justify-center border border-primary-100">
                          <User className="w-5 h-5 text-primary-700" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900">
                            {ride.driver.firstName} {ride.driver.lastName}
                          </h4>
                          <div className="flex items-center gap-1 text-sm text-slate-600">
                            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                            {ride.driver.rating.toFixed(1)}
                            <span className="text-slate-400">
                              ({ride.driver.reviewCount} reviews)
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-primary-700">
                          {formatPkr(ride.pricePerPerson)}
                        </div>
                        <div className="text-xs text-slate-500">per seat</div>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4 text-sm text-slate-600">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 mt-0.5 text-primary-500 shrink-0" />
                        <span>
                          <span className="font-semibold text-slate-800">{ride.fromLocation}</span>
                          <span className="mx-2 text-slate-400">→</span>
                          <span className="font-semibold text-slate-800">{ride.toLocation}</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4 text-primary-500" />
                          {formatDatePk(ride.rideDate)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4 text-primary-500" />
                          {ride.rideTime}
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <Car className="w-4 h-4 text-primary-500" />
                          {ride.vehicle || 'Vehicle TBA'}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4 text-primary-500" />
                          {ride.seatsAvailable} left
                        </span>
                      </div>
                    </div>

                    {ride.description && (
                      <p className="text-sm text-slate-600 mb-4 line-clamp-3">{ride.description}</p>
                    )}

                    {st && (
                      <p className="text-xs font-medium text-amber-800 bg-amber-50 rounded-lg px-2 py-1.5 mb-3 inline-block">
                        Your request: {st}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => handleRequestRide(ride.id)}
                          disabled={ride.seatsAvailable < 1}
                          className="flex-1 min-w-[120px] btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          <MessageCircle className="w-4 h-4" />
                          Request
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDetailRide(ride)}
                        className="flex-1 min-w-[100px] btn-secondary"
                      >
                        Details
                      </button>
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() =>
                            openChat(
                              ride.driver.id,
                              `${ride.driver.firstName} ${ride.driver.lastName}`,
                              ride.id,
                            )
                          }
                          className="flex-1 min-w-[100px] btn-secondary flex items-center justify-center gap-1"
                        >
                          <Send className="w-4 h-4" />
                          Chat
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {!loadingRides && rides.length === 0 && (
              <div className="card text-center py-16 text-slate-500">
                <Car className="w-14 h-14 mx-auto mb-4 text-slate-300" />
                <p className="font-medium text-slate-700">No rides match your filters</p>
                <p className="text-sm mt-2">Try clearing the date or widening city names.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'my-rides' && !session && (
          <div className="card text-center py-16 max-w-lg mx-auto">
            <Car className="w-14 h-14 text-primary-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 mb-2">Sign in to manage your rides</h3>
            <p className="text-slate-600 text-sm mb-6">Post routes, accept passengers, and split fuel in PKR.</p>
            <button type="button" onClick={loginRedirect} className="btn-primary">
              Sign in / Register
            </button>
          </div>
        )}

        {activeTab === 'my-rides' && session && (
          <div className="space-y-6">
            <div className="flex justify-between items-center flex-wrap gap-3">
              <h3 className="text-lg font-bold text-slate-900">Rides you are offering</h3>
              <button
                type="button"
                onClick={() => {
                  setEditingRideId(null)
                  setPostRideForm({
                    from: '',
                    to: '',
                    date: '',
                    time: '',
                    price: '',
                    seats: '',
                    vehicle: '',
                    description: '',
                  })
                  setShowPostRideModal(true)
                }}
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                New ride
              </button>
            </div>

            {myRides.length === 0 ? (
              <div className="card text-center py-14">
                <Car className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">You have not posted any rides yet.</p>
                <button type="button" onClick={() => setShowPostRideModal(true)} className="btn-primary mt-6">
                  Post your first ride
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {myRides.map((ride) => (
                  <div key={ride.id} className="card border-primary-100/50">
                    <div className="flex justify-between items-start mb-3">
                      <span
                        className={`text-xs font-bold uppercase tracking-wide px-2 py-1 rounded-md ${
                          ride.status === 'ACTIVE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : ride.status === 'COMPLETED'
                              ? 'bg-slate-100 text-slate-700'
                              : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {ride.status}
                      </span>
                      <div className="text-right">
                        <div className="text-lg font-bold text-primary-700">
                          {formatPkr(ride.pricePerPerson)}
                        </div>
                        <div className="text-xs text-slate-500">per seat</div>
                      </div>
                    </div>
                    <div className="text-sm text-slate-600 space-y-1 mb-4">
                      <p className="font-semibold text-slate-900">
                        {ride.fromLocation} → {ride.toLocation}
                      </p>
                      <p>
                        {formatDatePk(ride.rideDate)} · {ride.rideTime}
                      </p>
                      <p>
                        {ride.vehicle || 'Vehicle'} · {ride.seatsAvailable}/{ride.seatsTotal} seats free
                      </p>
                    </div>

                    {ride.requests.length > 0 && (
                      <div className="border-t border-slate-100 pt-4 mt-2 space-y-3">
                        <p className="text-xs font-bold text-slate-500 uppercase">Passenger requests</p>
                        {ride.requests.map((req) => (
                          <div
                            key={req.id}
                            className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 rounded-xl p-3"
                          >
                            <div>
                              <p className="font-medium text-slate-900">
                                {req.passenger.firstName} {req.passenger.lastName}
                              </p>
                              <p className="text-xs text-slate-500">{req.passenger.phone}</p>
                              <p className="text-xs text-amber-700 font-medium mt-1">{req.status}</p>
                            </div>
                            <div className="flex gap-2">
                              {req.status === 'PENDING' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleRequestAction(req.id, 'accept')}
                                    className="p-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                                    title="Accept"
                                  >
                                    <Check className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRequestAction(req.id, 'reject')}
                                    className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-red-50"
                                    title="Decline"
                                  >
                                    <XCircle className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  openChat(
                                    req.passenger.id,
                                    `${req.passenger.firstName} ${req.passenger.lastName}`,
                                    ride.id,
                                  )
                                }
                                className="p-2 rounded-lg bg-primary-600 text-white"
                                title="Message"
                              >
                                <MessageCircle className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex gap-2 mt-4 pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleEditRide(ride)}
                        className="btn-secondary flex items-center gap-2 text-sm py-2"
                      >
                        <Edit className="w-4 h-4" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRide(ride.id)}
                        className="text-sm py-2 px-4 rounded-xl border border-red-200 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4 inline mr-1" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'messages' && !session && (
          <div className="card text-center py-16 max-w-lg mx-auto">
            <MessageCircle className="w-14 h-14 text-primary-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 mb-2">Sign in for chat</h3>
            <p className="text-slate-600 text-sm mb-6">Message drivers and passengers after you join Carpool PK.</p>
            <button type="button" onClick={loginRedirect} className="btn-primary">
              Sign in / Register
            </button>
          </div>
        )}

        {activeTab === 'messages' && session && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 min-h-[420px]">
            <div className="lg:col-span-2 card p-0 overflow-hidden flex flex-col">
              <div className="p-4 border-b border-slate-100 font-bold text-slate-900">Conversations</div>
              <div className="overflow-y-auto flex-1 max-h-[480px]">
                {threads.length === 0 && (
                  <p className="p-4 text-sm text-slate-500">No messages yet. Request a ride or reply to passengers.</p>
                )}
                {threads.map((t) => (
                  <button
                    key={`${t.partnerId}-${t.rideId}`}
                    type="button"
                    onClick={() => setActiveChat({ partnerId: t.partnerId, partnerName: t.partnerName, rideId: t.rideId })}
                    className={`w-full text-left px-4 py-3 border-b border-slate-50 hover:bg-emerald-50/50 transition-colors ${
                      activeChat?.partnerId === t.partnerId && activeChat?.rideId === t.rideId
                        ? 'bg-emerald-50'
                        : ''
                    }`}
                  >
                    <p className="font-semibold text-slate-900">{t.partnerName}</p>
                    {t.ride && (
                      <p className="text-xs text-primary-700 truncate">
                        {t.ride.fromLocation} → {t.ride.toLocation}
                      </p>
                    )}
                    <p className="text-xs text-slate-500 truncate mt-1">{t.lastMessage}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3 card flex flex-col p-0 overflow-hidden min-h-[420px]">
              {!activeChat ? (
                <div className="flex-1 flex items-center justify-center text-slate-400 p-8">
                  Select a conversation
                </div>
              ) : (
                <>
                  <div className="p-4 border-b border-slate-100 flex items-center gap-3 bg-white">
                    <button
                      type="button"
                      className="lg:hidden p-1"
                      onClick={() => setActiveChat(null)}
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <div>
                      <p className="font-bold text-slate-900">{activeChat.partnerName}</p>
                      <p className="text-xs text-slate-500">End-to-end friendly chat — stay respectful.</p>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/80 max-h-[340px]">
                    {chatMessages.map((m) => {
                      const mine = m.senderId === session?.user?.id
                      return (
                        <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${
                              mine
                                ? 'bg-primary-600 text-white rounded-br-md'
                                : 'bg-white border border-slate-200 text-slate-800 rounded-bl-md'
                            }`}
                          >
                            {m.body}
                            <p className={`text-[10px] mt-1 ${mine ? 'text-primary-100' : 'text-slate-400'}`}>
                              {new Date(m.createdAt).toLocaleString('en-PK', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  <div className="p-3 border-t border-slate-100 flex gap-2 bg-white">
                    <input
                      className="input-field flex-1"
                      placeholder="Type a message…"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && sendChat()}
                    />
                    <button type="button" onClick={sendChat} className="btn-primary px-4">
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {activeTab === 'profile' && !session && (
          <div className="card text-center py-16 max-w-lg mx-auto">
            <User className="w-14 h-14 text-primary-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 mb-2">Your profile</h3>
            <p className="text-slate-600 text-sm mb-6">Save your phone, vehicle, and build trust with ratings.</p>
            <button type="button" onClick={loginRedirect} className="btn-primary">
              Sign in / Register
            </button>
          </div>
        )}

        {activeTab === 'profile' && session && !profile && (
          <div className="card max-w-2xl py-16 text-center text-slate-600">Loading profile…</div>
        )}

        {activeTab === 'profile' && session && profile && (
          <div className="card max-w-2xl">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Your profile</h3>
            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-emerald-700 flex items-center justify-center text-white text-2xl font-bold">
                {profile.firstName[0]}
                {profile.lastName[0]}
              </div>
              <div>
                <h4 className="font-bold text-lg text-slate-900">
                  {profile.firstName} {profile.lastName}
                </h4>
                <p className="text-slate-600 text-sm">{profile.email}</p>
                <div className="flex items-center gap-1 text-sm text-slate-600 mt-1">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  {profile.rating.toFixed(1)} ({profile.reviewCount} reviews)
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone (Pakistan)</label>
                <input
                  type="tel"
                  className="input-field"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="03XXXXXXXXX"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Vehicle (if you drive)</label>
                <input
                  type="text"
                  className="input-field"
                  value={profileForm.vehicleInfo}
                  onChange={(e) => setProfileForm((p) => ({ ...p, vehicleInfo: e.target.value }))}
                  placeholder="Make, model, seats"
                />
              </div>
            </div>

            <button type="button" onClick={saveProfile} className="btn-primary mt-6">
              Save changes
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
