# Simple CRM

A lightweight CRM system for managing contacts and companies with relationship tracking. Built with React and Supabase.

## Tech Stack

- **Frontend**: React 18 with Vite, React Router, TailwindCSS
- **Backend**: Supabase (PostgreSQL + Auth + Auto-generated API)
- **Authentication**: Supabase Auth (JWT-based)
- **Data Security**: Row Level Security (RLS) policies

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
- Supabase account (free tier available at [supabase.com](https://supabase.com))

### 1. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** in the Supabase Dashboard
3. Run the schema migration:
   - Copy the contents of `supabase/migrations/001_initial_schema.sql`
   - Paste and execute in the SQL Editor
4. Go to **Settings > API** and copy your:
   - Project URL
   - `anon` public key

### 2. Environment Configuration

Create a `.env.local` file in the `client/` directory:

```bash
cd client
cp ../.env.example .env.local
```

Edit `.env.local` with your Supabase credentials:

```bash
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Install and Run

```bash
# Install dependencies
cd client
npm install

# Start development server
npm run dev
```

Open http://localhost:5173 in your browser.

## Documentation

Comprehensive documentation is available in the `/docs` directory:

- **[ARCHITECTURE.md](docs/ARCHITECTURE.md)** - Complete system architecture, technology stack, component structure, data flow, deployment, and design decisions
- **[TECHNICAL_SPEC.md](docs/TECHNICAL_SPEC.md)** - Detailed technical specifications including database schema, API contracts, validation rules, business logic, and performance optimization
- **[SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md)** - Step-by-step guide for setting up and configuring Supabase backend

## Project Structure

```
simple-crm/
├── client/                 # React frontend
│   ├── src/
│   │   ├── api/           # Supabase API functions
│   │   ├── components/    # Reusable components
│   │   ├── context/       # Auth context
│   │   ├── lib/           # Supabase client
│   │   └── pages/         # Page components
│   └── ...
├── supabase/
│   └── migrations/        # Database schema SQL
└── docs/
    ├── ARCHITECTURE.md    # System architecture
    ├── TECHNICAL_SPEC.md  # Technical specifications
    └── SUPABASE_SETUP.md  # Supabase setup guide
```

## Database Schema

The application uses four main tables:

- **profiles** - User profile data (extends Supabase auth.users)
- **companies** - Company information
- **contacts** - Contact information with optional company link
- **interactions** - Activity log (calls, emails, meetings, notes)

All data is isolated per user through Row Level Security (RLS) policies.

## Security

- **Authentication**: Handled by Supabase Auth
- **Authorization**: Row Level Security ensures users can only access their own data
- **API Keys**: Only the `anon` key is used in the frontend (safe for browser)

## Development

```bash
# Start development server
cd client && npm run dev

# Build for production
cd client && npm run build

# Preview production build
cd client && npm run preview
```

## Deployment

The frontend can be deployed to any static hosting service:

- **Vercel**: `vercel deploy`
- **Netlify**: `netlify deploy`
- **GitHub Pages**: Use the `dist/` folder after build

Set the environment variables in your hosting platform's dashboard.

## API Usage Examples

### Authentication

```javascript
import { supabase } from './lib/supabase';

// Register new user
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'securepassword',
  options: {
    data: {
      name: 'John Doe'
    }
  }
});

// Login
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'securepassword'
});

// Logout
await supabase.auth.signOut();

// Get current user
const { data: { user } } = await supabase.auth.getUser();
```

### CRUD Operations

```javascript
// Create contact
const { data, error } = await supabase
  .from('contacts')
  .insert({
    first_name: 'John',
    last_name: 'Doe',
    email: 'john@example.com',
    created_by_id: user.id
  })
  .select()
  .single();

// Read contacts with pagination
const { data, count } = await supabase
  .from('contacts')
  .select('*, company:companies(id, name)', { count: 'exact' })
  .order('created_at', { ascending: false })
  .range(0, 19); // First 20 items

// Update contact
const { data, error } = await supabase
  .from('contacts')
  .update({ phone: '+1-555-0123' })
  .eq('id', contactId)
  .select()
  .single();

// Delete contact
const { error } = await supabase
  .from('contacts')
  .delete()
  .eq('id', contactId);

// Search contacts
const { data } = await supabase
  .from('contacts')
  .select('*')
  .or(`first_name.ilike.%${searchTerm}%,last_name.ilike.%${searchTerm}%,email.ilike.%${searchTerm}%`);
```

## Database Migrations

### Initial Schema Setup

The initial migration creates all tables with Row Level Security enabled:

```bash
# Location: supabase/migrations/001_initial_schema.sql

# Tables created:
# - profiles (user profile data)
# - companies (company information)
# - contacts (contact information)
# - interactions (activity log)

# Each table includes:
# - RLS policies for data isolation
# - Indexes for performance
# - Foreign key constraints
# - Updated_at triggers
```

### Running Migrations

```bash
# Option 1: Run in Supabase Dashboard
1. Go to SQL Editor in your Supabase dashboard
2. Copy contents of supabase/migrations/001_initial_schema.sql
3. Paste and execute

# Option 2: Use Supabase CLI (local development)
npx supabase migration up

# Option 3: Use psql (direct database access)
psql -h db.your-project.supabase.co -U postgres -d postgres -f supabase/migrations/001_initial_schema.sql
```

### Creating New Migrations

```bash
# Create new migration file
npx supabase migration new add_new_feature

# Edit the generated file in supabase/migrations/
# Test locally
npx supabase migration up

