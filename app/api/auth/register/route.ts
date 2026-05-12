import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/password'
import { UserType } from '@prisma/client'

const pkPhone = /^(\+92|0092|92|0)?3[0-9]{9}$/

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const {
      firstName,
      lastName,
      email,
      phone,
      password,
      userType,
      vehicleInfo,
    } = body as {
      firstName?: string
      lastName?: string
      email?: string
      phone?: string
      password?: string
      userType?: string
      vehicleInfo?: string
    }

    if (!firstName?.trim() || !lastName?.trim() || !email?.trim() || !phone?.trim() || !password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 })
    }

    const normalized = phone.replace(/\s/g, '')
    if (!pkPhone.test(normalized)) {
      return NextResponse.json({ error: 'Enter a valid Pakistan mobile number (e.g. 03XXXXXXXXX)' }, { status: 400 })
    }

    let type: UserType = UserType.BOTH
    if (userType === 'driver') type = UserType.DRIVER
    else if (userType === 'passenger') type = UserType.PASSENGER
    else if (userType === 'both') type = UserType.BOTH

    const exists = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    })
    if (exists) {
      return NextResponse.json({ error: 'An account with this email already exists' }, { status: 409 })
    }

    const passwordHash = await hashPassword(password)

    await prisma.user.create({
      data: {
        email: email.trim().toLowerCase(),
        passwordHash,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: normalized,
        userType: type,
        vehicleInfo: type === UserType.PASSENGER ? null : vehicleInfo?.trim() || null,
      },
    })

    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 })
  }
}
