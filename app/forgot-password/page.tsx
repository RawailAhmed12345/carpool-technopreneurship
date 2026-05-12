import Link from 'next/link'
import { Car, Mail } from 'lucide-react'

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-pk-stripes flex items-center justify-center px-4">
      <div className="card max-w-md w-full text-center">
        <div className="w-14 h-14 rounded-2xl bg-primary-600 flex items-center justify-center shadow-lg mx-auto mb-6">
          <Car className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Reset password</h1>
        <p className="text-slate-600 text-sm mb-6">
          Self-service reset is coming soon. For now, email support from your registered address and we will help you
          regain access.
        </p>
        <a
          href="mailto:support@ridesync.app?subject=RIDE%20SYNC%20password%20reset"
          className="btn-primary inline-flex items-center gap-2 mb-6"
        >
          <Mail className="w-5 h-5" />
          Email support
        </a>
        <p className="text-sm text-slate-500">
          <Link href="/login" className="text-primary-700 font-medium hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