# Apply to cloud project
npx supabase db push
```

## Development Workflow

### Setup Development Environment

```bash
# 1. Clone repository
git clone <repository-url>
cd simple-crm

# 2. Install dependencies
cd client
npm install

# 3. Configure environment
cp ../.env.example .env.local
# Edit .env.local with your Supabase credentials

# 4. Start development server
npm run dev
```

### Daily Development

```bash
# Start dev server with hot reload
npm run dev

# Run linter
npm run lint

# Format code
npm run format

# Build production bundle
npm run build

# Preview production build
npm run preview
```

### Working with Supabase

```bash
# View your project dashboard
# https://app.supabase.com/project/your-project-id

# Check database tables
# Dashboard → Table Editor

# Query data directly
# Dashboard → SQL Editor

# View API logs
# Dashboard → API → Logs

# Monitor performance
# Dashboard → Reports
```

## Testing

### Manual Testing

```bash
# 1. Start development server
npm run dev

# 2. Test user flows:
# - Register new account
# - Login
# - Create/edit/delete contacts
# - Create/edit/delete companies
# - Link contacts to companies
# - Add interactions
# - Search and filter
# - Pagination

# 3. Test error cases:
# - Invalid email format
# - Duplicate email
# - Missing required fields
# - Network errors
```

### Automated Testing (Future)

```bash
# Unit tests
npm test

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# Test coverage
npm run test:coverage
```

## Troubleshooting

### Common Issues

#### "Invalid API key" Error

```bash
# Verify your .env.local file exists in client/ directory
cd client
cat .env.local

# Ensure you're using the anon key, not service role key
# Get correct key from: Supabase Dashboard → Settings → API

# Restart dev server after changing .env.local
npm run dev
```

#### "Row Level Security" / Permission Denied

```bash
# Verify RLS policies are set up correctly
# Check: Supabase Dashboard → Authentication → Policies

# Common cause: Missing created_by_id when inserting
const { data } = await supabase
  .from('contacts')
  .insert({
    ...contactData,
    created_by_id: user.id  // ← Must match auth.uid()
  });
```

#### "Relation does not exist" Error

```bash
# Run the database migration
# Go to: Supabase Dashboard → SQL Editor
# Execute: supabase/migrations/001_initial_schema.sql
```

#### CORS Errors

```bash
# CORS is handled by Supabase automatically
# If you see CORS errors:
# 1. Check VITE_SUPABASE_URL is correct
# 2. Verify you're using HTTPS (not HTTP)
# 3. Check browser console for exact error
```

#### Session Not Persisting

```javascript
// Ensure auth persistence is enabled in lib/supabase.js
const supabase = createClient(url, key, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,    // ← Should be true
    detectSessionInUrl: true
  }
});
```

### Debug Mode

```javascript
// Enable verbose logging
const supabase = createClient(url, key, {
  global: {
    headers: {
      'x-my-custom-header': 'my-app-name'
    }
  },
  // Add debug flag
  realtime: {
    logger: console.log
  }
});

// Log all queries
const { data, error } = await supabase
  .from('contacts')
  .select('*')
  .then(response => {
    console.log('Query response:', response);
    return response;
  });
```

### Getting Help

- **Supabase Docs**: https://supabase.com/docs
- **Supabase Discord**: https://discord.supabase.com
- **GitHub Issues**: Check project issues for known problems
- **Supabase Support**: Available for Pro and Enterprise plans

## Performance Tips

- **Pagination**: Always use `.range()` for large datasets
- **Select Specific Columns**: Use `select('id, name')` instead of `select('*')`
- **Indexes**: Ensure foreign keys and search fields are indexed
- **RLS**: Policies are cached and don't impact performance
- **Connection Pooling**: Handled automatically by Supabase

## Security Checklist

- [ ] Environment variables not committed to git
- [ ] Using anon key in frontend (never service role key)
- [ ] RLS enabled on all tables
- [ ] RLS policies tested for each table
- [ ] Email validation on signup
- [ ] HTTPS enforced (handled by Supabase)
- [ ] Password requirements met (min 6 characters by default)
- [ ] Regular security updates (`npm audit`)

## Production Deployment Checklist

- [ ] Create separate production Supabase project
- [ ] Run migrations on production database
- [ ] Configure production environment variables
- [ ] Build frontend (`npm run build`)
- [ ] Deploy to hosting platform (Vercel/Netlify)
- [ ] Set environment variables in hosting platform
- [ ] Test authentication flow
- [ ] Test CRUD operations
- [ ] Monitor Supabase dashboard for errors
- [ ] Set up database backups (automatic on Pro plan)

## Monitoring in Production

### Key Metrics to Watch

1. **Database Usage**
   - Storage size (500MB limit on free plan)
   - Active connections
   - Query performance

2. **API Usage**
   - Request count
   - Error rate
   - Response times

3. **User Activity**
   - Daily active users
   - Sign-ups per day
   - Failed login attempts

4. **Bandwidth**
   - Data transfer (5GB/month on free plan)

Access these metrics in: Supabase Dashboard → Reports

## Upgrading Supabase Plan

When you outgrow the free tier:

```
Free Tier Limits:
- 500 MB database
- 5 GB bandwidth
- 1 GB file storage
- 50 MB file uploads
- 7 day log retention

Pro Plan ($25/month):
- 8 GB database
- 250 GB bandwidth
- 100 GB file storage
- 50 GB file uploads
- 90 day log retention
- Daily backups
- Email support
```

## License

MIT
