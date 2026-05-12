import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'
import { RideStatus } from '@prisma/client'

type Ctx = { params: { id: string } }

export async function PATCH(req: Request, context: Ctx) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = context.params
    const existing = await prisma.ride.findFirst({
      where: { id, driverId: session.user.id },
    })
    if (!existing) {
      return NextResponse.json({ error: 'Ride not found' }, { status: 404 })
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
      status,
    } = body as Record<string, string | number | undefined>

    const seatsNum = seats != null ? Number(seats) : existing.seatsTotal
    const taken = existing.seatsTotal - existing.seatsAvailable
    const newTotal = Math.max(seatsNum, taken)
    const newAvailable = Math.max(0, newTotal - taken)

    const ride = await prisma.ride.update({
      where: { id },
      data: {
        ...(fromLocation != null ? { fromLocation: String(fromLocation).trim() } : {}),
        ...(toLocation != null ? { toLocation: String(toLocation).trim() } : {}),
        ...(date != null ? { rideDate: new Date(String(date) + 'T12:00:00.000Z') } : {}),
        ...(time != null ? { rideTime: String(time) } : {}),
        ...(pricePerPerson != null ? { pricePerPerson: Math.round(Number(pricePerPerson)) } : {}),
        ...(seats != null
          ? {
              seatsTotal: newTotal,
              seatsAvailable: newAvailable,
            }
          : {}),
        ...(vehicle !== undefined ? { vehicle: vehicle ? String(vehicle).trim() : null } : {}),
        ...(description !== undefined ? { description: description ? String(description).trim() : null } : {}),
        ...(status === 'cancelled' ? { status: RideStatus.CANCELLED } : {}),
        ...(status === 'completed' ? { status: RideStatus.COMPLETED } : {}),
        ...(status === 'active' ? { status: RideStatus.ACTIVE } : {}),
      },
    })

    return NextResponse.json({ ride })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to update ride' }, { status: 500 })
  }
}

export async function DELETE(_req: Request, context: Ctx) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = context.params
    const existing = await prisma.ride.findFirst({
      where: { id, driverId: session.user.id },
    })
    if (!existing) {
      return NextResponse.json({ error: 'Ride not found' }, { status: 404 })
    }

    await prisma.ride.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to delete ride' }, { status: 500 })
  }
}
