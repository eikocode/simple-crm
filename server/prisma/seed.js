import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create a demo user
  const passwordHash = await bcrypt.hash('demo1234', 10);

  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      passwordHash,
      name: 'Demo User'
    }
  });

  console.log('Created demo user:', user.email);

  // Create some companies
  const companies = await Promise.all([
    prisma.company.create({
      data: {
        name: 'Acme Corporation',
        industry: 'Technology',
        website: 'https://acme.example.com',
        phone: '555-0100',
        address: '123 Main St, San Francisco, CA',
        notes: 'Our largest enterprise client',
        createdById: user.id
      }
    }),
    prisma.company.create({
      data: {
        name: 'TechStart Inc',
        industry: 'Software',
        website: 'https://techstart.example.com',
        phone: '555-0200',
        address: '456 Innovation Ave, Austin, TX',
        createdById: user.id
      }
    }),
    prisma.company.create({
      data: {
        name: 'Global Services Ltd',
        industry: 'Consulting',
        website: 'https://globalservices.example.com',
        phone: '555-0300',
        address: '789 Business Blvd, New York, NY',
        createdById: user.id
      }
    })
  ]);

  console.log('Created', companies.length, 'companies');

  // Create some contacts
  const contacts = await Promise.all([
    prisma.contact.create({
      data: {
        firstName: 'John',
        lastName: 'Smith',
        email: 'john.smith@acme.example.com',
        phone: '555-1001',
        jobTitle: 'CEO',
        notes: 'Primary decision maker',
        companyId: companies[0].id,
        createdById: user.id
      }
    }),
    prisma.contact.create({
      data: {
        firstName: 'Sarah',
        lastName: 'Johnson',
        email: 'sarah.j@acme.example.com',
        phone: '555-1002',
        jobTitle: 'CTO',
        companyId: companies[0].id,
        createdById: user.id
      }
    }),
    prisma.contact.create({
      data: {
        firstName: 'Mike',
        lastName: 'Williams',
        email: 'mike@techstart.example.com',
        phone: '555-2001',
        jobTitle: 'Founder',
        companyId: companies[1].id,
        createdById: user.id
      }
    }),
    prisma.contact.create({
      data: {
        firstName: 'Emily',
        lastName: 'Brown',
        email: 'emily.brown@globalservices.example.com',
        phone: '555-3001',
        jobTitle: 'Account Manager',
        companyId: companies[2].id,
        createdById: user.id
      }
    }),
    prisma.contact.create({
      data: {
        firstName: 'David',
        lastName: 'Lee',
        email: 'david.lee@example.com',
        phone: '555-4001',
        jobTitle: 'Freelance Consultant',
        notes: 'Independent contact, no company affiliation',
        createdById: user.id
      }
    })
  ]);

  console.log('Created', contacts.length, 'contacts');

  // Create some interactions
  const now = new Date();
  const interactions = await Promise.all([
    prisma.interaction.create({
      data: {
        type: 'MEETING',
        description: 'Initial discovery meeting to discuss their requirements and pain points.',
        date: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        contactId: contacts[0].id,
        companyId: companies[0].id,
        createdById: user.id
      }
    }),
    prisma.interaction.create({
      data: {
        type: 'EMAIL',
        description: 'Sent proposal document and pricing information.',
        date: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        contactId: contacts[0].id,
        companyId: companies[0].id,
        createdById: user.id
      }
    }),
    prisma.interaction.create({
      data: {
        type: 'CALL',
        description: 'Follow-up call to answer questions about the proposal.',
        date: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        contactId: contacts[1].id,
        companyId: companies[0].id,
        createdById: user.id
      }
    }),
    prisma.interaction.create({
      data: {
        type: 'NOTE',
        description: 'Interested in expanding their tech stack. Schedule demo for next week.',
        date: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        contactId: contacts[2].id,
        companyId: companies[1].id,
        createdById: user.id
      }
    }),
    prisma.interaction.create({
      data: {
        type: 'MEETING',
        description: 'Quarterly business review with the account team.',
        date: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        contactId: contacts[3].id,
        companyId: companies[2].id,
        createdById: user.id
      }
    })
  ]);

  console.log('Created', interactions.length, 'interactions');

  console.log('\nSeeding complete!');
  console.log('\nDemo login credentials:');
  console.log('  Email: demo@example.com');
  console.log('  Password: demo1234');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
