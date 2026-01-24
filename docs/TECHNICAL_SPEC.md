# Simple CRM - Technical Specification

## Table of Contents

1. [Overview](#overview)
2. [Supabase Configuration](#supabase-configuration)
3. [Database Specification](#database-specification)
4. [API Specification](#api-specification)
5. [Authentication Specification](#authentication-specification)
6. [Data Validation Rules](#data-validation-rules)
7. [Business Logic](#business-logic)
8. [Real-time Features](#real-time-features)
9. [File Storage Specification](#file-storage-specification)
10. [Search & Filtering](#search--filtering)
11. [Analytics & Reporting](#analytics--reporting)

---

## Overview

This document provides detailed technical specifications for the Simple CRM system built on Supabase. It complements the ARCHITECTURE.md document with implementation-specific details.

### Technology Versions

| Component | Version | Notes |
|-----------|---------|-------|
| Supabase | Latest | Cloud-hosted or self-hosted |
| PostgreSQL | 15.x | Managed by Supabase |
| PostgREST | 11.x | Auto-generated API |
| React | 18.2+ | Frontend framework |
| @supabase/supabase-js | 2.38+ | JavaScript client |

---

## Supabase Configuration

### Project Settings

```yaml
# Supabase Project Configuration
project_name: simple-crm-production
region: us-east-1  # Choose closest to users
database_version: postgres-15

# Organization Settings
organization: your-org-name
plan: free | pro | enterprise

# Feature Flags
enable_realtime: true
enable_storage: true
enable_edge_functions: false  # Not currently used

# Network Configuration
ipv4_enabled: true
ipv6_enabled: true
enforce_ssl: true
```

### Database Configuration

```sql
-- Connection pooling settings
ALTER SYSTEM SET max_connections = 100;
ALTER SYSTEM SET shared_buffers = '256MB';
ALTER SYSTEM SET effective_cache_size = '1GB';
ALTER SYSTEM SET work_mem = '4MB';

-- Logging configuration
ALTER SYSTEM SET log_statement = 'mod';  -- Log all modifications
ALTER SYSTEM SET log_min_duration_statement = 1000;  -- Log queries > 1s
```

### Authentication Settings

```javascript
// Supabase Dashboard → Authentication → Settings

{
  "site_url": "https://your-domain.com",
  "redirect_urls": [
    "http://localhost:5173/**",
    "https://your-domain.com/**",
    "https://staging.your-domain.com/**"
  ],
  "jwt_expiry": 3600,  // 1 hour
  "disable_signup": false,
  "email_confirm_required": false,  // Set true for production
  "password_min_length": 8,
  "password_required_characters": "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
  "external_email_enabled": false,
  "external_phone_enabled": false,
  "mailer_autoconfirm": true,  // Set false for production
  "sms_autoconfirm": false
}
```

---

## Database Specification

### Table Definitions with Constraints

#### profiles Table

```sql
CREATE TABLE profiles (
  -- Primary key (references Supabase auth.users)
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,

  -- User information
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL CHECK (length(name) >= 2 AND length(name) <= 100),

  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_profiles_email ON profiles(email);

-- Triggers
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);
```

#### companies Table

```sql
CREATE TABLE companies (
  -- Primary key
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

  -- Company information
  name TEXT NOT NULL CHECK (length(name) >= 1 AND length(name) <= 200),
  industry TEXT CHECK (length(industry) <= 100),
  website TEXT CHECK (website ~* '^https?://.*' OR website IS NULL),
  address TEXT CHECK (length(address) <= 500),
  phone TEXT CHECK (phone ~* '^\+?[0-9\s\-\(\)\.]{7,20}$' OR phone IS NULL),
  notes TEXT CHECK (length(notes) <= 5000),

  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX idx_companies_created_by ON companies(created_by_id);
CREATE INDEX idx_companies_name ON companies USING gin(to_tsvector('english', name));
CREATE INDEX idx_companies_created_at ON companies(created_at DESC);

-- Triggers
CREATE TRIGGER update_companies_updated_at
  BEFORE UPDATE ON companies
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own companies"
  ON companies FOR SELECT
  USING (auth.uid() = created_by_id);

CREATE POLICY "Users can create companies"
  ON companies FOR INSERT
  WITH CHECK (auth.uid() = created_by_id);

CREATE POLICY "Users can update own companies"
  ON companies FOR UPDATE
  USING (auth.uid() = created_by_id);

CREATE POLICY "Users can delete own companies"
  ON companies FOR DELETE
  USING (auth.uid() = created_by_id);
```

#### contacts Table

```sql
CREATE TABLE contacts (
  -- Primary key
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

  -- Contact information
  first_name TEXT NOT NULL CHECK (length(first_name) >= 1 AND length(first_name) <= 100),
  last_name TEXT NOT NULL CHECK (length(last_name) >= 1 AND length(last_name) <= 100),
  email TEXT CHECK (
    email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
    OR email IS NULL
  ),
  phone TEXT CHECK (phone ~* '^\+?[0-9\s\-\(\)\.]{7,20}$' OR phone IS NULL),
  job_title TEXT CHECK (length(job_title) <= 100),
  notes TEXT CHECK (length(notes) <= 5000),

  -- Relationships
  company_id UUID REFERENCES companies(id) ON DELETE SET NULL,

  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Constraints
  CONSTRAINT contact_has_email_or_phone CHECK (
    email IS NOT NULL OR phone IS NOT NULL
  )
);

-- Indexes
CREATE INDEX idx_contacts_created_by ON contacts(created_by_id);
CREATE INDEX idx_contacts_company ON contacts(company_id);
CREATE INDEX idx_contacts_email ON contacts(email);
CREATE INDEX idx_contacts_created_at ON contacts(created_at DESC);
CREATE INDEX idx_contacts_full_name ON contacts USING gin(
  to_tsvector('english', first_name || ' ' || last_name)
);

-- Triggers
CREATE TRIGGER update_contacts_updated_at
  BEFORE UPDATE ON contacts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own contacts"
  ON contacts FOR SELECT
  USING (auth.uid() = created_by_id);

CREATE POLICY "Users can create contacts"
  ON contacts FOR INSERT
  WITH CHECK (auth.uid() = created_by_id);

CREATE POLICY "Users can update own contacts"
  ON contacts FOR UPDATE
  USING (auth.uid() = created_by_id);

CREATE POLICY "Users can delete own contacts"
  ON contacts FOR DELETE
  USING (auth.uid() = created_by_id);
```

#### interactions Table

```sql
CREATE TYPE interaction_type AS ENUM ('CALL', 'EMAIL', 'MEETING', 'NOTE');

CREATE TABLE interactions (
  -- Primary key
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

  -- Interaction details
  type interaction_type NOT NULL,
  description TEXT NOT NULL CHECK (length(description) >= 1 AND length(description) <= 5000),
  date TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Relationships (at least one required)
  contact_id UUID REFERENCES contacts(id) ON DELETE CASCADE,
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,

  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Constraints
  CONSTRAINT interaction_has_target CHECK (
    contact_id IS NOT NULL OR company_id IS NOT NULL
  )
);

-- Indexes
CREATE INDEX idx_interactions_contact ON interactions(contact_id);
CREATE INDEX idx_interactions_company ON interactions(company_id);
CREATE INDEX idx_interactions_created_by ON interactions(created_by_id);
CREATE INDEX idx_interactions_date ON interactions(date DESC);
CREATE INDEX idx_interactions_type ON interactions(type);

-- RLS Policies
ALTER TABLE interactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own interactions"
  ON interactions FOR SELECT
  USING (auth.uid() = created_by_id);

CREATE POLICY "Users can create interactions"
  ON interactions FOR INSERT
  WITH CHECK (auth.uid() = created_by_id);

CREATE POLICY "Users can update own interactions"
  ON interactions FOR UPDATE
  USING (auth.uid() = created_by_id);

CREATE POLICY "Users can delete own interactions"
  ON interactions FOR DELETE
  USING (auth.uid() = created_by_id);
```

### Database Views (Optional)

```sql
-- View: Contact summary with company and interaction count
CREATE VIEW contact_summary AS
SELECT
  c.id,
  c.first_name,
  c.last_name,
  c.email,
  c.phone,
  c.job_title,
  c.created_by_id,
  co.name AS company_name,
  COUNT(i.id) AS interaction_count,
  MAX(i.date) AS last_interaction_date
FROM contacts c
LEFT JOIN companies co ON c.company_id = co.id
LEFT JOIN interactions i ON i.contact_id = c.id
GROUP BY c.id, c.first_name, c.last_name, c.email, c.phone, c.job_title, c.created_by_id, co.name;

-- Grant access
GRANT SELECT ON contact_summary TO authenticated;
```

---

## API Specification

### Authentication Endpoints

#### Register User

```javascript
// POST /auth/v1/signup
const { data, error } = await supabase.auth.signUp({
  email: string,      // Required: valid email
  password: string,   // Required: min 8 chars
  options: {
    data: {
      name: string    // Required: 2-100 chars
    }
  }
});

// Success Response:
{
  user: {
    id: "uuid",
    email: "user@example.com",
    created_at: "2026-01-23T10:00:00Z"
  },
  session: {
    access_token: "jwt-token",
    refresh_token: "refresh-token",
    expires_in: 3600
  }
}

// Error Response:
{
  error: {
    message: "User already registered",
    status: 400
  }
}
```

#### Login

```javascript
// POST /auth/v1/token?grant_type=password
const { data, error } = await supabase.auth.signInWithPassword({
  email: string,      // Required
  password: string    // Required
});

// Success Response: Same as register
// Error Response:
{
  error: {
    message: "Invalid login credentials",
    status: 400
  }
}
```

#### Logout

```javascript
// POST /auth/v1/logout
await supabase.auth.signOut();

// Success Response: { }
```

### Contacts API

#### List Contacts

```javascript
// GET /rest/v1/contacts
const { data, count, error } = await supabase
  .from('contacts')
  .select('*, company:companies(id, name)', { count: 'exact' })
  .order('created_at', { ascending: false })
  .range(offset, offset + limit - 1);

// Query Parameters:
// - offset: number (default: 0)
// - limit: number (default: 20, max: 100)
// - order: string (field name)
// - search: string (searches first_name, last_name, email)

// Success Response:
{
  data: [
    {
      id: "uuid",
      first_name: "John",
      last_name: "Doe",
      email: "john@example.com",
      phone: "+1-555-0123",
      job_title: "CEO",
      notes: "Important client",
      company_id: "uuid",
      company: {
        id: "uuid",
        name: "Acme Corp"
      },
      created_at: "2026-01-23T10:00:00Z",
      updated_at: "2026-01-23T10:00:00Z",
      created_by_id: "uuid"
    }
  ],
  count: 150
}
```

#### Get Contact

```javascript
// GET /rest/v1/contacts?id=eq.{id}
const { data, error } = await supabase
  .from('contacts')
  .select(`
    *,
    company:companies(id, name, industry, website),
    interactions(*)
  `)
  .eq('id', contactId)
  .single();

// Success Response: Single contact object with relations
```

#### Create Contact

```javascript
// POST /rest/v1/contacts
const { data, error } = await supabase
  .from('contacts')
  .insert({
    first_name: string,        // Required: 1-100 chars
    last_name: string,         // Required: 1-100 chars
    email: string | null,      // Optional: valid email
    phone: string | null,      // Optional: valid phone
    job_title: string | null,  // Optional: max 100 chars
    notes: string | null,      // Optional: max 5000 chars
    company_id: uuid | null,   // Optional: valid company ID
    created_by_id: uuid        // Required: current user ID
  })
  .select()
  .single();

// Validation Errors:
// - 23502: Missing required field
// - 23514: Check constraint violation (invalid format)
// - 23503: Foreign key violation (invalid company_id)
```

#### Update Contact

```javascript
// PATCH /rest/v1/contacts?id=eq.{id}
const { data, error } = await supabase
  .from('contacts')
  .update({
    first_name: string,
    last_name: string,
    email: string | null,
    phone: string | null,
    job_title: string | null,
    notes: string | null,
    company_id: uuid | null
  })
  .eq('id', contactId)
  .select()
  .single();
```

#### Delete Contact

```javascript
// DELETE /rest/v1/contacts?id=eq.{id}
const { error } = await supabase
  .from('contacts')
  .delete()
  .eq('id', contactId);

// Success Response: { }
// Note: Cascades to delete related interactions
```

### Companies API

Similar structure to Contacts API with endpoints:
- List: `GET /rest/v1/companies`
- Get: `GET /rest/v1/companies?id=eq.{id}`
- Create: `POST /rest/v1/companies`
- Update: `PATCH /rest/v1/companies?id=eq.{id}`
- Delete: `DELETE /rest/v1/companies?id=eq.{id}`

### Interactions API

Similar structure with additional filtering by contact_id or company_id.

---

## Authentication Specification

### JWT Token Structure

```json
{
  "aud": "authenticated",
  "exp": 1737622800,
  "iat": 1737619200,
  "iss": "https://your-project.supabase.co/auth/v1",
  "sub": "user-uuid",
  "email": "user@example.com",
  "phone": "",
  "app_metadata": {
    "provider": "email",
    "providers": ["email"]
  },
  "user_metadata": {
    "name": "John Doe"
  },
  "role": "authenticated",
  "aal": "aal1",
  "amr": [
    {
      "method": "password",
      "timestamp": 1737619200
    }
  ],
  "session_id": "session-uuid"
}
```

### Token Refresh Flow

```javascript
// Automatic refresh (handled by Supabase client)
const supabase = createClient(url, key, {
  auth: {
    autoRefreshToken: true,  // Default: true
    persistSession: true,    // Default: true
    detectSessionInUrl: true // Default: true
  }
});

// Manual refresh
const { data, error } = await supabase.auth.refreshSession();

// Listen for auth state changes
supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'TOKEN_REFRESHED') {
    console.log('Token refreshed:', session.access_token);
  }
});
```

### Session Management

```javascript
// Get session
const { data: { session } } = await supabase.auth.getSession();

// Session object:
{
  access_token: "jwt-token",
  refresh_token: "refresh-token",
  expires_in: 3600,
  expires_at: 1737622800,
  token_type: "bearer",
  user: { ... }
}

// Check if session is valid
const isSessionValid = session && session.expires_at > Date.now() / 1000;
```

---

## Data Validation Rules

### Contact Validation

| Field | Rules | Error Message |
|-------|-------|---------------|
| first_name | Required, 1-100 chars | "First name is required and must be 1-100 characters" |
| last_name | Required, 1-100 chars | "Last name is required and must be 1-100 characters" |
| email | Optional, valid email format | "Please enter a valid email address" |
| phone | Optional, valid phone format | "Please enter a valid phone number" |
| job_title | Optional, max 100 chars | "Job title must be 100 characters or less" |
| notes | Optional, max 5000 chars | "Notes must be 5000 characters or less" |
| company_id | Optional, must exist | "Selected company does not exist" |
| - | Email OR phone required | "Contact must have either email or phone" |

### Company Validation

| Field | Rules | Error Message |
|-------|-------|---------------|
| name | Required, 1-200 chars | "Company name is required and must be 1-200 characters" |
| industry | Optional, max 100 chars | "Industry must be 100 characters or less" |
| website | Optional, must start with http:// or https:// | "Website must be a valid URL" |
| address | Optional, max 500 chars | "Address must be 500 characters or less" |
| phone | Optional, valid phone format | "Please enter a valid phone number" |
| notes | Optional, max 5000 chars | "Notes must be 5000 characters or less" |

### Interaction Validation

| Field | Rules | Error Message |
|-------|-------|---------------|
| type | Required, one of: CALL, EMAIL, MEETING, NOTE | "Interaction type is required" |
| description | Required, 1-5000 chars | "Description is required and must be 1-5000 characters" |
| date | Required, valid date/time | "Please enter a valid date and time" |
| contact_id | Optional, must exist | "Selected contact does not exist" |
| company_id | Optional, must exist | "Selected company does not exist" |
| - | contact_id OR company_id required | "Interaction must be linked to a contact or company" |

### Client-Side Validation Example

```javascript
// utils/validation.js
export const validateContact = (data) => {
  const errors = {};

  // First name
  if (!data.first_name?.trim()) {
    errors.first_name = "First name is required";
  } else if (data.first_name.length > 100) {
    errors.first_name = "First name must be 100 characters or less";
  }

  // Last name
  if (!data.last_name?.trim()) {
    errors.last_name = "Last name is required";
  } else if (data.last_name.length > 100) {
    errors.last_name = "Last name must be 100 characters or less";
  }

  // Email
  if (data.email && !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(data.email)) {
    errors.email = "Please enter a valid email address";
  }

  // Email or phone required
  if (!data.email && !data.phone) {
    errors.contact_method = "Contact must have either email or phone";
  }

  // Phone
  if (data.phone && !/^\+?[0-9\s\-\(\)\.]{7,20}$/.test(data.phone)) {
    errors.phone = "Please enter a valid phone number";
  }

  return Object.keys(errors).length > 0 ? errors : null;
};
```

---

## Business Logic

### Contact-Company Relationship

```javascript
// When a company is deleted:
// - All contacts linked to it have company_id set to NULL (ON DELETE SET NULL)
// - Contacts are not deleted

// When a contact is deleted:
// - All interactions linked to it are deleted (ON DELETE CASCADE)

// When unlinking a contact from a company:
await supabase
  .from('contacts')
  .update({ company_id: null })
  .eq('id', contactId);
```

### Interaction Logging

```javascript
// Log interaction for contact
await supabase.from('interactions').insert({
  type: 'CALL',
  description: 'Discussed Q1 requirements',
  date: new Date().toISOString(),
  contact_id: contactId,
  company_id: null,  // Optional
  created_by_id: userId
});

// Log interaction for company
await supabase.from('interactions').insert({
  type: 'MEETING',
  description: 'Quarterly business review',
  date: new Date().toISOString(),
  contact_id: null,  // Optional
  company_id: companyId,
  created_by_id: userId
});

// Log interaction for both
await supabase.from('interactions').insert({
  type: 'EMAIL',
  description: 'Sent proposal',
  date: new Date().toISOString(),
  contact_id: contactId,
  company_id: companyId,
  created_by_id: userId
});
```

### Dashboard Statistics

```javascript
// Get user statistics
async function getDashboardStats(userId) {
  // Total contacts
  const { count: totalContacts } = await supabase
    .from('contacts')
    .select('*', { count: 'exact', head: true })
    .eq('created_by_id', userId);

  // Total companies
  const { count: totalCompanies } = await supabase
    .from('companies')
    .select('*', { count: 'exact', head: true })
    .eq('created_by_id', userId);

  // Recent interactions (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const { count: recentInteractions } = await supabase
    .from('interactions')
    .select('*', { count: 'exact', head: true })
    .eq('created_by_id', userId)
    .gte('date', thirtyDaysAgo.toISOString());

  // Interactions by type
  const { data: interactionsByType } = await supabase
    .from('interactions')
    .select('type')
    .eq('created_by_id', userId);

  const typeCounts = interactionsByType.reduce((acc, { type }) => {
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});

  return {
    totalContacts,
    totalCompanies,
    recentInteractions,
    interactionsByType: typeCounts
  };
}
```

---

## Real-time Features

### Enabling Real-time Subscriptions

```sql
-- Enable real-time for tables
ALTER PUBLICATION supabase_realtime ADD TABLE contacts;
ALTER PUBLICATION supabase_realtime ADD TABLE companies;
ALTER PUBLICATION supabase_realtime ADD TABLE interactions;
```

### Subscribing to Changes

```javascript
// Subscribe to contact changes
const contactSubscription = supabase
  .channel('contacts-channel')
  .on(
    'postgres_changes',
    {
      event: '*',  // INSERT, UPDATE, DELETE, or *
      schema: 'public',
      table: 'contacts',
      filter: `created_by_id=eq.${userId}`
    },
    (payload) => {
      console.log('Contact changed:', payload);

      if (payload.eventType === 'INSERT') {
        // Add new contact to UI
      } else if (payload.eventType === 'UPDATE') {
        // Update contact in UI
      } else if (payload.eventType === 'DELETE') {
        // Remove contact from UI
      }
    }
  )
  .subscribe();

// Unsubscribe when component unmounts
contactSubscription.unsubscribe();
```

### Real-time Presence (Online Users)

```javascript
// Track who's viewing a contact
const presenceChannel = supabase.channel(`contact:${contactId}`)
  .on('presence', { event: 'sync' }, () => {
    const state = presenceChannel.presenceState();
    console.log('Online users:', Object.keys(state));
  })
  .subscribe(async (status) => {
    if (status === 'SUBSCRIBED') {
      await presenceChannel.track({
        user: currentUser.email,
        online_at: new Date().toISOString()
      });
    }
  });
```

---

## File Storage Specification

### Storage Buckets

```sql
-- Create storage bucket for attachments
INSERT INTO storage.buckets (id, name, public)
VALUES ('attachments', 'attachments', false);

-- Set up RLS policies
CREATE POLICY "Users can upload own files"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'attachments' AND auth.uid() = owner);

CREATE POLICY "Users can view own files"
ON storage.objects FOR SELECT
USING (bucket_id = 'attachments' AND auth.uid() = owner);

CREATE POLICY "Users can delete own files"
ON storage.objects FOR DELETE
USING (bucket_id = 'attachments' AND auth.uid() = owner);
```

### File Upload

```javascript
// Upload file
const file = event.target.files[0];
const fileName = `${userId}/${Date.now()}_${file.name}`;

const { data, error } = await supabase.storage
  .from('attachments')
  .upload(fileName, file, {
    cacheControl: '3600',
    upsert: false
  });

// Store reference in database
await supabase.from('interactions').insert({
  type: 'NOTE',
  description: 'Uploaded document',
  attachment_url: data.path,  // Add this column
  created_by_id: userId
});
```

### File Download

```javascript
// Get public URL
const { data } = supabase.storage
  .from('attachments')
  .getPublicUrl(filePath);

// Or create signed URL (temporary access)
const { data, error } = await supabase.storage
  .from('attachments')
  .createSignedUrl(filePath, 3600); // 1 hour

// Download file
const { data, error } = await supabase.storage
  .from('attachments')
  .download(filePath);
```

---

## Search & Filtering

### Full-Text Search

```javascript
// Search contacts by name
const { data } = await supabase
  .from('contacts')
  .select('*')
  .textSearch('fts_column', searchTerm, {
    type: 'websearch',
    config: 'english'
  });

// Create full-text search column
ALTER TABLE contacts ADD COLUMN fts_column tsvector
  GENERATED ALWAYS AS (
    to_tsvector('english', first_name || ' ' || last_name || ' ' || COALESCE(email, ''))
  ) STORED;

CREATE INDEX idx_contacts_fts ON contacts USING gin(fts_column);
```

### Advanced Filtering

```javascript
// Multiple filters
const { data } = await supabase
  .from('contacts')
  .select('*, company:companies(name)')
  .eq('company_id', companyId)
  .ilike('job_title', '%manager%')
  .not('email', 'is', null)
  .order('last_name', { ascending: true });

// Filter operators:
// .eq() - equals
// .neq() - not equals
// .gt() - greater than
// .gte() - greater than or equal
// .lt() - less than
// .lte() - less than or equal
// .like() - pattern match (case-sensitive)
// .ilike() - pattern match (case-insensitive)
// .is() - check for null
// .in() - match any in array
// .contains() - array/range contains
// .textSearch() - full-text search
```

---

## Analytics & Reporting

### Dashboard Queries

```javascript
// Contacts added per month (last 6 months)
const sixMonthsAgo = new Date();
sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

const { data } = await supabase.rpc('contacts_by_month', {
  user_id: userId,
  start_date: sixMonthsAgo.toISOString()
});

// PostgreSQL function
CREATE OR REPLACE FUNCTION contacts_by_month(user_id UUID, start_date TIMESTAMPTZ)
RETURNS TABLE (month TEXT, count BIGINT) AS $$
  SELECT
    TO_CHAR(created_at, 'YYYY-MM') as month,
    COUNT(*) as count
  FROM contacts
  WHERE created_by_id = user_id
    AND created_at >= start_date
  GROUP BY TO_CHAR(created_at, 'YYYY-MM')
  ORDER BY month;
$$ LANGUAGE SQL STABLE;
```

### Export Data

```javascript
// Export all contacts to CSV
async function exportContacts(userId) {
  const { data } = await supabase
    .from('contacts')
    .select('first_name, last_name, email, phone, job_title, company:companies(name)')
    .eq('created_by_id', userId);

  const csv = [
    ['First Name', 'Last Name', 'Email', 'Phone', 'Job Title', 'Company'],
    ...data.map(c => [
      c.first_name,
      c.last_name,
      c.email || '',
      c.phone || '',
      c.job_title || '',
      c.company?.name || ''
    ])
  ].map(row => row.join(',')).join('\n');

  return csv;
}
```

---

*Document Version: 1.0*
*Last Updated: January 2026*
*Backend: Supabase*
