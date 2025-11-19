const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@resort.com' },
    update: {},
    create: {
      email: 'admin@resort.com',
      name: 'Admin User',
      password: adminPassword,
      role: 'ADMIN',
      phone: '+1234567890'
    }
  })
  console.log('Created admin user:', admin.email)

  // Create guest user
  const guestPassword = await bcrypt.hash('guest123', 10)
  const guest = await prisma.user.upsert({
    where: { email: 'guest@example.com' },
    update: {},
    create: {
      email: 'guest@example.com',
      name: 'Guest User',
      password: guestPassword,
      role: 'GUEST',
      phone: '+1234567891'
    }
  })
  console.log('Created guest user:', guest.email)

  // Create rooms
  const rooms = [
    {
      name: 'Deluxe Ocean View',
      description: 'Spacious room with stunning ocean views and modern amenities',
      capacity: 2,
      type: 'DELUXE',
      basePrice: 150,
      hasAC: true,
      images: ['https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800'],
      amenities: ['WiFi', 'TV', 'Mini Bar', 'Balcony', 'Ocean View']
    },
    {
      name: 'Standard Room',
      description: 'Comfortable room perfect for budget travelers',
      capacity: 2,
      type: 'STANDARD',
      basePrice: 80,
      hasAC: false,
      images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800'],
      amenities: ['WiFi', 'TV']
    },
    {
      name: 'Luxury Suite',
      description: 'Premium suite with separate living area and premium amenities',
      capacity: 4,
      type: 'SUITE',
      basePrice: 300,
      hasAC: true,
      images: ['https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800'],
      amenities: ['WiFi', 'TV', 'Mini Bar', 'Balcony', 'Jacuzzi', 'Room Service']
    }
  ]

  for (const room of rooms) {
    await prisma.room.create({ data: room })
  }
  console.log('Created rooms')

  // Create instructors
  const instructors = [
    {
      name: 'John Smith',
      photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
      experience: 10,
      languages: ['English', 'Spanish'],
      certifications: ['Rock Climbing Guide', 'First Aid Certified'],
      bio: 'Experienced outdoor guide with over 10 years of experience in adventure activities.'
    },
    {
      name: 'Sarah Johnson',
      photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
      experience: 8,
      languages: ['English', 'French'],
      certifications: ['Kayaking Instructor', 'Water Safety Certified'],
      bio: 'Passionate about water sports and safety, with extensive training in kayaking and canoeing.'
    },
    {
      name: 'Mike Davis',
      photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
      experience: 12,
      languages: ['English', 'German'],
      certifications: ['Hiking Guide', 'Wilderness First Responder'],
      bio: 'Expert hiking guide with knowledge of local trails and wildlife.'
    }
  ]

  for (const instructor of instructors) {
    await prisma.instructor.create({ data: instructor })
  }
  console.log('Created instructors')

  // Create activities
  const activities = [
    {
      name: 'Rock Climbing',
      description: 'Experience the thrill of rock climbing with our expert guides',
      difficulty: 'MEDIUM',
      duration: 120,
      basePrice: 75,
      safetyInfo: 'All equipment provided. Safety briefing included. Minimum age 12.',
      requiredGear: ['Helmet', 'Harness', 'Climbing Shoes'],
      images: ['https://images.unsplash.com/photo-1544966503-7cc75cbb9362?w=800']
    },
    {
      name: 'Kayaking Adventure',
      description: 'Explore the beautiful coastline by kayak',
      difficulty: 'EASY',
      duration: 90,
      basePrice: 50,
      safetyInfo: 'Life jackets mandatory. Basic swimming skills required.',
      requiredGear: ['Life Jacket', 'Paddle'],
      images: ['https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800']
    },
    {
      name: 'Mountain Hiking',
      description: 'Guided hiking tours through scenic mountain trails',
      difficulty: 'HARD',
      duration: 240,
      basePrice: 100,
      safetyInfo: 'Sturdy hiking boots required. Moderate fitness level recommended.',
      requiredGear: ['Hiking Boots', 'Backpack', 'Water Bottle'],
      images: ['https://images.unsplash.com/photo-1551632811-561732d1e306?w=800']
    }
  ]

  const createdActivities = []
  for (const activity of activities) {
    const created = await prisma.activity.create({ data: activity })
    createdActivities.push(created)
  }
  console.log('Created activities')

  // Create activity slots
  const instructorsList = await prisma.instructor.findMany()
  const today = new Date()
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(today)
    date.setDate(date.getDate() + i)
    
    for (const activity of createdActivities) {
      const instructor = instructorsList[Math.floor(Math.random() * instructorsList.length)]
      await prisma.activitySlot.create({
        data: {
          activityId: activity.id,
          instructorId: instructor.id,
          date: date,
          startTime: '09:00',
          endTime: '11:00',
          capacity: 10
        }
      })
      
      await prisma.activitySlot.create({
        data: {
          activityId: activity.id,
          instructorId: instructor.id,
          date: date,
          startTime: '14:00',
          endTime: '16:00',
          capacity: 10
        }
      })
    }
  }
  console.log('Created activity slots')

  // Create add-ons
  const addOns = [
    {
      name: 'BBQ Night',
      description: 'Enjoy a delicious BBQ dinner under the stars',
      price: 25,
      type: 'both'
    },
    {
      name: 'Campfire',
      description: 'Cozy campfire experience with marshmallows',
      price: 15,
      type: 'activity'
    },
    {
      name: 'Airport Pickup',
      description: 'Comfortable airport transfer service',
      price: 30,
      type: 'room'
    },
    {
      name: 'Breakfast Plan',
      description: 'Daily breakfast included',
      price: 20,
      type: 'room'
    }
  ]

  for (const addOn of addOns) {
    await prisma.addOn.create({ data: addOn })
  }
  console.log('Created add-ons')

  // Create seasonal pricing
  const seasonalPricing = [
    {
      seasonName: 'Peak Season',
      multiplier: 1.5,
      startDate: new Date('2024-06-01'),
      endDate: new Date('2024-08-31'),
      isWeekend: false
    },
    {
      seasonName: 'Weekend Premium',
      multiplier: 1.2,
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31'),
      isWeekend: true
    }
  ]

  for (const pricing of seasonalPricing) {
    await prisma.seasonalPricing.create({ data: pricing })
  }
  console.log('Created seasonal pricing')

  console.log('Seeding completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

