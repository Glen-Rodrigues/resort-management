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
    },
    {
      name: 'Beachfront Villa',
      description: 'Luxurious villa with direct beach access and private pool',
      capacity: 6,
      type: 'VILLA',
      basePrice: 450,
      hasAC: true,
      images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800'],
      amenities: ['WiFi', 'TV', 'Mini Bar', 'Private Pool', 'Beach Access', 'Kitchen', 'Jacuzzi']
    },
    {
      name: 'Standard Double',
      description: 'Cozy double room with essential amenities',
      capacity: 2,
      type: 'STANDARD',
      basePrice: 70,
      hasAC: false,
      images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800'],
      amenities: ['WiFi', 'TV', 'Private Bathroom']
    },
    {
      name: 'Deluxe Mountain View',
      description: 'Beautiful room overlooking the mountains with modern comforts',
      capacity: 2,
      type: 'DELUXE',
      basePrice: 140,
      hasAC: true,
      images: ['https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800'],
      amenities: ['WiFi', 'TV', 'Mini Bar', 'Balcony', 'Mountain View']
    },
    {
      name: 'Family Suite',
      description: 'Spacious suite perfect for families with children',
      capacity: 5,
      type: 'SUITE',
      basePrice: 280,
      hasAC: true,
      images: ['https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800'],
      amenities: ['WiFi', 'TV', 'Mini Bar', 'Sofa Bed', 'Kitchenette', 'Room Service']
    },
    {
      name: 'Premium Villa',
      description: 'Exclusive villa with premium amenities and stunning views',
      capacity: 8,
      type: 'VILLA',
      basePrice: 600,
      hasAC: true,
      images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800'],
      amenities: ['WiFi', 'TV', 'Full Kitchen', 'Private Pool', 'Garden', 'BBQ Area', 'Jacuzzi']
    },
    {
      name: 'Standard Single',
      description: 'Affordable single room for solo travelers',
      capacity: 1,
      type: 'STANDARD',
      basePrice: 60,
      hasAC: false,
      images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800'],
      amenities: ['WiFi', 'TV']
    },
    {
      name: 'Deluxe Garden View',
      description: 'Elegant room with garden views and premium amenities',
      capacity: 2,
      type: 'DELUXE',
      basePrice: 160,
      hasAC: true,
      images: ['https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800'],
      amenities: ['WiFi', 'TV', 'Mini Bar', 'Balcony', 'Garden View']
    },
    {
      name: 'Presidential Suite',
      description: 'Ultra-luxurious suite with the finest amenities and services',
      capacity: 4,
      type: 'SUITE',
      basePrice: 500,
      hasAC: true,
      images: ['https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800'],
      amenities: ['WiFi', 'TV', 'Mini Bar', 'Private Balcony', 'Jacuzzi', 'Butler Service', 'Private Dining']
    }
  ]

  // Clear existing rooms to prevent duplicates
  await prisma.room.deleteMany({}).catch(() => {})
  
  for (const room of rooms) {
    await prisma.room.create({
      data: room
    })
  }
  console.log('Created/Updated rooms')

  // Create instructors
  const instructors = [
    {
      name: 'John Smith',
      photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
      experience: 10,
      languages: ['English', 'Spanish'],
      certifications: ['Rock Climbing Guide', 'First Aid Certified', 'Wilderness Survival'],
      bio: 'Experienced outdoor guide with over 10 years of experience in adventure activities. Specialized in rock climbing and mountaineering.'
    },
    {
      name: 'Sarah Johnson',
      photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
      experience: 8,
      languages: ['English', 'French', 'Spanish'],
      certifications: ['Kayaking Instructor', 'Water Safety Certified', 'Lifeguard'],
      bio: 'Passionate about water sports and safety, with extensive training in kayaking and canoeing. Certified lifeguard with 8 years of experience.'
    },
    {
      name: 'Mike Davis',
      photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
      experience: 12,
      languages: ['English', 'German', 'French'],
      certifications: ['Hiking Guide', 'Wilderness First Responder', 'Mountain Guide'],
      bio: 'Expert hiking guide with knowledge of local trails and wildlife. Certified mountain guide with 12 years of experience.'
    },
    {
      name: 'Emma Wilson',
      photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400',
      experience: 7,
      languages: ['English', 'Italian'],
      certifications: ['Yoga Instructor', 'Meditation Guide', 'Wellness Coach'],
      bio: 'Certified yoga and meditation instructor with a passion for wellness and mindfulness. Specializes in outdoor yoga sessions.'
    },
    {
      name: 'David Chen',
      photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400',
      experience: 9,
      languages: ['English', 'Mandarin', 'Japanese'],
      certifications: ['Scuba Diving Instructor', 'Marine Biology Guide', 'First Aid'],
      bio: 'Professional scuba diving instructor with expertise in marine life. Certified PADI instructor with 9 years of experience.'
    },
    {
      name: 'Lisa Anderson',
      photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400',
      experience: 6,
      languages: ['English', 'Portuguese'],
      certifications: ['Surfing Instructor', 'Beach Safety', 'CPR Certified'],
      bio: 'Professional surfing instructor with a love for ocean sports. Certified beach safety instructor with 6 years of experience.'
    },
    {
      name: 'Robert Taylor',
      photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400',
      experience: 11,
      languages: ['English', 'Spanish', 'Portuguese'],
      certifications: ['Mountain Biking Guide', 'Trail Guide', 'Bike Mechanic'],
      bio: 'Expert mountain biking guide with extensive knowledge of local trails. Certified bike mechanic with 11 years of experience.'
    },
    {
      name: 'Maria Garcia',
      photo: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400',
      experience: 8,
      languages: ['English', 'Spanish', 'French'],
      certifications: ['Photography Guide', 'Nature Photography', 'Wildlife Guide'],
      bio: 'Professional photography guide specializing in nature and wildlife photography. Combines adventure with photography skills.'
    }
  ]

  // Clear existing instructors to prevent duplicates
  await prisma.instructor.deleteMany({}).catch(() => {})
  
  for (const instructor of instructors) {
    await prisma.instructor.create({
      data: instructor
    })
  }
  console.log('Created/Updated instructors')

  // Create activities
  const activities = [
    {
      name: 'Rock Climbing',
      description: 'Experience the thrill of rock climbing with our expert guides. Perfect for beginners and advanced climbers.',
      difficulty: 'MEDIUM',
      duration: 120,
      basePrice: 75,
      safetyInfo: 'All equipment provided. Safety briefing included. Minimum age 12. Maximum 8 participants per session.',
      requiredGear: ['Helmet', 'Harness', 'Climbing Shoes'],
      images: ['https://images.unsplash.com/photo-1544966503-7cc75cbb9362?w=800&h=600&fit=crop&auto=format&q=80']
    },
    {
      name: 'Kayaking Adventure',
      description: 'Explore the beautiful coastline by kayak. Discover hidden coves and marine life.',
      difficulty: 'EASY',
      duration: 90,
      basePrice: 50,
      safetyInfo: 'Life jackets mandatory. Basic swimming skills required. All equipment provided.',
      requiredGear: ['Life Jacket', 'Paddle'],
      images: ['https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800']
    },
    {
      name: 'Mountain Hiking',
      description: 'Guided hiking tours through scenic mountain trails. Experience breathtaking views and local wildlife.',
      difficulty: 'HARD',
      duration: 240,
      basePrice: 100,
      safetyInfo: 'Sturdy hiking boots required. Moderate fitness level recommended. Bring water and snacks.',
      requiredGear: ['Hiking Boots', 'Backpack', 'Water Bottle'],
      images: ['https://images.unsplash.com/photo-1551632811-561732d1e306?w=800']
    },
    {
      name: 'Snorkeling Expedition',
      description: 'Discover vibrant coral reefs and tropical fish in crystal clear waters.',
      difficulty: 'EASY',
      duration: 60,
      basePrice: 45,
      safetyInfo: 'Basic swimming skills required. All snorkeling equipment provided. Maximum 10 participants.',
      requiredGear: ['Snorkel', 'Mask', 'Fins'],
      images: ['https://images.unsplash.com/photo-1583212292454-04fe19d2d16d?w=800']
    },
    {
      name: 'Mountain Biking',
      description: 'Thrilling mountain biking adventure through challenging trails and scenic routes.',
      difficulty: 'MEDIUM',
      duration: 180,
      basePrice: 85,
      safetyInfo: 'Helmet mandatory. Moderate fitness level required. Bikes and safety equipment provided.',
      requiredGear: ['Helmet', 'Bike', 'Protective Gear'],
      images: ['https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=800']
    },
    {
      name: 'Sunset Yoga',
      description: 'Relaxing outdoor yoga session with stunning sunset views. Perfect for all levels.',
      difficulty: 'EASY',
      duration: 60,
      basePrice: 35,
      safetyInfo: 'Yoga mats provided. Suitable for all fitness levels. Bring comfortable clothing.',
      requiredGear: ['Yoga Mat', 'Water Bottle'],
      images: ['https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800']
    }
  ]

  // Clear existing activities to prevent duplicates
  await prisma.activity.deleteMany({}).catch(() => {})
  
  const createdActivities = []
  for (const activity of activities) {
    const created = await prisma.activity.create({
      data: activity
    })
    createdActivities.push(created)
  }
  console.log('Created/Updated activities')

  // Create instructor users (after instructors are created)
  // Create users for the first 3 instructors: John Smith, Sarah Johnson, Mike Davis
  const instructorNames = ['John Smith', 'Sarah Johnson', 'Mike Davis']
  const instructorsList = await prisma.instructor.findMany({
    where: {
      name: { in: instructorNames }
    }
  })
  
  for (const instructor of instructorsList) {
    const instructorPassword = await bcrypt.hash('instructor123', 10)
    // Fix email format: replace all spaces with dots
    const email = `${instructor.name.toLowerCase().replace(/\s+/g, '.')}@resort.com`
    await prisma.user.upsert({
      where: { email },
      update: {
        password: instructorPassword,
        role: 'INSTRUCTOR'
      },
      create: {
        email,
        name: instructor.name,
        password: instructorPassword,
        role: 'INSTRUCTOR',
        phone: `+1234567${Math.floor(Math.random() * 1000)}`
      }
    })
    console.log(`Created instructor user: ${email}`)
  }
  console.log('Created instructor users')

  // Clear existing activity slots to prevent duplicates
  await prisma.activitySlot.deleteMany({}).catch(() => {})

  // Create activity slots
  const today = new Date()
  
  // Create slots for the next 14 days with varying times and capacities
  const timeSlots = [
    { start: '08:00', end: '10:00', capacity: 8 },
    { start: '10:00', end: '12:00', capacity: 10 },
    { start: '14:00', end: '16:00', capacity: 12 },
    { start: '16:00', end: '18:00', capacity: 10 },
    { start: '18:00', end: '19:00', capacity: 15 } // For sunset yoga
  ]
  
  for (let i = 0; i < 14; i++) {
    const date = new Date(today)
    date.setDate(date.getDate() + i)
    
    for (const activity of createdActivities) {
      // Assign appropriate instructors based on activity type
      let suitableInstructors = instructorsList
      if (activity.name === 'Rock Climbing') {
        suitableInstructors = instructorsList.filter(i => i.name === 'John Smith' || i.name === 'Mike Davis')
      } else if (activity.name === 'Kayaking Adventure' || activity.name === 'Snorkeling Expedition') {
        suitableInstructors = instructorsList.filter(i => i.name === 'Sarah Johnson' || i.name === 'David Chen' || i.name === 'Lisa Anderson')
      } else if (activity.name === 'Mountain Hiking') {
        suitableInstructors = instructorsList.filter(i => i.name === 'Mike Davis' || i.name === 'John Smith')
      } else if (activity.name === 'Mountain Biking') {
        suitableInstructors = instructorsList.filter(i => i.name === 'Robert Taylor' || i.name === 'Mike Davis')
      } else if (activity.name === 'Sunset Yoga') {
        suitableInstructors = instructorsList.filter(i => i.name === 'Emma Wilson')
      }
      
      if (suitableInstructors.length === 0) {
        suitableInstructors = instructorsList
      }
      
      // Create 2-3 slots per day per activity
      const slotsToCreate = activity.name === 'Sunset Yoga' ? 1 : Math.floor(Math.random() * 2) + 2
      
      for (let j = 0; j < slotsToCreate; j++) {
        const instructor = suitableInstructors[Math.floor(Math.random() * suitableInstructors.length)]
        const timeSlot = activity.name === 'Sunset Yoga' 
          ? timeSlots[4] 
          : timeSlots[Math.floor(Math.random() * 4)]
        
        await prisma.activitySlot.create({
          data: {
            activityId: activity.id,
            instructorId: instructor.id,
            date: date,
            startTime: timeSlot.start,
            endTime: timeSlot.end,
            capacity: timeSlot.capacity
          }
        })
      }
    }
  }
  console.log('Created/Updated activity slots')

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

