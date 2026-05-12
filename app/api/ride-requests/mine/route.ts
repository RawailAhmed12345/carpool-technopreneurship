import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const requests = await prisma.rideRequest.findMany({
      where: { passengerId: session.user.id },
      include: {
        ride: {
          select: {
            id: true,
            fromLocation: true,
            toLocation: true,
            driverId: true,
            rideDate: true,
            rideTime: true,
          },
        },
      },
    })

    return NextResponse.json({ requests })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to load requests' }, { status: 500 })
  }
}
