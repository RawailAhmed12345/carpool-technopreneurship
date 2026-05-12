import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'
import { RequestStatus, RideStatus } from '@prisma/client'

type Ctx = { params: { id: string } }

export async function POST(_req: Request, context: Ctx) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id: rideId } = context.params

    const ride = await prisma.ride.findUnique({
      where: { id: rideId },
    })
    if (!ride || ride.status !== RideStatus.ACTIVE) {
      return NextResponse.json({ error: 'Ride not available' }, { status: 404 })
    }
    if (ride.driverId === session.user.id) {
      return NextResponse.json({ error: 'You cannot request your own ride' }, { status: 400 })
    }
    if (ride.seatsAvailable < 1) {
      return NextResponse.json({ error: 'No seats left' }, { status: 400 })
    }

    const existing = await prisma.rideRequest.findUnique({
      where: {
        rideId_passengerId: { rideId, passengerId: session.user.id },
      },
    })
    if (existing) {
      if (existing.status === RequestStatus.REJECTED || existing.status === RequestStatus.CANCELLED) {
        if (ride.seatsAvailable < 1) {
          return NextResponse.json({ error: 'No seats left' }, { status: 400 })
        }
        const renewed = await prisma.rideRequest.update({
          where: { id: existing.id },
          data: { status: RequestStatus.PENDING },
        })
        return NextResponse.json({ request: renewed, renewed: true })
      }
      return NextResponse.json({ error: 'You already requested this ride' }, { status: 409 })
    }

    const request = await prisma.rideRequest.create({
      data: {
        rideId,
        passengerId: session.user.id,
        status: RequestStatus.PENDING,
      },
    })

    return NextResponse.json({ request })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to send request' }, { status: 500 })
  }
}
