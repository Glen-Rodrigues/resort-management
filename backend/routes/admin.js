const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// All admin routes require authentication and ADMIN role
router.use(authenticate);
router.use(requireRole('ADMIN'));

// Dashboard analytics
router.get('/dashboard', async (req, res) => {
  try {
    // Room occupancy
    const totalRooms = await prisma.room.count();
    const activeRoomBookings = await prisma.roomBooking.count({
      where: {
        status: { not: 'cancelled' },
        checkIn: { lte: new Date() },
        checkOut: { gte: new Date() }
      }
    });
    const occupancyRate = totalRooms > 0 ? (activeRoomBookings / totalRooms) * 100 : 0;

    // Total bookings
    const totalRoomBookings = await prisma.roomBooking.count({
      where: { status: { not: 'cancelled' } }
    });
    const totalActivityBookings = await prisma.activityBooking.count({
      where: { status: { not: 'cancelled' } }
    });

    // Revenue
    const roomRevenue = await prisma.roomBooking.aggregate({
      where: { status: { not: 'cancelled' } },
      _sum: { totalPrice: true }
    });

    const activityRevenue = await prisma.activityBooking.aggregate({
      where: { status: { not: 'cancelled' } },
      _sum: { totalPrice: true }
    });

    const totalRevenue = (roomRevenue._sum.totalPrice || 0) + (activityRevenue._sum.totalPrice || 0);

    // Popular activities
    const popularActivities = await prisma.activityBooking.groupBy({
      by: ['slotId'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 5
    });

    const activityIds = await Promise.all(
      popularActivities.map(async (pa) => {
        const slot = await prisma.activitySlot.findUnique({
          where: { id: pa.slotId },
          include: { activity: { select: { name: true } } }
        });
        return {
          name: slot?.activity.name || 'Unknown',
          bookings: pa._count.id
        };
      })
    );

    // Monthly revenue (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRoomRevenue = await prisma.roomBooking.groupBy({
      by: ['createdAt'],
      where: {
        createdAt: { gte: sixMonthsAgo },
        status: { not: 'cancelled' }
      },
      _sum: { totalPrice: true }
    });

    const monthlyActivityRevenue = await prisma.activityBooking.groupBy({
      by: ['createdAt'],
      where: {
        createdAt: { gte: sixMonthsAgo },
        status: { not: 'cancelled' }
      },
      _sum: { totalPrice: true }
    });

    res.json({
      occupancyRate: Math.round(occupancyRate * 100) / 100,
      totalBookings: {
        rooms: totalRoomBookings,
        activities: totalActivityBookings,
        total: totalRoomBookings + totalActivityBookings
      },
      revenue: {
        rooms: roomRevenue._sum.totalPrice || 0,
        activities: activityRevenue._sum.totalPrice || 0,
        total: totalRevenue
      },
      popularActivities: activityIds,
      monthlyRevenue: {
        rooms: monthlyRoomRevenue,
        activities: monthlyActivityRevenue
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all bookings with filters
router.get('/bookings', async (req, res) => {
  try {
    const { search, status, type, startDate, endDate } = req.query;
    
    const roomBookingWhere = {};
    const activityBookingWhere = {};

    if (search) {
      const searchLower = search.toLowerCase();
      // We'll filter in JavaScript for MySQL compatibility
    }

    if (status) {
      roomBookingWhere.status = status;
      activityBookingWhere.status = status;
    }

    if (startDate || endDate) {
      if (startDate) {
        roomBookingWhere.checkIn = { gte: new Date(startDate) };
      }
      if (endDate) {
        roomBookingWhere.checkOut = { lte: new Date(endDate) };
      }
      // Activity booking date filtering will be done in JavaScript
    }

    let roomBookings = await prisma.roomBooking.findMany({
      where: roomBookingWhere,
      include: {
        room: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    let activityBookings = await prisma.activityBooking.findMany({
      where: activityBookingWhere,
      include: {
        slot: {
          include: {
            activity: true,
            instructor: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Filter by search and date if provided
    if (search) {
      const searchLower = search.toLowerCase();
      roomBookings = roomBookings.filter(booking => 
        booking.room.name.toLowerCase().includes(searchLower) ||
        booking.user.name.toLowerCase().includes(searchLower) ||
        booking.user.email.toLowerCase().includes(searchLower)
      );
      activityBookings = activityBookings.filter(booking =>
        booking.slot.activity.name.toLowerCase().includes(searchLower) ||
        booking.user.name.toLowerCase().includes(searchLower) ||
        booking.user.email.toLowerCase().includes(searchLower)
      );
    }

    // Filter activity bookings by date if provided
    if (startDate || endDate) {
      activityBookings = activityBookings.filter(booking => {
        const slotDate = new Date(booking.slot.date);
        if (startDate && slotDate < new Date(startDate)) return false;
        if (endDate && slotDate > new Date(endDate)) return false;
        return true;
      });
    }

    res.json({
      roomBookings,
      activityBookings
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Get all rooms
router.get('/rooms', async (req, res) => {
  try {
    const rooms = await prisma.room.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json({ rooms });
  } catch (error) {
    console.error('Get rooms error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Get all activities
router.get('/activities', async (req, res) => {
  try {
    const activities = await prisma.activity.findMany({
      include: {
        slots: {
          include: {
            instructor: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ activities });
  } catch (error) {
    console.error('Get activities error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Manage activity slots
router.post('/slots', async (req, res) => {
  try {
    const { activityId, instructorId, date, startTime, endTime, capacity } = req.body;

    const slot = await prisma.activitySlot.create({
      data: {
        activityId,
        instructorId,
        date: new Date(date),
        startTime,
        endTime,
        capacity: parseInt(capacity)
      },
      include: {
        activity: true,
        instructor: true
      }
    });

    res.status(201).json({ message: 'Slot created successfully', slot });
  } catch (error) {
    console.error('Create slot error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/slots/:id', async (req, res) => {
  try {
    const { date, startTime, endTime, capacity } = req.body;

    const slot = await prisma.activitySlot.update({
      where: { id: req.params.id },
      data: {
        ...(date && { date: new Date(date) }),
        ...(startTime && { startTime }),
        ...(endTime && { endTime }),
        ...(capacity && { capacity: parseInt(capacity) })
      }
    });

    res.json({ message: 'Slot updated successfully', slot });
  } catch (error) {
    console.error('Update slot error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/slots/:id', async (req, res) => {
  try {
    await prisma.activitySlot.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Slot deleted successfully' });
  } catch (error) {
    console.error('Delete slot error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Manage seasonal pricing
router.get('/pricing', async (req, res) => {
  try {
    const pricing = await prisma.seasonalPricing.findMany({
      orderBy: { startDate: 'asc' }
    });

    res.json({ pricing });
  } catch (error) {
    console.error('Get pricing error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/pricing', async (req, res) => {
  try {
    const { seasonName, multiplier, startDate, endDate, isWeekend } = req.body;

    const pricing = await prisma.seasonalPricing.create({
      data: {
        seasonName,
        multiplier: parseFloat(multiplier),
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        isWeekend: isWeekend || false
      }
    });

    res.status(201).json({ message: 'Pricing rule created successfully', pricing });
  } catch (error) {
    console.error('Create pricing error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/pricing/:id', async (req, res) => {
  try {
    const { seasonName, multiplier, startDate, endDate, isWeekend } = req.body;

    const pricing = await prisma.seasonalPricing.update({
      where: { id: req.params.id },
      data: {
        ...(seasonName && { seasonName }),
        ...(multiplier && { multiplier: parseFloat(multiplier) }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(isWeekend !== undefined && { isWeekend })
      }
    });

    res.json({ message: 'Pricing rule updated successfully', pricing });
  } catch (error) {
    console.error('Update pricing error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/pricing/:id', async (req, res) => {
  try {
    await prisma.seasonalPricing.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Pricing rule deleted successfully' });
  } catch (error) {
    console.error('Delete pricing error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Manage add-ons
router.get('/addons', async (req, res) => {
  try {
    const addOns = await prisma.addOn.findMany({
      orderBy: { name: 'asc' }
    });

    res.json({ addOns });
  } catch (error) {
    console.error('Get addons error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/addons', async (req, res) => {
  try {
    const { name, description, price, type } = req.body;

    const addOn = await prisma.addOn.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        type
      }
    });

    res.status(201).json({ message: 'Add-on created successfully', addOn });
  } catch (error) {
    console.error('Create addon error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/addons/:id', async (req, res) => {
  try {
    const { name, description, price, type, isActive } = req.body;

    const addOn = await prisma.addOn.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name }),
        ...(description && { description }),
        ...(price && { price: parseFloat(price) }),
        ...(type && { type }),
        ...(isActive !== undefined && { isActive })
      }
    });

    res.json({ message: 'Add-on updated successfully', addOn });
  } catch (error) {
    console.error('Update addon error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/addons/:id', async (req, res) => {
  try {
    await prisma.addOn.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Add-on deleted successfully' });
  } catch (error) {
    console.error('Delete addon error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

