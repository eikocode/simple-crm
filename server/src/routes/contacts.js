import express from 'express';
import prisma from '../config/database.js';
import { requireAuth } from '../middleware/auth.js';
import { validateContact } from '../middleware/validate.js';

const router = express.Router();

// Apply auth middleware to all routes
router.use(requireAuth);

// List all contacts with pagination and search
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', companyId } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      createdById: req.session.userId,
      ...(companyId && { companyId }),
      ...(search && {
        OR: [
          { firstName: { contains: search } },
          { lastName: { contains: search } },
          { email: { contains: search } },
          { jobTitle: { contains: search } }
        ]
      })
    };

    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          company: {
            select: { id: true, name: true }
          }
        }
      }),
      prisma.contact.count({ where })
    ]);

    res.json({
      data: contacts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('List contacts error:', error);
    res.status(500).json({ error: 'Failed to fetch contacts' });
  }
});

// Get contact by ID
router.get('/:id', async (req, res) => {
  try {
    const contact = await prisma.contact.findFirst({
      where: {
        id: req.params.id,
        createdById: req.session.userId
      },
      include: {
        company: {
          select: { id: true, name: true }
        },
        interactions: {
          orderBy: { date: 'desc' },
          take: 10
        }
      }
    });

    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    res.json(contact);
  } catch (error) {
    console.error('Get contact error:', error);
    res.status(500).json({ error: 'Failed to fetch contact' });
  }
});

// Create contact
router.post('/', validateContact, async (req, res) => {
  try {
    const { firstName, lastName, email, phone, jobTitle, notes, companyId } = req.body;

    // Verify company ownership if companyId provided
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

    const contact = await prisma.contact.create({
      data: {
        firstName,
        lastName,
        email,
        phone,
        jobTitle,
        notes,
        companyId: companyId || null,
        createdById: req.session.userId
      },
      include: {
        company: {
          select: { id: true, name: true }
        }
      }
    });

    res.status(201).json(contact);
  } catch (error) {
    console.error('Create contact error:', error);
    res.status(500).json({ error: 'Failed to create contact' });
  }
});

// Update contact
router.put('/:id', validateContact, async (req, res) => {
  try {
    const { firstName, lastName, email, phone, jobTitle, notes, companyId } = req.body;

    // Verify ownership
    const existing = await prisma.contact.findFirst({
      where: {
        id: req.params.id,
        createdById: req.session.userId
      }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    // Verify company ownership if companyId provided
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

    const contact = await prisma.contact.update({
      where: { id: req.params.id },
      data: {
        firstName,
        lastName,
        email,
        phone,
        jobTitle,
        notes,
        companyId: companyId || null
      },
      include: {
        company: {
          select: { id: true, name: true }
        }
      }
    });

    res.json(contact);
  } catch (error) {
    console.error('Update contact error:', error);
    res.status(500).json({ error: 'Failed to update contact' });
  }
});

// Delete contact
router.delete('/:id', async (req, res) => {
  try {
    // Verify ownership
    const existing = await prisma.contact.findFirst({
      where: {
        id: req.params.id,
        createdById: req.session.userId
      }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    await prisma.contact.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Contact deleted successfully' });
  } catch (error) {
    console.error('Delete contact error:', error);
    res.status(500).json({ error: 'Failed to delete contact' });
  }
});

export default router;
