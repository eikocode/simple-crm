# Simple CRM

A lightweight, self-hosted CRM system for managing contacts and companies with relationship tracking.

## Tech Stack

- **Frontend**: React 18 with Vite, React Router, TailwindCSS
- **Backend**: Node.js with Express.js
- **Database**: SQLite with Prisma ORM
- **Authentication**: Express sessions with bcrypt password hashing

## Features

- User registration and authentication
- Contact management (create, read, update, delete)
- Company management (create, read, update, delete)
- Link contacts to companies
- Activity/interaction logging (calls, emails, meetings, notes)
- Search and filter contacts/companies
- Pagination for list views
- Dashboard with summary stats
- Responsive design

## Quick Start

### Prerequisites

- Node.js 18+ and npm

### Setup

1. Clone the repository and navigate to the project directory:

```bash
cd simple-crm
```

2. Run the setup script:

```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

Or set up manually:

```bash
# Install all dependencies
npm run install:all

# Set up the database
cd server
cp ../.env.example .env
npx prisma db push
node prisma/seed.js
cd ..
```

3. Start the development servers:

```bash
npm run dev
```

4. Open http://localhost:5173 in your browser

### Demo Credentials

After running the seed script, you can log in with:

- **Email**: demo@example.com
- **Password**: demo1234

## Project Structure

```
simple-crm/
├── package.json          # Root package with scripts
├── server/               # Express backend
│   ├── src/
│   │   ├── index.js      # Entry point
│   │   ├── config/       # Database config
│   │   ├── middleware/   # Auth & validation
│   │   ├── routes/       # API routes
│   │   └── services/     # Business logic
│   └── prisma/
│       ├── schema.prisma # Database schema
│       └── seed.js       # Sample data
├── client/               # React frontend
│   ├── src/
│   │   ├── api/          # API client
│   │   ├── components/   # Reusable components
│   │   ├── context/      # Auth context
│   │   └── pages/        # Page components
│   └── vite.config.js
└── scripts/
    └── setup.sh          # Setup script
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Log in
- `POST /api/auth/logout` - Log out
- `GET /api/auth/me` - Get current user

### Contacts
- `GET /api/contacts` - List contacts (supports `page`, `limit`, `search` params)
- `GET /api/contacts/:id` - Get contact details
- `POST /api/contacts` - Create contact
- `PUT /api/contacts/:id` - Update contact
- `DELETE /api/contacts/:id` - Delete contact

### Companies
- `GET /api/companies` - List companies (supports `page`, `limit`, `search` params)
- `GET /api/companies/:id` - Get company details with contacts
- `POST /api/companies` - Create company
- `PUT /api/companies/:id` - Update company
- `DELETE /api/companies/:id` - Delete company

### Interactions
- `GET /api/interactions` - List interactions (supports `contactId`, `companyId` filters)
- `POST /api/interactions` - Log interaction
- `DELETE /api/interactions/:id` - Delete interaction

## Environment Variables

Create a `.env` file in the `server/` directory:

```
DATABASE_URL="file:./dev.db"
SESSION_SECRET="your-secret-key-here"
PORT=3001
```

## Development

```bash
# Run both servers concurrently
npm run dev

# Run server only
npm run dev:server

# Run client only
npm run dev:client

# Reset database
cd server && rm -f prisma/dev.db && npx prisma db push && node prisma/seed.js
```

## License

MIT
