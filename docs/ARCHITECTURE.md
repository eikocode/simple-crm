# Simple CRM - System Architecture Document

## Table of Contents

1. [Overview](#overview)
2. [System Architecture](#system-architecture)
3. [Technology Stack](#technology-stack)
4. [Component Architecture](#component-architecture)
5. [Data Architecture](#data-architecture)
6. [API Architecture](#api-architecture)
7. [Authentication & Security](#authentication--security)
8. [Frontend Architecture](#frontend-architecture)
9. [Data Flow](#data-flow)
10. [Deployment Architecture](#deployment-architecture)
11. [Design Decisions](#design-decisions)

---

## Overview

Simple CRM is a lightweight Customer Relationship Management system designed for small teams and individuals. The system uses a modern serverless architecture powered by Supabase, providing a fully-managed backend with PostgreSQL database, authentication, and auto-generated APIs.

### Key Characteristics

- **Serverless**: No backend server to maintain
- **Managed Database**: PostgreSQL hosted on Supabase
- **Built-in Auth**: Supabase Auth with JWT tokens
- **Row Level Security**: Database-enforced data isolation
- **Real-time Ready**: WebSocket subscriptions available

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                             │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    React Application                     │    │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌───────────┐  │    │
│  │  │  Pages  │  │Components│  │ Context │  │ Supabase  │  │    │
│  │  │         │  │         │  │         │  │  Client   │  │    │
│  │  └─────────┘  └─────────┘  └─────────┘  └───────────┘  │    │
│  └─────────────────────────────────────────────────────────┘    │
│                              │                                   │
│                              │ HTTPS (JWT Auth)                  │
│                              ▼                                   │
├─────────────────────────────────────────────────────────────────┤
│                       Supabase Platform                          │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    Supabase Auth                         │    │
│  │            (Email/Password, JWT tokens)                  │    │
│  └─────────────────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                 PostgREST Auto-API                       │    │
│  │              (Auto-generated REST endpoints)             │    │
│  └─────────────────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    PostgreSQL                            │    │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌───────────┐  │    │
│  │  │profiles │  │companies│  │contacts │  │interactions│  │    │
│  │  └─────────┘  └─────────┘  └─────────┘  └───────────┘  │    │
│  │                                                          │    │
│  │              Row Level Security (RLS)                    │    │
│  │         (Data isolation by auth.uid())                   │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

---

## Technology Stack

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.x | UI library |
| React Router | 6.x | Client-side routing |
| TailwindCSS | 3.x | Utility-first CSS framework |
| Vite | 5.x | Build tool and dev server |
| @supabase/supabase-js | 2.x | Supabase client library |

### Backend (Supabase)

| Technology | Purpose |
|------------|---------|
| Supabase Auth | User authentication (JWT-based) |
| PostgreSQL | Relational database |
| PostgREST | Auto-generated REST API |
| Row Level Security | Data isolation policies |

### Development

| Technology | Purpose |
|------------|---------|
| PostCSS | CSS processing |
| Autoprefixer | CSS vendor prefixes |

---

## Component Architecture

### Project Structure

```
simple-crm/
├── package.json              # Root package configuration
├── README.md                 # Documentation
├── .env.example              # Environment template
├── .gitignore
│
├── client/
│   ├── package.json          # Frontend dependencies
│   ├── vite.config.js        # Vite configuration
│   ├── tailwind.config.js    # Tailwind configuration
│   ├── postcss.config.js     # PostCSS configuration
│   ├── index.html            # HTML entry point
│   │
│   └── src/
│       ├── main.jsx          # Application entry point
│       ├── App.jsx           # Root component with routing
│       ├── index.css         # Global styles
│       │
│       ├── lib/
│       │   └── supabase.js   # Supabase client initialization
│       │
│       ├── api/
│       │   └── index.js      # API functions using Supabase
│       │
│       ├── context/
│       │   └── AuthContext.jsx # Authentication state
│       │
│       ├── components/
│       │   ├── Layout.jsx        # Page layout wrapper
│       │   ├── Navbar.jsx        # Navigation bar
│       │   ├── Toast.jsx         # Notification system
│       │   ├── ContactForm.jsx   # Contact create/edit form
│       │   ├── ContactList.jsx   # Contact table display
│       │   ├── CompanyForm.jsx   # Company create/edit form
│       │   ├── CompanyList.jsx   # Company table display
│       │   └── InteractionForm.jsx # Interaction logging form
│       │
│       └── pages/
│           ├── Login.jsx         # Login page
│           ├── Register.jsx      # Registration page
│           ├── Dashboard.jsx     # Dashboard with stats
│           ├── Contacts.jsx      # Contact list page
│           ├── ContactDetail.jsx # Contact detail page
│           ├── Companies.jsx     # Company list page
│           └── CompanyDetail.jsx # Company detail page
│
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql # Database schema
│
└── docs/
    └── ARCHITECTURE.md       # This document
```

### Component Hierarchy

```
App
├── PublicRoute
│   ├── Login
│   └── Register
└── ProtectedRoute
    └── Layout
        ├── Navbar
        ├── Toast
        └── Outlet
            ├── Dashboard
            ├── Contacts
            │   ├── ContactList
            │   └── ContactForm (modal)
            ├── ContactDetail
            │   ├── ContactForm (modal)
            │   └── InteractionForm (modal)
            ├── Companies
            │   ├── CompanyList
            │   └── CompanyForm (modal)
            └── CompanyDetail
                ├── CompanyForm (modal)
                └── InteractionForm (modal)
```

---

## Data Architecture

### Entity Relationship Diagram

```
┌──────────────────┐
│   auth.users     │ (Supabase managed)
│──────────────────│
│ id (PK)          │──────────────────────────────────┐
│ email            │                                   │
│ ...              │                                   │
└──────────────────┘                                   │
         │                                             │
         │ 1:1                                         │
         ▼                                             │
┌──────────────────┐                                   │
│    profiles      │                                   │
│──────────────────│                                   │
│ id (PK, FK)      │                                   │
│ email            │                                   │
│ name             │                                   │
│ created_at       │                                   │
│ updated_at       │                                   │
└──────────────────┘                                   │
                                                       │
┌──────────────────┐       ┌──────────────────┐       │
│    companies     │       │     contacts     │       │
│──────────────────│       │──────────────────│       │
│ id (PK)          │◄──┐   │ id (PK)          │       │
│ name             │   │   │ first_name       │       │
│ industry         │   │   │ last_name        │       │
│ website          │   │   │ email            │       │
│ address          │   │   │ phone            │       │
│ phone            │   │   │ job_title        │       │
│ notes            │   │   │ notes            │       │
│ created_at       │   └───│ company_id (FK)  │       │
│ updated_at       │       │ created_at       │       │
│ created_by_id(FK)│◄──────│ updated_at       │       │
└──────────────────┘   │   │ created_by_id(FK)│◄──────┤
         │             │   └──────────────────┘       │
         │             │            │                 │
         │             │            │                 │
         ▼             │            ▼                 │
┌──────────────────┐   │   ┌──────────────────┐       │
│   interactions   │   │   │   interactions   │       │
│──────────────────│   │   │   (contact ref)  │       │
│ id (PK)          │   │   └──────────────────┘       │
│ type             │   │                              │
│ description      │   │                              │
│ date             │   │                              │
│ contact_id (FK)  │───┘                              │
│ company_id (FK)  │──────────────────────────────────┘
│ created_by_id(FK)│◄─────────────────────────────────┘
│ created_at       │
└──────────────────┘
```

### Database Schema

#### profiles
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### companies
```sql
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  industry TEXT,
  website TEXT,
  address TEXT,
  phone TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
);
```

#### contacts
```sql
CREATE TABLE contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  job_title TEXT,
  notes TEXT,
  company_id UUID REFERENCES companies(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
);
```

#### interactions
```sql
CREATE TYPE interaction_type AS ENUM ('CALL', 'EMAIL', 'MEETING', 'NOTE');

CREATE TABLE interactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type interaction_type NOT NULL,
  description TEXT NOT NULL,
  date TIMESTAMPTZ NOT NULL,
  contact_id UUID REFERENCES contacts(id) ON DELETE CASCADE,
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  created_by_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT interaction_has_target CHECK (contact_id IS NOT NULL OR company_id IS NOT NULL)
);
```

### Data Isolation

All data is isolated by user through Row Level Security (RLS) policies. The `auth.uid()` function returns the current user's ID from the JWT token, and all queries are automatically filtered.

---

## API Architecture

### Supabase Client

The Supabase JavaScript client provides a typed interface to the database:

```javascript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);
```

### Query Patterns

#### List with Pagination
```javascript
const { data, count } = await supabase
  .from('contacts')
  .select('*, company:companies(id, name)', { count: 'exact' })
  .order('created_at', { ascending: false })
  .range(0, 9);
```

#### Get with Relations
```javascript
const { data } = await supabase
  .from('contacts')
  .select(`
    *,
    company:companies(id, name),
    interactions(*)
  `)
  .eq('id', contactId)
  .single();
```

#### Create
```javascript
const { data } = await supabase
  .from('contacts')
  .insert({ first_name, last_name, created_by_id: userId })
  .select()
  .single();
```

#### Update
```javascript
const { data } = await supabase
  .from('contacts')
  .update({ first_name, last_name })
  .eq('id', contactId)
  .select()
  .single();
```

#### Delete
```javascript
await supabase
  .from('contacts')
  .delete()
  .eq('id', contactId);
```

### Search and Filtering

```javascript
// Text search
query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%`);

// Filter by relation
query.eq('company_id', companyId);
```

---

## Authentication & Security

### Authentication Flow

```
┌────────┐                    ┌────────────────┐
│ Client │                    │    Supabase    │
└───┬────┘                    └───────┬────────┘
    │                                 │
    │  supabase.auth.signUp()        │
    │  {email, password, name}       │
    │────────────────────────────────►│
    │                                 │  Create user in auth.users
    │                                 │  Trigger creates profile
    │  {user, session}               │
    │◄────────────────────────────────│
    │                                 │
    │  Store JWT in memory/storage   │
    │                                 │
    │  supabase.from('contacts')     │
    │  .select()                     │
    │  [JWT in Authorization header] │
    │────────────────────────────────►│
    │                                 │  Validate JWT
    │                                 │  Extract auth.uid()
    │                                 │  Apply RLS policies
    │  {contacts data}               │
    │◄────────────────────────────────│
```

### Row Level Security Policies

```sql
-- Enable RLS
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE interactions ENABLE ROW LEVEL SECURITY;

-- Companies: Users can only access their own
CREATE POLICY "Users can view own companies" ON companies
  FOR SELECT USING (auth.uid() = created_by_id);

CREATE POLICY "Users can create companies" ON companies
  FOR INSERT WITH CHECK (auth.uid() = created_by_id);

CREATE POLICY "Users can update own companies" ON companies
  FOR UPDATE USING (auth.uid() = created_by_id);

CREATE POLICY "Users can delete own companies" ON companies
  FOR DELETE USING (auth.uid() = created_by_id);

-- Similar policies for contacts and interactions
```

### Security Measures

| Measure | Implementation |
|---------|----------------|
| Password Hashing | Handled by Supabase Auth (bcrypt) |
| Token Security | JWT with short expiry, auto-refresh |
| Data Isolation | Row Level Security policies |
| Transport Security | HTTPS enforced |
| API Keys | Anon key for client, service key server-only |

---

## Frontend Architecture

### State Management

```
┌─────────────────────────────────────────────────┐
│                  AuthContext                     │
│  ┌───────────────────────────────────────────┐  │
│  │  State: { user, profile, loading }        │  │
│  │  Actions: login, register, logout         │  │
│  │  Listens: onAuthStateChange               │  │
│  └───────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────┐
│              Component Local State               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │ List Data│  │Form State│  │ UI State │      │
│  │ Pagination│ │ Validation│ │ Modals   │      │
│  └──────────┘  └──────────┘  └──────────┘      │
└─────────────────────────────────────────────────┘
```

### Routing Structure

```javascript
Routes
├── /login          → Login (public)
├── /register       → Register (public)
└── / (protected)
    ├── /           → Dashboard
    ├── /contacts   → Contacts list
    ├── /contacts/:id → Contact detail
    ├── /companies  → Companies list
    └── /companies/:id → Company detail
```

### Supabase Client Integration

```javascript
// lib/supabase.js
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  }
);
```

---

## Data Flow

### Create Contact Flow

```
┌──────────┐     ┌──────────┐     ┌──────────────────────────────┐
│  User    │     │  React   │     │          Supabase            │
│ (Browser)│     │  Client  │     │  ┌──────┐  ┌──────┐  ┌────┐ │
└────┬─────┘     └────┬─────┘     │  │ Auth │  │ API  │  │ DB │ │
     │                │           │  └──────┘  └──────┘  └────┘ │
     │ Fill form      │           └──────────────────────────────┘
     │───────────────►│                        │
     │                │                        │
     │ Submit         │                        │
     │───────────────►│                        │
     │                │                        │
     │                │ supabase.from('contacts')
     │                │ .insert({...})         │
     │                │ [JWT in header]        │
     │                │───────────────────────►│
     │                │                        │
     │                │                        │ Validate JWT
     │                │                        │ Check RLS policy
     │                │                        │ INSERT into contacts
     │                │                        │
     │                │ {new contact}          │
     │                │◄───────────────────────│
     │                │                        │
     │                │ Update state           │
     │                │ Show toast             │
     │ See new contact│                        │
     │◄───────────────│                        │
```

---

## Deployment Architecture

### Development Environment

```
┌─────────────────────────────────────────────────────────┐
│                    Developer Machine                     │
│                                                          │
│  ┌──────────────────┐      ┌──────────────────────────┐ │
│  │   Vite Dev       │      │   Supabase Cloud         │ │
│  │   Server         │─────►│   (or local via Docker)  │ │
│  │   Port 5173      │      │                          │ │
│  └──────────────────┘      └──────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### Production Deployment

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                  │
│  ┌──────────────────────────┐    ┌────────────────────────────┐ │
│  │   Static Hosting         │    │      Supabase Cloud        │ │
│  │   (Vercel/Netlify/etc)   │    │                            │ │
│  │                          │    │  ┌──────────────────────┐  │ │
│  │   React Build            │───►│  │    Supabase Auth     │  │ │
│  │   /dist                  │    │  └──────────────────────┘  │ │
│  │                          │    │  ┌──────────────────────┐  │ │
│  │   CDN Distributed        │    │  │    PostgreSQL        │  │ │
│  │                          │    │  │    + RLS Policies    │  │ │
│  └──────────────────────────┘    │  └──────────────────────┘  │ │
│                                  │  ┌──────────────────────┐  │ │
│                                  │  │    PostgREST API     │  │ │
│                                  │  └──────────────────────┘  │ │
│                                  └────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## Design Decisions

### Why Supabase?

| Consideration | Supabase Advantage |
|---------------|-------------------|
| No Server Maintenance | Eliminates custom backend entirely |
| Built-in Auth | Email/password + OAuth ready |
| Row Level Security | Database-enforced data isolation |
| Auto-generated API | No manual route definitions |
| Real-time Ready | WebSocket subscriptions available |
| PostgreSQL | Full-featured relational database |
| Scalability | Managed infrastructure scales automatically |

### Why JWT over Sessions?

| Consideration | JWT Advantage |
|---------------|---------------|
| Stateless | No server-side session storage |
| Scalability | Works with serverless architecture |
| Mobile Ready | Easy to use in mobile apps |
| Standardized | Wide ecosystem support |

### Why Row Level Security?

| Consideration | RLS Advantage |
|---------------|---------------|
| Defense in Depth | Security at database level |
| Cannot Bypass | Even direct DB access is filtered |
| Declarative | Policies are readable SQL |
| Performance | Database optimizes query plans |

### Why React Context?

| Consideration | Context Advantage |
|---------------|-------------------|
| Simplicity | No additional dependencies |
| Scope | Only auth state is global |
| Supabase Integration | Easy onAuthStateChange listener |

### Why TailwindCSS?

| Consideration | Tailwind Advantage |
|---------------|---------------------|
| Productivity | Rapid UI development |
| Consistency | Predefined design system |
| Bundle Size | Only used classes in production |
| Customization | Easy to extend |

---

## Environment Configuration

### Required Environment Variables

```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key

# Optional: For server-side operations (if needed)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key  # Never expose to client!
```

### Environment Setup by Stage

| Environment | URL Pattern | Key Usage |
|-------------|-------------|-----------|
| Development | Local or Supabase Cloud | Anon key |
| Staging | Separate Supabase project | Anon key |
| Production | Production Supabase project | Anon key |

### Security Best Practices

- **NEVER** commit `.env.local` or `.env` files
- **NEVER** use service role key in frontend
- Anon key is safe for client-side use (protected by RLS)
- Use separate Supabase projects for dev/staging/prod
- Rotate keys if accidentally exposed

---

## Database Optimization

### Indexes

```sql
-- Improve query performance for common lookups
CREATE INDEX idx_contacts_created_by ON contacts(created_by_id);
CREATE INDEX idx_contacts_company ON contacts(company_id);
CREATE INDEX idx_contacts_email ON contacts(email);
CREATE INDEX idx_companies_created_by ON companies(created_by_id);
CREATE INDEX idx_interactions_contact ON interactions(contact_id);
CREATE INDEX idx_interactions_company ON interactions(company_id);
CREATE INDEX idx_interactions_date ON interactions(date DESC);

-- Full-text search indexes
CREATE INDEX idx_contacts_name ON contacts USING gin(to_tsvector('english', first_name || ' ' || last_name));
CREATE INDEX idx_companies_name ON companies USING gin(to_tsvector('english', name));
```

### Database Constraints

```sql
-- Email validation
ALTER TABLE contacts ADD CONSTRAINT contacts_email_check
  CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' OR email IS NULL);

ALTER TABLE profiles ADD CONSTRAINT profiles_email_check
  CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

-- Phone validation (basic format)
ALTER TABLE contacts ADD CONSTRAINT contacts_phone_check
  CHECK (phone ~* '^\+?[0-9\s\-\(\)\.]+$' OR phone IS NULL);

-- URL validation
ALTER TABLE companies ADD CONSTRAINT companies_website_check
  CHECK (website ~* '^https?://' OR website IS NULL);

-- Name length constraints
ALTER TABLE contacts ADD CONSTRAINT contacts_name_length
  CHECK (length(first_name) > 0 AND length(last_name) > 0);

ALTER TABLE companies ADD CONSTRAINT companies_name_length
  CHECK (length(name) > 0);
```

### Database Functions

```sql
-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all tables
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contacts_updated_at BEFORE UPDATE ON contacts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

---

## Error Handling Patterns

### API Error Response Structure

```javascript
// Supabase error response format
{
  error: {
    message: "Error message",
    details: "Additional details",
    hint: "Suggestion for fixing",
    code: "23505"  // PostgreSQL error code
  },
  data: null,
  count: null,
  status: 409,
  statusText: "Conflict"
}
```

### Standard Error Handling

```javascript
// api/index.js
export async function createContact(contactData) {
  try {
    const { data, error } = await supabase
      .from('contacts')
      .insert(contactData)
      .select()
      .single();

    if (error) {
      // Handle specific error codes
      if (error.code === '23505') {
        throw new Error('A contact with this email already exists');
      }
      if (error.code === '23503') {
        throw new Error('Invalid company reference');
      }
      if (error.code === '42501') {
        throw new Error('Permission denied');
      }

      // Generic error
      throw new Error(error.message || 'Failed to create contact');
    }

    return data;
  } catch (err) {
    console.error('Create contact error:', err);
    throw err;
  }
}
```

### Common PostgreSQL Error Codes

| Code | Meaning | Example |
|------|---------|---------|
| 23505 | Unique violation | Duplicate email |
| 23503 | Foreign key violation | Invalid company_id |
| 23502 | Not null violation | Missing required field |
| 42501 | Insufficient privilege | RLS policy denied access |
| 22001 | String too long | Value exceeds column length |

---

## Testing Strategy

### Local Development with Supabase

```bash
# Option 1: Use Supabase Cloud (easiest)
# - Create a separate "development" project
# - Use development project credentials in .env.local

# Option 2: Use Supabase CLI for local development
npx supabase init
npx supabase start  # Starts local Docker containers
npx supabase db reset  # Reset local database

# Option 3: Use separate test database
# - Create "test" Supabase project
# - Seed with test data
```

### Testing Approaches

#### Unit Tests (API Functions)

```javascript
// __tests__/api/contacts.test.js
import { describe, it, expect, vi } from 'vitest';
import { createContact } from '../api';
import { supabase } from '../lib/supabase';

vi.mock('../lib/supabase');

describe('createContact', () => {
  it('should create contact successfully', async () => {
    supabase.from.mockReturnValue({
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({
        data: { id: '123', first_name: 'John' },
        error: null
      })
    });

    const result = await createContact({ first_name: 'John' });
    expect(result.id).toBe('123');
  });
});
```

#### Integration Tests

```javascript
// Use a test Supabase project
const testSupabase = createClient(
  process.env.VITE_SUPABASE_TEST_URL,
  process.env.VITE_SUPABASE_TEST_KEY
);

describe('Contact CRUD', () => {
  beforeEach(async () => {
    // Clean up test data
    await testSupabase.from('contacts').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  });

  it('should create and retrieve contact', async () => {
    const { data: created } = await testSupabase
      .from('contacts')
      .insert({ first_name: 'Test', last_name: 'User' })
      .select()
      .single();

    const { data: retrieved } = await testSupabase
      .from('contacts')
      .select()
      .eq('id', created.id)
      .single();

    expect(retrieved.first_name).toBe('Test');
  });
});
```

#### E2E Tests with Playwright

```javascript
// e2e/contacts.spec.js
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Login to test account
  await page.goto('http://localhost:5173/login');
  await page.fill('[name="email"]', 'test@example.com');
  await page.fill('[name="password"]', 'testpassword');
  await page.click('button[type="submit"]');
});

test('should create new contact', async ({ page }) => {
  await page.goto('http://localhost:5173/contacts');
  await page.click('text=New Contact');
  await page.fill('[name="first_name"]', 'John');
  await page.fill('[name="last_name"]', 'Doe');
  await page.click('button:has-text("Save")');

  await expect(page.locator('text=John Doe')).toBeVisible();
});
```

---

## Performance Optimization

### Query Optimization

#### Use Selective Column Selection

```javascript
// ❌ Bad: Fetches all columns
const { data } = await supabase
  .from('contacts')
  .select('*');

// ✅ Good: Only fetch needed columns
const { data } = await supabase
  .from('contacts')
  .select('id, first_name, last_name, email');
```

#### Limit Joins Depth

```javascript
// ❌ Bad: Deep nested joins
const { data } = await supabase
  .from('contacts')
  .select(`
    *,
    company:companies(*),
    interactions(*),
    created_by:profiles(*)
  `);

// ✅ Good: Only necessary relations
const { data } = await supabase
  .from('contacts')
  .select(`
    id, first_name, last_name, email,
    company:companies(id, name)
  `);
```

#### Use Pagination

```javascript
const ITEMS_PER_PAGE = 20;

// With count for total pages
const { data, count } = await supabase
  .from('contacts')
  .select('*', { count: 'exact' })
  .range(page * ITEMS_PER_PAGE, (page + 1) * ITEMS_PER_PAGE - 1);

// Total pages
const totalPages = Math.ceil(count / ITEMS_PER_PAGE);
```

#### Optimize Search Queries

```javascript
// ❌ Bad: Multiple OR conditions
const { data } = await supabase
  .from('contacts')
  .select('*')
  .or(`first_name.ilike.%${term}%,last_name.ilike.%${term}%,email.ilike.%${term}%`);

// ✅ Good: Use full-text search
const { data } = await supabase
  .from('contacts')
  .select('*')
  .textSearch('fts_column', term, { config: 'english' });
```

### Client-Side Optimization

#### Debounce Search Inputs

```javascript
import { useState, useEffect } from 'react';

function useDebounce(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

// Usage
const [searchTerm, setSearchTerm] = useState('');
const debouncedSearch = useDebounce(searchTerm);

useEffect(() => {
  if (debouncedSearch) {
    fetchContacts(debouncedSearch);
  }
}, [debouncedSearch]);
```

#### Cache Data with React Query

```javascript
import { useQuery } from '@tanstack/react-query';

function useContacts(page = 0) {
  return useQuery({
    queryKey: ['contacts', page],
    queryFn: () => fetchContacts(page),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
  });
}
```

### Supabase Performance Best Practices

| Practice | Benefit |
|----------|---------|
| Enable connection pooling | Better concurrent user handling |
| Use indexes on foreign keys | Faster joins |
| Limit result sets | Reduce data transfer |
| Use `select()` with specific columns | Smaller payloads |
| Enable RLS on all tables | Security without performance penalty |

---

## Monitoring & Observability

### Supabase Dashboard Metrics

Monitor the following in your Supabase dashboard:

1. **Database**
   - Active connections
   - Query performance
   - Slow queries
   - Database size
   - Table sizes

2. **API**
   - Request count
   - Response times
   - Error rates
   - Bandwidth usage

3. **Auth**
   - Active users
   - Sign-ups per day
   - Failed login attempts

### Application Logging

```javascript
// lib/logger.js
export const logger = {
  error: (message, error, context = {}) => {
    console.error('[ERROR]', message, {
      error: error.message,
      stack: error.stack,
      ...context,
      timestamp: new Date().toISOString()
    });

    // Optional: Send to external service (Sentry, LogRocket, etc.)
  },

  info: (message, context = {}) => {
    console.info('[INFO]', message, {
      ...context,
      timestamp: new Date().toISOString()
    });
  },

  warn: (message, context = {}) => {
    console.warn('[WARN]', message, {
      ...context,
      timestamp: new Date().toISOString()
    });
  }
};

// Usage in API calls
try {
  const data = await createContact(contactData);
  logger.info('Contact created', { contactId: data.id });
  return data;
} catch (error) {
  logger.error('Failed to create contact', error, { contactData });
  throw error;
}
```

### Performance Monitoring

```javascript
// Track API call performance
async function trackPerformance(operationName, operation) {
  const startTime = performance.now();

  try {
    const result = await operation();
    const duration = performance.now() - startTime;

    logger.info('Operation completed', {
      operation: operationName,
      duration: `${duration.toFixed(2)}ms`
    });

    return result;
  } catch (error) {
    const duration = performance.now() - startTime;
    logger.error('Operation failed', error, {
      operation: operationName,
      duration: `${duration.toFixed(2)}ms`
    });
    throw error;
  }
}

// Usage
const contacts = await trackPerformance(
  'fetchContacts',
  () => supabase.from('contacts').select('*')
);
```

---

## Backup & Recovery

### Automated Backups

Supabase provides automated backups based on your plan:

| Plan | Backup Frequency | Retention |
|------|------------------|-----------|
| Free | Daily | 7 days |
| Pro | Daily | 30 days |
| Enterprise | Custom | Custom |

### Manual Backup

```bash
# Using Supabase CLI
npx supabase db dump -f backup.sql

# Restore from backup
npx supabase db reset --db-url "postgresql://..."
psql -h db.your-project.supabase.co -U postgres -f backup.sql
```

### Point-in-Time Recovery (PITR)

Available on Pro and Enterprise plans:

```bash
# Restore to specific timestamp
npx supabase db restore --timestamp "2026-01-23 12:00:00"
```

### Data Export Strategies

```javascript
// Export contacts as CSV
async function exportContactsToCSV() {
  const { data: contacts } = await supabase
    .from('contacts')
    .select('first_name, last_name, email, phone, job_title')
    .csv();

  const blob = new Blob([contacts], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `contacts-${new Date().toISOString()}.csv`;
  a.click();
}

// Export full database (server-side only)
async function exportFullDatabase() {
  // Use service role key - NEVER in client
  const { data } = await supabaseAdmin
    .from('contacts')
    .select('*');

  const { data: companies } = await supabaseAdmin
    .from('companies')
    .select('*');

  return {
    contacts,
    companies,
    exportedAt: new Date().toISOString()
  };
}
```

---

## Migration Management

### Migration File Structure

```
supabase/
└── migrations/
    ├── 001_initial_schema.sql
    ├── 002_add_contact_indexes.sql
    ├── 003_add_full_text_search.sql
    └── 004_add_audit_triggers.sql
```

### Migration Best Practices

1. **Always use transactions**
```sql
BEGIN;

-- Your migration here
ALTER TABLE contacts ADD COLUMN linkedin_url TEXT;

COMMIT;
```

2. **Make migrations reversible**
```sql
-- Up migration (002_add_linkedin.sql)
ALTER TABLE contacts ADD COLUMN linkedin_url TEXT;

-- Down migration (002_add_linkedin_down.sql)
ALTER TABLE contacts DROP COLUMN linkedin_url;
```

3. **Test migrations locally first**
```bash
# Test locally
npx supabase migration up
npx supabase migration down

# Apply to staging
npx supabase db push --project-ref staging-project-id

# Apply to production
npx supabase db push --project-ref prod-project-id
```

4. **Version control all migrations**
```bash
git add supabase/migrations/
git commit -m "Add LinkedIn URL field to contacts"
```

### Schema Changes Workflow

```
1. Create migration file
   └─► npx supabase migration new add_linkedin_field

2. Write SQL changes
   └─► Edit migration file

3. Test locally
   └─► npx supabase migration up

4. Commit to version control
   └─► git commit

5. Apply to staging
   └─► npx supabase db push --project-ref staging

6. Verify staging
   └─► Test in staging environment

7. Apply to production
   └─► npx supabase db push --project-ref prod

8. Monitor production
   └─► Check Supabase dashboard for errors
```

---

## API Rate Limits & Quotas

### Supabase Plan Limits

| Resource | Free | Pro | Enterprise |
|----------|------|-----|------------|
| Database Size | 500 MB | 8 GB | Custom |
| Bandwidth | 5 GB | 250 GB | Custom |
| API Requests | Unlimited* | Unlimited* | Unlimited* |
| Concurrent Connections | 60 | 200 | Custom |
| Storage | 1 GB | 100 GB | Custom |

*Subject to fair use policy

### Rate Limiting Best Practices

```javascript
// Implement client-side rate limiting
class RateLimiter {
  constructor(maxRequests, timeWindow) {
    this.maxRequests = maxRequests;
    this.timeWindow = timeWindow;
    this.requests = [];
  }

  async throttle(fn) {
    const now = Date.now();
    this.requests = this.requests.filter(time => now - time < this.timeWindow);

    if (this.requests.length >= this.maxRequests) {
      const oldestRequest = this.requests[0];
      const waitTime = this.timeWindow - (now - oldestRequest);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }

    this.requests.push(Date.now());
    return fn();
  }
}

// Usage: Max 10 requests per second
const limiter = new RateLimiter(10, 1000);

async function fetchWithRateLimit(query) {
  return limiter.throttle(() =>
    supabase.from('contacts').select(query)
  );
}
```

### Connection Pool Management

```javascript
// Supabase client automatically manages connections
// But you can configure pool settings for server-side usage

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(url, key, {
  db: {
    schema: 'public',
  },
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  global: {
    headers: {
      'x-application-name': 'simple-crm'
    }
  }
});
```

---

## Future Considerations

### Potential Enhancements

1. **Real-time Updates**: Enable Supabase real-time subscriptions
2. **OAuth Providers**: Add Google, GitHub login
3. **File Storage**: Use Supabase Storage for attachments
4. **Edge Functions**: Add serverless functions for complex logic
5. **Export**: CSV/Excel data export
6. **Audit Log**: Track all data changes

### Supabase Features Available

```
Current Usage          Available to Add
─────────────────      ─────────────────
✓ Auth                 ○ OAuth Providers
✓ Database             ○ Real-time Subscriptions
✓ Auto API             ○ Storage (files)
✓ RLS Policies         ○ Edge Functions
                       ○ Database Webhooks
```

---

*Document Version: 2.0*
*Last Updated: January 2026*
*Architecture: Supabase*
