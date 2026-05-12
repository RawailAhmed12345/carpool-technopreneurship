import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'
import { RequestStatus } from '@prisma/client'

type Ctx = { params: { id: string } }

export async function PATCH(req: Request, context: Ctx) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = context.params
    const { action } = (await req.json()) as { action?: string }

    const rideRequest = await prisma.rideRequest.findUnique({
      where: { id },
      include: { ride: true },
    })
    if (!rideRequest) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 })
    }
    if (rideRequest.ride.driverId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    if (action === 'accept') {
      if (rideRequest.status !== RequestStatus.PENDING) {
        return NextResponse.json({ error: 'Request is not pending' }, { status: 400 })
      }
      if (rideRequest.ride.seatsAvailable < 1) {
        return NextResponse.json({ error: 'No seats available' }, { status: 400 })
      }

      await prisma.$transaction([
        prisma.rideRequest.update({
          where: { id },
          data: { status: RequestStatus.ACCEPTED },
        }),
        prisma.ride.update({
          where: { id: rideRequest.rideId },
          data: { seatsAvailable: { decrement: 1 } },
        }),
      ])

      return NextResponse.json({ ok: true })
    }

    if (action === 'reject') {
      await prisma.rideRequest.update({
        where: { id },
        data: { status: RequestStatus.REJECTED },
      })
      return NextResponse.json({ ok: true })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to update request' }, { status: 500 })
  }
}
