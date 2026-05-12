import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        userType: true,
        vehicleInfo: true,
        rating: true,
        reviewCount: true,
      },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({ user })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to load profile' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = (await req.json()) as {
      phone?: string
      vehicleInfo?: string | null
    }

    const pkPhone = /^(\+92|0092|92|0)?3[0-9]{9}$/
    if (body.phone != null) {
      const n = body.phone.replace(/\s/g, '')
      if (!pkPhone.test(n)) {
        return NextResponse.json({ error: 'Invalid Pakistan phone number' }, { status: 400 })
      }
    }

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        ...(body.phone != null ? { phone: body.phone.replace(/\s/g, '') } : {}),
        ...(body.vehicleInfo !== undefined ? { vehicleInfo: body.vehicleInfo?.trim() || null } : {}),
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        userType: true,
        vehicleInfo: true,
        rating: true,
        reviewCount: true,
      },
    })

    return NextResponse.json({ user })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
  }
}
