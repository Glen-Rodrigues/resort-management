const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middleware/auth');
const { calculatePrice, isWeekend } = require('../utils/helpers');

const router = express.Router();
const prisma = new PrismaClient();

// Get all rooms with filters
router.get('/', async (req, res) => {
  try {
    const { 
      minPrice, 
      maxPrice, 
      capacity, 
      hasAC, 
      type,
      checkIn,
      checkOut
    } = req.query;

    const where = {};

    if (minPrice || maxPrice) {
      where.basePrice = {};
      if (minPrice) where.basePrice.gte = parseFloat(minPrice);
      if (maxPrice) where.basePrice.lte = parseFloat(maxPrice);
    }

    if (capacity) {
      where.capacity = { gte: parseInt(capacity) };
    }

    if (hasAC !== undefined) {
      where.hasAC = hasAC === 'true';
    }

    if (type) {
      where.type = type;
    }

    const rooms = await prisma.room.findMany({
      where,
      orderBy: { basePrice: 'asc' }
    });

    // If check-in/check-out dates provided, filter by availability
    let availableRooms = rooms;
    if (checkIn && checkOut) {
      const checkInDate = new Date(checkIn);
      const checkOutDate = new Date(checkOut);

      const bookedRooms = await prisma.roomBooking.findMany({
        where: {
          OR: [
            {
              checkIn: { lte: checkOutDate },
              checkOut: { gte: checkInDate },
              status: { not: 'cancelled' }
            }
          ]
        },
        select: { roomId: true }
      });

      const bookedRoomIds = new Set(bookedRooms.map(b => b.roomId));
      availableRooms = rooms.filter(room => !bookedRoomIds.has(room.id));
    }

    res.json({ rooms: availableRooms });
  } catch (error) {
    console.error('Get rooms error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single room
router.get('/:id', async (req, res) => {
  try {
    const room = await prisma.room.findUnique({
      where: { id: req.params.id }
    });

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    res.json({ room });
  } catch (error) {
    console.error('Get room error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get room availability calendar
router.get('/:id/calendar', async (req, res) => {
  try {
    const { month, year } = req.query;
    const roomId = req.params.id;

    const startDate = new Date(year || new Date().getFullYear(), (month || new Date().getMonth()), 1);
    const endDate = new Date(year || new Date().getFullYear(), (month || new Date().getMonth()) + 1, 0);

    const bookings = await prisma.roomBooking.findMany({
      where: {
        roomId,
        OR: [
          {
            checkIn: { lte: endDate },
            checkOut: { gte: startDate },
            status: { not: 'cancelled' }
          }
        ]
      },
      select: {
        checkIn: true,
        checkOut: true
      }
    });

    // Generate calendar data
    const calendar = [];
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const isBooked = bookings.some(booking => {
        const checkIn = new Date(booking.checkIn);
        const checkOut = new Date(booking.checkOut);
        return currentDate >= checkIn && currentDate < checkOut;
      });

      calendar.push({
        date: dateStr,
        available: !isBooked
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    res.json({ calendar });
  } catch (error) {
    console.error('Get calendar error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Create room
router.post('/', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const { name, description, capacity, type, basePrice, images, amenities, hasAC } = req.body;

    const room = await prisma.room.create({
      data: {
        name,
        description,
        capacity: parseInt(capacity),
        type,
        basePrice: parseFloat(basePrice),
        images: images || [],
        amenities: amenities || [],
        hasAC: hasAC || false
      }
    });

    res.status(201).json({ message: 'Room created successfully', room });
  } catch (error) {
    console.error('Create room error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Update room
router.put('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const { name, description, capacity, type, basePrice, images, amenities, hasAC } = req.body;

    const room = await prisma.room.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name }),
        ...(description && { description }),
        ...(capacity && { capacity: parseInt(capacity) }),
        ...(type && { type }),
        ...(basePrice && { basePrice: parseFloat(basePrice) }),
        ...(images && { images }),
        ...(amenities && { amenities }),
        ...(hasAC !== undefined && { hasAC })
      }
    });

    res.json({ message: 'Room updated successfully', room });
  } catch (error) {
    console.error('Update room error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Delete room
router.delete('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    await prisma.room.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Room deleted successfully' });
  } catch (error) {
    console.error('Delete room error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

