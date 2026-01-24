# Supabase Setup Guide

Complete guide for setting up Supabase as the backend for Simple CRM.

## Table of Contents

1. [Initial Setup](#initial-setup)
2. [Database Configuration](#database-configuration)
3. [Authentication Configuration](#authentication-configuration)
4. [Row Level Security Setup](#row-level-security-setup)
5. [API Configuration](#api-configuration)
6. [Environment Variables](#environment-variables)
7. [Testing the Setup](#testing-the-setup)
8. [Troubleshooting](#troubleshooting)

---

## Initial Setup

### Step 1: Create Supabase Account

1. Go to [supabase.com](https://supabase.com)
2. Click **Start your project**
3. Sign up with GitHub, Google, or email
4. Verify your email address

### Step 2: Create New Project

1. Click **New Project** in the dashboard
2. Fill in project details:
   - **Name**: `simple-crm-dev` (or your preferred name)
   - **Database Password**: Generate a strong password (save this!)
   - **Region**: Choose closest to your users
     - US East (North Virginia) - `us-east-1`
     - EU West (Ireland) - `eu-west-1`
     - Asia Pacific (Singapore) - `ap-southeast-1`
   - **Pricing Plan**: Free (for development)

3. Click **Create new project**
4. Wait 2-3 minutes for provisioning

### Step 3: Get Project Credentials

Once provisioning is complete:

1. Go to **Settings** → **API**
2. Copy and save:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: `eyJhbGc...` (safe for client-side)
   - **service_role key**: `eyJhbGc...` (NEVER expose to client!)

---

## Database Configuration

### Step 1: Run Initial Migration

1. Go to **SQL Editor** in the Supabase dashboard
2. Click **New query**
3. Copy the contents of `/supabase/migrations/001_initial_schema.sql`
4. Paste into the SQL editor
5. Click **Run** (or press `Ctrl/Cmd + Enter`)

This creates:
- `profiles` table
- `companies` table
- `contacts` table
- `interactions` table
- All necessary indexes
- Row Level Security policies
- Database functions and triggers

### Step 2: Verify Tables Created

1. Go to **Table Editor**
2. You should see 4 tables:
   - profiles
   - companies
   - contacts
   - interactions

3. Click on each table to verify columns

### Step 3: Enable UUID Extension

This should already be enabled, but verify:

```sql
-- Run in SQL Editor
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

### Step 4: Verify Indexes

```sql
-- Run in SQL Editor to check indexes
SELECT
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;
```

Expected indexes:
- `idx_contacts_created_by`
- `idx_contacts_company`
- `idx_contacts_email`
- `idx_companies_created_by`
- `idx_interactions_contact`
- `idx_interactions_company`
- And more...

---

## Authentication Configuration

### Step 1: Configure Auth Settings

1. Go to **Authentication** → **Settings**
2. Configure the following:

#### Site URL
```
http://localhost:5173
```
(Change to your production URL when deploying)

#### Redirect URLs
Add these URLs (one per line):
```
http://localhost:5173/**
https://your-domain.com/**
```

#### Email Settings

- **Enable Email Confirmations**: OFF (for development), ON (for production)
- **Enable Email Change Confirmations**: ON
- **Secure Email Change**: ON

#### Password Requirements

- **Minimum Password Length**: 8
- **Required Characters**: Leave default (letters and numbers)

#### Auth Providers

For now, only **Email** should be enabled.

Later, you can enable:
- Google OAuth
- GitHub OAuth
- Others as needed

### Step 2: Configure Email Templates

1. Go to **Authentication** → **Email Templates**
2. Customize templates (optional):
   - Confirm signup
   - Magic Link
   - Change Email Address
   - Reset Password

### Step 3: Test User Registration

1. Go to **SQL Editor** and run:

```sql
-- Check if auth trigger creates profile automatically
SELECT * FROM auth.users;
SELECT * FROM public.profiles;
```

---

## Row Level Security Setup

### Step 1: Verify RLS is Enabled

1. Go to **SQL Editor**
2. Run:

```sql
-- Check which tables have RLS enabled
SELECT
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables
WHERE schemaname = 'public';
```

All tables should have `rowsecurity = true`

### Step 2: Verify Policies

```sql
-- List all RLS policies
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

Expected policies for each table:
- `{table}_select_policy` or similar for SELECT
- `{table}_insert_policy` for INSERT
- `{table}_update_policy` for UPDATE
- `{table}_delete_policy` for DELETE

### Step 3: Test RLS Policies

1. Go to **Table Editor** → **contacts**
2. Try to insert a row manually
3. It should fail unless you use the correct user ID

Or test with SQL:

```sql
-- This should return empty (no user context)
SELECT * FROM contacts;

-- Simulate a user query
SET request.jwt.claims = '{"sub": "some-uuid"}';
SELECT * FROM contacts;  -- Should only show that user's contacts
```

---

## API Configuration

### Step 1: Configure API Settings

1. Go to **Settings** → **API**
2. Note your **API URL**: `https://xxxxx.supabase.co/rest/v1/`

### Step 2: Test API with curl

```bash
# Get API credentials
SUPABASE_URL="https://xxxxx.supabase.co"
ANON_KEY="your-anon-key"

# Test auth endpoint
curl -X POST "${SUPABASE_URL}/auth/v1/signup" \
  -H "apikey: ${ANON_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "testpassword123",
    "data": {
      "name": "Test User"
    }
  }'
```

### Step 3: Configure CORS (if needed)

Supabase handles CORS automatically, but you can add custom headers:

1. Go to **Settings** → **API**
2. Scroll to **Additional Configuration**
3. Add custom headers if needed

---

## Environment Variables

### Step 1: Create Environment File

Create `.env.local` in your `client/` directory:

```bash
cd client
cp ../.env.example .env.local
```

### Step 2: Add Credentials

Edit `.env.local`:

```bash
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Important Notes:**
- ✅ Use the `anon` public key (safe for frontend)
- ❌ NEVER use the `service_role` key in frontend
- ✅ Add `.env.local` to `.gitignore`
- ❌ NEVER commit credentials to git

### Step 3: Verify Environment Variables

Create a test file:

```javascript
// client/src/test-env.js
console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('Has API Key:', !!import.meta.env.VITE_SUPABASE_ANON_KEY);
```

Start dev server and check console:

```bash
npm run dev
```

---

## Testing the Setup

### Step 1: Test Authentication

```javascript
// In browser console or test file
import { supabase } from './lib/supabase';

// Test signup
const { data, error } = await supabase.auth.signUp({
  email: 'test@example.com',
  password: 'testpass123',
  options: {
    data: { name: 'Test User' }
  }
});

console.log('Signup result:', data, error);
```

Expected: User created, profile auto-created via trigger

### Step 2: Test Database Operations

```javascript
// Login first
const { data: { session } } = await supabase.auth.signInWithPassword({
  email: 'test@example.com',
  password: 'testpass123'
});

// Create a company
const { data: company, error: companyError } = await supabase
  .from('companies')
  .insert({
    name: 'Test Company',
    industry: 'Technology',
    created_by_id: session.user.id
  })
  .select()
  .single();

console.log('Company created:', company);

// Create a contact
const { data: contact, error: contactError } = await supabase
  .from('contacts')
  .insert({
    first_name: 'John',
    last_name: 'Doe',
    email: 'john@test.com',
    company_id: company.id,
    created_by_id: session.user.id
  })
  .select()
  .single();

console.log('Contact created:', contact);

// Fetch contacts
const { data: contacts } = await supabase
  .from('contacts')
  .select('*, company:companies(name)');

console.log('All contacts:', contacts);
```

### Step 3: Test RLS

```javascript
// Login as different user
const { data: { session: session2 } } = await supabase.auth.signUp({
  email: 'user2@example.com',
  password: 'testpass123'
});

// Try to fetch contacts - should be empty
const { data: contacts2 } = await supabase
  .from('contacts')
  .select('*');

console.log('User 2 contacts:', contacts2); // Should be []
```

### Step 4: Monitor Queries

1. Go to **Database** → **Query Performance**
2. Run some operations in your app
3. Check slow queries and optimization opportunities

---

## Troubleshooting

### Issue: "Invalid API key"

**Cause**: Wrong API key or URL

**Solution**:
1. Go to **Settings** → **API** in Supabase dashboard
2. Copy the correct **Project URL** and **anon key**
3. Update `.env.local`
4. Restart dev server: `npm run dev`

### Issue: "relation 'contacts' does not exist"

**Cause**: Migration not run

**Solution**:
1. Go to **SQL Editor** in Supabase dashboard
2. Run the migration: `supabase/migrations/001_initial_schema.sql`
3. Verify tables exist in **Table Editor**

### Issue: "new row violates row-level security policy"

**Cause**: RLS policy blocking insert

**Solution**:
1. Ensure you're authenticated:
   ```javascript
   const { data: { user } } = await supabase.auth.getUser();
   console.log('Current user:', user);
   ```

2. Ensure `created_by_id` matches `auth.uid()`:
   ```javascript
   await supabase.from('contacts').insert({
     ...data,
     created_by_id: user.id  // Must match authenticated user
   });
   ```

3. Check RLS policies in **Authentication** → **Policies**

### Issue: "JWT expired"

**Cause**: Session expired (default 1 hour)

**Solution**:
Supabase client auto-refreshes. If not working:

```javascript
// Force refresh
const { data, error } = await supabase.auth.refreshSession();

// Or re-authenticate
const { data } = await supabase.auth.signInWithPassword({
  email, password
});
```

### Issue: CORS errors

**Cause**: Wrong URL or API configuration

**Solution**:
1. Ensure `VITE_SUPABASE_URL` uses `https://` (not `http://`)
2. URL should be: `https://your-project-id.supabase.co`
3. No trailing slash

### Issue: "Cannot read properties of null"

**Cause**: User not authenticated

**Solution**:
```javascript
// Check auth state before operations
const { data: { session } } = await supabase.auth.getSession();

if (!session) {
  console.error('User not authenticated');
  // Redirect to login
  return;
}

// Now safe to make authenticated requests
```

### Issue: Slow queries

**Solution**:
1. Go to **Database** → **Query Performance**
2. Identify slow queries
3. Add missing indexes:
   ```sql
   CREATE INDEX idx_name ON table_name(column_name);
   ```
4. Use `.select()` with specific columns, not `*`
5. Use pagination with `.range()`

---

## Next Steps

After completing setup:

1. ✅ **Development**: Start building your app
   ```bash
   cd client
   npm run dev
   ```

2. ✅ **Staging**: Create a separate Supabase project for staging
   - Name: `simple-crm-staging`
   - Run same migrations
   - Use different environment variables

3. ✅ **Production**: Create production Supabase project
   - Name: `simple-crm-production`
   - Enable email confirmations
   - Enable point-in-time recovery (Pro plan)
   - Set up monitoring and alerts

4. ✅ **Monitoring**: Configure alerts in Supabase dashboard
   - Database size alerts
   - High error rate alerts
   - Performance degradation alerts

5. ✅ **Backups**: Verify automated backups
   - Go to **Settings** → **Database**
   - Check backup schedule
   - Test restore process

---

## Additional Resources

- **Supabase Documentation**: https://supabase.com/docs
- **JavaScript Client Docs**: https://supabase.com/docs/reference/javascript
- **PostgreSQL Docs**: https://www.postgresql.org/docs/
- **PostgREST API Docs**: https://postgrest.org/
- **Community Discord**: https://discord.supabase.com

---

*Last Updated: January 2026*
*Supabase Version: Latest*
