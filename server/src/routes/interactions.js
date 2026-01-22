import express from 'express';
import prisma from '../config/database.js';
import { requireAuth } from '../middleware/auth.js';
import { validateInteraction } from '../middleware/validate.js';

const router = express.Router();

// Apply auth middleware to all routes
router.use(requireAuth);

// List interactions with filtering
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, contactId, companyId } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      createdById: req.session.userId,
      ...(contactId && { contactId }),
      ...(companyId && { companyId })
    };

    const [interactions, total] = await Promise.all([
      prisma.interaction.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { date: 'desc' },
        include: {
          contact: {
            select: { id: true, firstName: true, lastName: true }
          },
          company: {
            select: { id: true, name: true }
          }
        }
      }),
      prisma.interaction.count({ where })
    ]);

    res.json({
      data: interactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('List interactions error:', error);
    res.status(500).json({ error: 'Failed to fetch interactions' });
  }
});

// Create interaction
router.post('/', validateInteraction, async (req, res) => {
  try {
    const { type, description, date, contactId, companyId } = req.body;

    // Must have at least one of contactId or companyId
    if (!contactId && !companyId) {
      return res.status(400).json({ error: 'Must specify a contact or company' });
    }

    // Verify contact ownership if provided
    if (contactId) {
      const contact = await prisma.contact.findFirst({
        where: {
          id: contactId,
          createdById: req.session.userId
        }
      });

      if (!contact) {
        return res.status(400).json({ error: 'Invalid contact' });
      }
    }

    // Verify company ownership if provided
    if (companyId) {
      const company = await prisma.company.findFirst({
        where: {
          id: companyId,
          createdById: req.session.userId
        }
      });

      if (!company) {
        return res.status(400).json({ error: 'Invalid company' });
      }
    }

    const interaction = await prisma.interaction.create({
      data: {
        type,
        description,
        date: new Date(date),
        contactId: contactId || null,
        companyId: companyId || null,
        createdById: req.session.userId
      },
      include: {
        contact: {
          select: { id: true, firstName: true, lastName: true }
        },
        company: {
          select: { id: true, name: true }
        }
      }
    });

    res.status(201).json(interaction);
  } catch (error) {
    console.error('Create interaction error:', error);
    res.status(500).json({ error: 'Failed to create interaction' });
  }
});

// Delete interaction
router.delete('/:id', async (req, res) => {
  try {
    // Verify ownership
    const existing = await prisma.interaction.findFirst({
      where: {
        id: req.params.id,
        createdById: req.session.userId
      }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Interaction not found' });
    }

    await prisma.interaction.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Interaction deleted successfully' });
  } catch (error) {
    console.error('Delete interaction error:', error);
    res.status(500).json({ error: 'Failed to delete interaction' });
  }
});

export default router;
