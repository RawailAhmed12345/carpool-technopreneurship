import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'
import { RideStatus } from '@prisma/client'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const fromQ = searchParams.get('from')?.trim().toLowerCase() || ''
    const toQ = searchParams.get('to')?.trim().toLowerCase() || ''
    const dateQ = searchParams.get('date')?.trim()

    const rides = await prisma.ride.findMany({
      where: {
        status: RideStatus.ACTIVE,
        seatsAvailable: { gt: 0 },
        ...(fromQ
          ? { fromLocation: { contains: fromQ, mode: 'insensitive' as const } }
          : {}),
        ...(toQ ? { toLocation: { contains: toQ, mode: 'insensitive' as const } } : {}),
        ...(dateQ
          ? {
              rideDate: {
                equals: new Date(dateQ + 'T12:00:00.000Z'),
              },
            }
          : {}),
      },
      orderBy: [{ rideDate: 'asc' }, { rideTime: 'asc' }],
      include: {
        driver: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            rating: true,
            reviewCount: true,
          },
        },
      },
    })

    return NextResponse.json({ rides })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to load rides' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const {
      fromLocation,
      toLocation,
      date,
      time,
      pricePerPerson,
      seats,
      vehicle,
      description,
    } = body as Record<string, string | number | undefined>

    if (!fromLocation || !toLocation || !date || !time || pricePerPerson == null || seats == null) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const seatsNum = Number(seats)
    const price = Math.round(Number(pricePerPerson))
    if (seatsNum < 1 || seatsNum > 8 || price < 0) {
      return NextResponse.json({ error: 'Invalid seats or price' }, { status: 400 })
    }

    const ride = await prisma.ride.create({
      data: {
        driverId: session.user.id,
        fromLocation: String(fromLocation).trim(),
        toLocation: String(toLocation).trim(),
        rideDate: new Date(String(date) + 'T12:00:00.000Z'),
        rideTime: String(time),
        pricePerPerson: price,
        seatsTotal: seatsNum,
        seatsAvailable: seatsNum,
        vehicle: vehicle ? String(vehicle).trim() : null,
        description: description ? String(description).trim() : null,
        status: RideStatus.ACTIVE,
      },
    })

    return NextResponse.json({ ride })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to post ride' }, { status: 500 })
  }
}
