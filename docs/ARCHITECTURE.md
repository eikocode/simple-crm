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
