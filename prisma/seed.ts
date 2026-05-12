import { PrismaClient, UserType, RideStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const passwordHash = await bcrypt.hash('Demo12345', 12)

  const driver = await prisma.user.upsert({
    where: { email: 'driver.demo@ridesync.app' },
    update: {},
    create: {
      email: 'driver.demo@ridesync.app',
      passwordHash,
      firstName: 'Ahmed',
      lastName: 'Raza',
      phone: '03001234567',
      userType: UserType.DRIVER,
      vehicleInfo: 'Honda Civic 2022 — 3 seats',
      rating: 4.9,
      reviewCount: 28,
    },
  })

  const driver2 = await prisma.user.upsert({
    where: { email: 'sana.demo@ridesync.app' },
    update: {},
    create: {
      email: 'sana.demo@ridesync.app',
      passwordHash,
      firstName: 'Sana',
      lastName: 'Malik',
      phone: '03007654321',
      userType: UserType.BOTH,
      vehicleInfo: 'Toyota Corolla — 2 seats',
      rating: 4.8,
      reviewCount: 12,
    },
  })

  await prisma.user.upsert({
    where: { email: 'passenger.demo@ridesync.app' },
    update: {},
    create: {
      email: 'passenger.demo@ridesync.app',
      passwordHash,
      firstName: 'Bilal',
      lastName: 'Khan',
      phone: '03211234567',
      userType: UserType.PASSENGER,
      rating: 5,
      reviewCount: 4,
    },
  })

  const count = await prisma.ride.count()
  if (count === 0) {
    const d = new Date()
    d.setDate(d.getDate() + 2)
    const d2 = new Date()
    d2.setDate(d2.getDate() + 5)
    const d3 = new Date()
    d3.setDate(d3.getDate() + 1)

    await prisma.ride.createMany({
      data: [
        {
          driverId: driver.id,
          fromLocation: 'Clifton, Karachi',
          toLocation: 'Jinnah International Airport (KHI)',
          rideDate: d,
          rideTime: '07:30',
          pricePerPerson: 450,
          seatsTotal: 3,
          seatsAvailable: 3,
          vehicle: 'Honda Civic 2022',
          description: 'Airport drop — polite passengers only. AC on. No smoking.',
          status: RideStatus.ACTIVE,
        },
        {
          driverId: driver2.id,
          fromLocation: 'Gulberg III, Lahore',
          toLocation: 'Allama Iqbal International Airport (LHE)',
          rideDate: d2,
          rideTime: '16:00',
          pricePerPerson: 380,
          seatsTotal: 2,
          seatsAvailable: 2,
          vehicle: 'Toyota Corolla',
          description: 'Split fuel + tolls fairly. WhatsApp coordination before trip.',
          status: RideStatus.ACTIVE,
        },
        {
          driverId: driver.id,
          fromLocation: 'F-7 Markaz, Islamabad',
          toLocation: 'Blue Area, Islamabad',
          rideDate: d3,
          rideTime: '09:00',
          pricePerPerson: 200,
          seatsTotal: 4,
          seatsAvailable: 4,
          vehicle: 'Suzuki Swift',
          description: 'Daily commute route — reliable timing Insha’Allah.',
          status: RideStatus.ACTIVE,
        },
      ],
    })
  }

  console.log('Seed complete. Demo logins (password: Demo12345):')
  console.log('  driver.demo@ridesync.app')
  console.log('  sana.demo@ridesync.app')
  console.log('  passenger.demo@ridesync.app')
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
