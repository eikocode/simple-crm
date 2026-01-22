import express from 'express';
import prisma from '../config/database.js';
import { requireAuth } from '../middleware/auth.js';
import { validateCompany } from '../middleware/validate.js';

const router = express.Router();

// Apply auth middleware to all routes
router.use(requireAuth);

// List all companies with pagination and search
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      createdById: req.session.userId,
      ...(search && {
        OR: [
          { name: { contains: search } },
          { industry: { contains: search } }
        ]
      })
    };

    const [companies, total] = await Promise.all([
      prisma.company.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: { contacts: true }
          }
        }
      }),
      prisma.company.count({ where })
    ]);

    res.json({
      data: companies,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('List companies error:', error);
    res.status(500).json({ error: 'Failed to fetch companies' });
  }
});

// Get company by ID
router.get('/:id', async (req, res) => {
  try {
    const company = await prisma.company.findFirst({
      where: {
        id: req.params.id,
        createdById: req.session.userId
      },
      include: {
        contacts: {
          orderBy: { createdAt: 'desc' }
        },
        interactions: {
          orderBy: { date: 'desc' },
          take: 10,
          include: {
            contact: {
              select: { firstName: true, lastName: true }
            }
          }
        }
      }
    });

    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    res.json(company);
  } catch (error) {
    console.error('Get company error:', error);
    res.status(500).json({ error: 'Failed to fetch company' });
  }
});

// Create company
router.post('/', validateCompany, async (req, res) => {
  try {
    const { name, industry, website, address, phone, notes } = req.body;

    const company = await prisma.company.create({
      data: {
        name,
        industry,
        website,
        address,
        phone,
        notes,
        createdById: req.session.userId
      }
    });

    res.status(201).json(company);
  } catch (error) {
    console.error('Create company error:', error);
    res.status(500).json({ error: 'Failed to create company' });
  }
});

// Update company
router.put('/:id', validateCompany, async (req, res) => {
  try {
    const { name, industry, website, address, phone, notes } = req.body;

    // Verify ownership
    const existing = await prisma.company.findFirst({
      where: {
        id: req.params.id,
        createdById: req.session.userId
      }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Company not found' });
    }

    const company = await prisma.company.update({
      where: { id: req.params.id },
      data: {
        name,
        industry,
        website,
        address,
        phone,
        notes
      }
    });

    res.json(company);
  } catch (error) {
    console.error('Update company error:', error);
    res.status(500).json({ error: 'Failed to update company' });
  }
});

// Delete company
router.delete('/:id', async (req, res) => {
  try {
    // Verify ownership
    const existing = await prisma.company.findFirst({
      where: {
        id: req.params.id,
        createdById: req.session.userId
      }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Company not found' });
    }

    await prisma.company.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Company deleted successfully' });
  } catch (error) {
    console.error('Delete company error:', error);
    res.status(500).json({ error: 'Failed to delete company' });
  }
});

export default router;
