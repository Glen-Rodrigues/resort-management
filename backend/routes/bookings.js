const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');
const { calculatePrice, isWeekend } = require('../utils/helpers');
const PDFDocument = require('pdfkit');

const router = express.Router();
const prisma = new PrismaClient();

// Book a room
router.post('/room', authenticate, async (req, res) => {
  try {
    const { roomId, checkIn, checkOut, addOns } = req.body;

    // Validate dates
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    
    if (checkOutDate <= checkInDate) {
      return res.status(400).json({ message: 'Check-out date must be after check-in date' });
    }

    // Check availability
    const existingBooking = await prisma.roomBooking.findFirst({
      where: {
        roomId,
        OR: [
          {
            checkIn: { lte: checkOutDate },
            checkOut: { gte: checkInDate },
            status: { not: 'cancelled' }
          }
        ]
      }
    });

    if (existingBooking) {
      return res.status(400).json({ message: 'Room not available for selected dates' });
    }

    // Get room
    const room = await prisma.room.findUnique({
      where: { id: roomId }
    });

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Calculate price
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    let totalPrice = 0;

    for (let i = 0; i < nights; i++) {
      const currentDate = new Date(checkInDate);
      currentDate.setDate(currentDate.getDate() + i);
      const price = await calculatePrice(room.basePrice, currentDate, isWeekend(currentDate));
      totalPrice += price;
    }

    // Add add-ons
    if (addOns && Array.isArray(addOns)) {
      const addOnItems = await prisma.addOn.findMany({
        where: {
          id: { in: addOns.map(a => a.id) },
          type: { in: ['room', 'both'] },
          isActive: true
        }
      });

      addOnItems.forEach(addOn => {
        totalPrice += addOn.price;
      });
    }

    // Create booking
    const booking = await prisma.roomBooking.create({
      data: {
        userId: req.user.id,
        roomId,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        totalPrice: Math.round(totalPrice * 100) / 100,
        addOns: addOns || []
      },
      include: {
        room: true,
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    res.status(201).json({ message: 'Room booked successfully', booking });
  } catch (error) {
    console.error('Book room error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Book an activity
router.post('/activity', authenticate, async (req, res) => {
  try {
    const { slotId, participants, addOns } = req.body;

    // Get slot
    const slot = await prisma.activitySlot.findUnique({
      where: { id: slotId },
      include: {
        activity: true,
        instructor: true
      }
    });

    if (!slot) {
      return res.status(404).json({ message: 'Slot not found' });
    }

    // Check availability
    if (slot.bookedCount + participants > slot.capacity) {
      return res.status(400).json({ message: 'Not enough spots available' });
    }

    // Calculate price
    let totalPrice = await calculatePrice(
      slot.activity.basePrice,
      slot.date,
      isWeekend(slot.date)
    );
    totalPrice = totalPrice * participants;

    // Add add-ons
    if (addOns && Array.isArray(addOns)) {
      const addOnItems = await prisma.addOn.findMany({
        where: {
          id: { in: addOns.map(a => a.id) },
          type: { in: ['activity', 'both'] },
          isActive: true
        }
      });

      addOnItems.forEach(addOn => {
        totalPrice += addOn.price;
      });
    }

    // Create booking
    const booking = await prisma.activityBooking.create({
      data: {
        userId: req.user.id,
        slotId,
        instructorId: slot.instructorId,
        participants,
        totalPrice: Math.round(totalPrice * 100) / 100,
        addOns: addOns || []
      }
    });

    // Update slot booked count
    await prisma.activitySlot.update({
      where: { id: slotId },
      data: {
        bookedCount: slot.bookedCount + participants
      }
    });

    const bookingWithDetails = await prisma.activityBooking.findUnique({
      where: { id: booking.id },
      include: {
        slot: {
          include: {
            activity: true,
            instructor: true
          }
        },
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    res.status(201).json({ message: 'Activity booked successfully', booking: bookingWithDetails });
  } catch (error) {
    console.error('Book activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user bookings
router.get('/my-bookings', authenticate, async (req, res) => {
  try {
    const roomBookings = await prisma.roomBooking.findMany({
      where: { userId: req.user.id },
      include: {
        room: {
          select: {
            id: true,
            name: true,
            type: true,
            images: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const activityBookings = await prisma.activityBooking.findMany({
      where: { userId: req.user.id },
      include: {
        slot: {
          include: {
            activity: {
              select: {
                id: true,
                name: true,
                images: true
              }
            },
            instructor: {
              select: {
                id: true,
                name: true,
                photo: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      roomBookings,
      activityBookings
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get invoice PDF
router.get('/invoice/:bookingId', authenticate, async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { type } = req.query; // type: 'room' or 'activity'

    let booking;
    if (type === 'room') {
      booking = await prisma.roomBooking.findUnique({
        where: { id: bookingId },
        include: {
          room: true,
          user: true
        }
      });
    } else {
      booking = await prisma.activityBooking.findUnique({
        where: { id: bookingId },
        include: {
          slot: {
            include: {
              activity: true,
              instructor: true
            }
          },
          user: true
        }
      });
    }

    if (!booking || booking.userId !== req.user.id) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Generate PDF
    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${bookingId}.pdf`);
    
    doc.pipe(res);

    // PDF content
    doc.fontSize(20).text('Resort Management Invoice', { align: 'center' });
    doc.moveDown();
    
    doc.fontSize(12);
    doc.text(`Invoice ID: ${bookingId}`);
    doc.text(`Date: ${new Date(booking.createdAt).toLocaleDateString()}`);
    doc.moveDown();

    doc.text(`Customer: ${booking.user.name}`);
    doc.text(`Email: ${booking.user.email}`);
    doc.moveDown();

    if (type === 'room') {
      doc.fontSize(16).text('Room Booking Details', { underline: true });
      doc.moveDown();
      doc.fontSize(12);
      doc.text(`Room: ${booking.room.name}`);
      doc.text(`Type: ${booking.room.type}`);
      doc.text(`Check-in: ${new Date(booking.checkIn).toLocaleDateString()}`);
      doc.text(`Check-out: ${new Date(booking.checkOut).toLocaleDateString()}`);
    } else {
      doc.fontSize(16).text('Activity Booking Details', { underline: true });
      doc.moveDown();
      doc.fontSize(12);
      doc.text(`Activity: ${booking.slot.activity.name}`);
      doc.text(`Instructor: ${booking.slot.instructor.name}`);
      doc.text(`Date: ${new Date(booking.slot.date).toLocaleDateString()}`);
      doc.text(`Time: ${booking.slot.startTime} - ${booking.slot.endTime}`);
      doc.text(`Participants: ${booking.participants}`);
    }

    doc.moveDown();
    if (booking.addOns && Array.isArray(booking.addOns) && booking.addOns.length > 0) {
      doc.fontSize(14).text('Add-ons:', { underline: true });
      booking.addOns.forEach(addOn => {
        doc.text(`- ${addOn.name}: $${addOn.price}`);
      });
      doc.moveDown();
    }

    doc.fontSize(18).text(`Total: $${booking.totalPrice.toFixed(2)}`, { align: 'right' });
    doc.moveDown(2);
    doc.fontSize(10).text('Thank you for your booking!', { align: 'center' });

    doc.end();
  } catch (error) {
    console.error('Generate invoice error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

