'use client'

import { useState, Suspense } from 'react'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, Mail, Lock, User, Phone, Car } from 'lucide-react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import toast from 'react-hot-toast'

interface RegisterForm {
  firstName: string
  lastName: string
  email: string
  phone: string
  password: string
  confirmPassword: string
  userType: 'driver' | 'passenger' | 'both'
  vehicleInfo?: string
}

const pkPhone = /^(\+92|0092|92|0)?3[0-9]{9}$/

function RegisterFormInner() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard'

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>({
    defaultValues: { userType: 'both' },
  })

  const password = watch('password')
  const userType = watch('userType')

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone,
          password: data.password,
          userType: data.userType,
          vehicleInfo: data.vehicleInfo,
        }),
      })
      const body = await res.json()
      if (!res.ok) {
        toast.error(body.error || 'Registration failed')
        return
      }

      const sign = await signIn('credentials', {
        email: data.email.trim().toLowerCase(),
        password: data.password,
        redirect: false,
      })
      if (sign?.error) {
        toast.success('Account created — please sign in')
        router.push('/login')
        return
      }
      toast.success('Account ready — welcome to Carpool PK!')
      router.push(callbackUrl.startsWith('/') ? callbackUrl : '/dashboard')
      router.refresh()
    } catch {
      toast.error('Something went wrong')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-pk-stripes flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="flex justify-center">
            <div className="w-14 h-14 rounded-2xl bg-primary-600 flex items-center justify-center shadow-lg">
              <Car className="w-8 h-8 text-white" />
            </div>
          </div>
          <h2 className="mt-6 text-3xl font-bold text-slate-900">Join Carpool PK</h2>
          <p className="mt-2 text-sm text-slate-600">Share fuel costs · travel with trust</p>
        </div>

        <div className="card">
          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-slate-700 mb-2">
                  First name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-5 h-5 text-primary-500" />
                  <input
                    id="firstName"
                    {...register('firstName', { required: 'Required' })}
                    className="input-field pl-10"
                    placeholder="Ahmed"
                  />
                </div>
                {errors.firstName && (
                  <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
                )}
              </div>
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-slate-700 mb-2">
                  Last name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-5 h-5 text-primary-500" />
                  <input
                    id="lastName"
                    {...register('lastName', { required: 'Required' })}
                    className="input-field pl-10"
                    placeholder="Raza"
                  />
                </div>
                {errors.lastName && (
                  <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-5 h-5 text-primary-500" />
                <input
                  id="email"
                  type="email"
                  {...register('email', {
                    required: 'Required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email',
                    },
                  })}
                  className="input-field pl-10"
                  placeholder="you@example.com"
                />
              </div>
              {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-2">
                Mobile (Pakistan)
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 w-5 h-5 text-primary-500" />
                <input
                  id="phone"
                  type="tel"
                  {...register('phone', {
                    required: 'Required',
                    pattern: {
                      value: pkPhone,
                      message: 'Use 03XXXXXXXXX or +923XXXXXXXXX',
                    },
                  })}
                  className="input-field pl-10"
                  placeholder="03XXXXXXXXX"
                />
              </div>
              {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>}
            </div>

            <div>
              <p className="block text-sm font-medium text-slate-700 mb-2">I want to</p>
              <div className="space-y-2">
                {(
                  [
                    ['driver', 'Offer rides (I have a car)'],
                    ['passenger', 'Find rides only'],
                    ['both', 'Both — drive & ride'],
                  ] as const
                ).map(([value, label]) => (
                  <label key={value} className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      value={value}
                      {...register('userType', { required: true })}
                      className="text-primary-600 border-slate-300"
                    />
                    <span className="text-sm text-slate-700">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            {(userType === 'driver' || userType === 'both') && (
              <div>
                <label htmlFor="vehicleInfo" className="block text-sm font-medium text-slate-700 mb-2">
                  Vehicle
                </label>
                <div className="relative">
                  <Car className="absolute left-3 top-3 w-5 h-5 text-primary-500" />
                  <input
                    id="vehicleInfo"
                    {...register('vehicleInfo')}
                    className="input-field pl-10"
                    placeholder="e.g. Honda Civic 2020, 3 seats"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-primary-500" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  {...register('password', {
                    required: 'Required',
                    minLength: { value: 8, message: 'At least 8 characters' },
                  })}
                  className="input-field pl-10 pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700 mb-2">
                Confirm password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-primary-500" />
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  {...register('confirmPassword', {
                    required: 'Required',
                    validate: (v) => v === password || 'Passwords do not match',
                  })}
                  className="input-field pl-10 pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : null}
              {isLoading ? 'Creating…' : 'Create account'}
            </button>

            <p className="text-center text-sm text-slate-600">
              Already have an account?{' '}
              <Link
                href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
                className="font-semibold text-primary-700"
              >
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading…</div>}>
      <RegisterFormInner />
    </Suspense>
  )
}
