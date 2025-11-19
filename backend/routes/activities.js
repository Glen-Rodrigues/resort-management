const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get all activities with filters
router.get('/', async (req, res) => {
  try {
    const { difficulty, duration, instructorId, date } = req.query;

    const where = {};

    if (difficulty) {
      where.difficulty = difficulty;
    }

    if (duration) {
      where.duration = { lte: parseInt(duration) };
    }

    const activities = await prisma.activity.findMany({
      where,
      include: {
        slots: {
          include: {
            instructor: {
              select: {
                id: true,
                name: true,
                photo: true
              }
            }
          },
          ...(date && {
            where: {
              date: new Date(date)
            }
          }),
          ...(instructorId && {
            where: {
              instructorId: instructorId
            }
          })
        }
      },
      orderBy: { name: 'asc' }
    });

    res.json({ activities });
  } catch (error) {
    console.error('Get activities error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single activity with details
router.get('/:id', async (req, res) => {
  try {
    const activity = await prisma.activity.findUnique({
      where: { id: req.params.id },
      include: {
        slots: {
          include: {
            instructor: {
              select: {
                id: true,
                name: true,
                photo: true,
                experience: true,
                languages: true,
                certifications: true,
                bio: true
              }
            }
          },
          where: {
            date: { gte: new Date() }
          },
          orderBy: [
            { date: 'asc' },
            { startTime: 'asc' }
          ]
        }
      }
    });

    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }

    res.json({ activity });
  } catch (error) {
    console.error('Get activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get activity slots
router.get('/:id/slots', async (req, res) => {
  try {
    const { date, instructorId } = req.query;
    const activityId = req.params.id;

    const where = {
      activityId,
      date: { gte: new Date() }
    };

    if (date) {
      where.date = new Date(date);
    }

    if (instructorId) {
      where.instructorId = instructorId;
    }

    const slots = await prisma.activitySlot.findMany({
      where,
      include: {
        instructor: {
          select: {
            id: true,
            name: true,
            photo: true,
            experience: true
          }
        }
      },
      orderBy: [
        { date: 'asc' },
        { startTime: 'asc' }
      ]
    });

    // Calculate availability
    const slotsWithAvailability = slots.map(slot => ({
      ...slot,
      available: slot.capacity - slot.bookedCount,
      isFull: slot.bookedCount >= slot.capacity
    }));

    res.json({ slots: slotsWithAvailability });
  } catch (error) {
    console.error('Get slots error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Create activity
router.post('/', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const {
      name,
      description,
      difficulty,
      duration,
      basePrice,
      safetyInfo,
      requiredGear,
      images
    } = req.body;

    const activity = await prisma.activity.create({
      data: {
        name,
        description,
        difficulty,
        duration: parseInt(duration),
        basePrice: parseFloat(basePrice),
        safetyInfo,
        requiredGear: requiredGear || [],
        images: images || []
      }
    });

    res.status(201).json({ message: 'Activity created successfully', activity });
  } catch (error) {
    console.error('Create activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Update activity
router.put('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const {
      name,
      description,
      difficulty,
      duration,
      basePrice,
      safetyInfo,
      requiredGear,
      images
    } = req.body;

    const activity = await prisma.activity.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name }),
        ...(description && { description }),
        ...(difficulty && { difficulty }),
        ...(duration && { duration: parseInt(duration) }),
        ...(basePrice && { basePrice: parseFloat(basePrice) }),
        ...(safetyInfo && { safetyInfo }),
        ...(requiredGear && { requiredGear }),
        ...(images && { images })
      }
    });

    res.json({ message: 'Activity updated successfully', activity });
  } catch (error) {
    console.error('Update activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Delete activity
router.delete('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    await prisma.activity.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Activity deleted successfully' });
  } catch (error) {
    console.error('Delete activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

