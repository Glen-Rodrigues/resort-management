const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get all instructors
router.get('/', async (req, res) => {
  try {
    const instructors = await prisma.instructor.findMany({
      include: {
        slots: {
          where: {
            date: { gte: new Date() }
          },
          select: {
            id: true,
            date: true,
            startTime: true,
            endTime: true,
            capacity: true,
            bookedCount: true,
            activity: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      },
      orderBy: { name: 'asc' }
    });

    res.json({ instructors });
  } catch (error) {
    console.error('Get instructors error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single instructor
router.get('/:id', async (req, res) => {
  try {
    const instructor = await prisma.instructor.findUnique({
      where: { id: req.params.id },
      include: {
        slots: {
          where: {
            date: { gte: new Date() }
          },
          include: {
            activity: {
              select: {
                id: true,
                name: true,
                difficulty: true,
                duration: true
              }
            }
          },
          orderBy: [
            { date: 'asc' },
            { startTime: 'asc' }
          ]
        }
      }
    });

    if (!instructor) {
      return res.status(404).json({ message: 'Instructor not found' });
    }

    res.json({ instructor });
  } catch (error) {
    console.error('Get instructor error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get instructor's own dashboard data (by user name/email)
router.get('/me/dashboard', authenticate, requireRole('INSTRUCTOR'), async (req, res) => {
  try {
    // Find instructor by matching user name
    const instructor = await prisma.instructor.findFirst({
      where: {
        name: req.user.name
      },
      include: {
        slots: {
          where: {
            date: { gte: new Date() }
          },
          include: {
            activity: {
              select: {
                id: true,
                name: true,
                difficulty: true,
                duration: true
              }
            },
            bookings: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true
                  }
                }
              }
            }
          },
          orderBy: [
            { date: 'asc' },
            { startTime: 'asc' }
          ]
        }
      }
    });

    if (!instructor) {
      return res.status(404).json({ message: 'Instructor profile not found' });
    }

    res.json({ instructor });
  } catch (error) {
    console.error('Get instructor dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get instructor availability calendar
router.get('/:id/availability', async (req, res) => {
  try {
    const { month, year } = req.query;
    const instructorId = req.params.id;

    const startDate = new Date(year || new Date().getFullYear(), (month || new Date().getMonth()), 1);
    const endDate = new Date(year || new Date().getFullYear(), (month || new Date().getMonth()) + 1, 0);

    const slots = await prisma.activitySlot.findMany({
      where: {
        instructorId,
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      select: {
        date: true,
        startTime: true,
        endTime: true,
        capacity: true,
        bookedCount: true,
        activity: {
          select: {
            name: true
          }
        }
      },
      orderBy: [
        { date: 'asc' },
        { startTime: 'asc' }
      ]
    });

    res.json({ availability: slots });
  } catch (error) {
    console.error('Get availability error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Create instructor
router.post('/', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const { name, photo, experience, languages, certifications, bio } = req.body;

    const instructor = await prisma.instructor.create({
      data: {
        name,
        photo,
        experience: parseInt(experience),
        languages: languages || [],
        certifications: certifications || [],
        bio
      }
    });

    res.status(201).json({ message: 'Instructor created successfully', instructor });
  } catch (error) {
    console.error('Create instructor error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Update instructor
router.put('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const { name, photo, experience, languages, certifications, bio } = req.body;

    const instructor = await prisma.instructor.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name }),
        ...(photo !== undefined && { photo }),
        ...(experience && { experience: parseInt(experience) }),
        ...(languages && { languages }),
        ...(certifications && { certifications }),
        ...(bio && { bio })
      }
    });

    res.json({ message: 'Instructor updated successfully', instructor });
  } catch (error) {
    console.error('Update instructor error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Delete instructor
router.delete('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    await prisma.instructor.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Instructor deleted successfully' });
  } catch (error) {
    console.error('Delete instructor error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

