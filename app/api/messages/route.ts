import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'

/** List recent threads (partner + last message) for current user */
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const partnerId = searchParams.get('partnerId')?.trim()
    const rideId = searchParams.get('rideId')?.trim()

    if (partnerId) {
      const messages = await prisma.message.findMany({
        where: {
          OR: [
            { senderId: session.user.id, receiverId: partnerId },
            { senderId: partnerId, receiverId: session.user.id },
          ],
          ...(rideId ? { rideId } : {}),
        },
        orderBy: { createdAt: 'asc' },
        take: 200,
      })
      return NextResponse.json({ messages })
    }

    const all = await prisma.message.findMany({
      where: {
        OR: [{ senderId: session.user.id }, { receiverId: session.user.id }],
      },
      orderBy: { createdAt: 'desc' },
      take: 500,
      include: {
        ride: { select: { id: true, fromLocation: true, toLocation: true } },
      },
    })

    const partnerMap = new Map<
      string,
      { partnerId: string; last: (typeof all)[0]; rideId: string | null }
    >()

    for (const m of all) {
      const pid = m.senderId === session.user.id ? m.receiverId : m.senderId
      const key = `${pid}:${m.rideId ?? 'general'}`
      if (!partnerMap.has(key)) {
        partnerMap.set(key, { partnerId: pid, last: m, rideId: m.rideId })
      }
    }

    const threads = Array.from(partnerMap.values()).slice(0, 30)

    const partnerIds = Array.from(new Set(threads.map((t) => t.partnerId)))
    const users = await prisma.user.findMany({
      where: { id: { in: partnerIds } },
      select: { id: true, firstName: true, lastName: true },
    })
    const nameById = Object.fromEntries(users.map((u) => [u.id, `${u.firstName} ${u.lastName}`]))

    return NextResponse.json({
      threads: threads.map((t) => ({
        partnerId: t.partnerId,
        partnerName: nameById[t.partnerId] ?? 'User',
        rideId: t.rideId,
        lastMessage: t.last.body,
        lastAt: t.last.createdAt,
        ride: t.last.ride,
      })),
    })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to load messages' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { receiverId, body, rideId } = (await req.json()) as {
      receiverId?: string
      body?: string
      rideId?: string | null
    }

    if (!receiverId?.trim() || !body?.trim()) {
      return NextResponse.json({ error: 'Receiver and message required' }, { status: 400 })
    }
    if (receiverId === session.user.id) {
      return NextResponse.json({ error: 'Invalid receiver' }, { status: 400 })
    }

    const message = await prisma.message.create({
      data: {
        senderId: session.user.id,
        receiverId: receiverId.trim(),
        body: body.trim().slice(0, 2000),
        rideId: rideId?.trim() || null,
      },
    })

    return NextResponse.json({ message })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
  }
}
