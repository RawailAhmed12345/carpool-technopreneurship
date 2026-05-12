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

    const rides = await prisma.ride.findMany({
      where: { driverId: session.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        requests: {
          include: {
            passenger: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
                rating: true,
              },
            },
          },
        },
      },
    })

    return NextResponse.json({ rides })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to load your rides' }, { status: 500 })
  }
}
