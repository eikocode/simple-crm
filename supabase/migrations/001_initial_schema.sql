-- Simple CRM Database Schema for Supabase
-- Run this in the Supabase SQL Editor to set up the database

-- ============================================
-- EXTENSIONS
-- ============================================

-- Enable UUID extension (usually enabled by default in Supabase)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLES
-- ============================================

-- Profiles table (extends Supabase auth.users)
-- This stores additional user information beyond what auth.users provides
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Companies table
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

-- Contacts table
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

-- Interaction type enum
CREATE TYPE interaction_type AS ENUM ('CALL', 'EMAIL', 'MEETING', 'NOTE');

-- Interactions table
CREATE TABLE interactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type interaction_type NOT NULL,
  description TEXT NOT NULL,
  date TIMESTAMPTZ NOT NULL,
  contact_id UUID REFERENCES contacts(id) ON DELETE CASCADE,
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  created_by_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),

  -- Ensure at least one of contact_id or company_id is set
  CONSTRAINT interaction_has_target CHECK (contact_id IS NOT NULL OR company_id IS NOT NULL)
);

-- ============================================
-- INDEXES
-- ============================================

-- Performance indexes for common queries
CREATE INDEX idx_companies_created_by ON companies(created_by_id);
CREATE INDEX idx_contacts_created_by ON contacts(created_by_id);
CREATE INDEX idx_contacts_company ON contacts(company_id);
CREATE INDEX idx_interactions_created_by ON interactions(created_by_id);
CREATE INDEX idx_interactions_contact ON interactions(contact_id);
CREATE INDEX idx_interactions_company ON interactions(company_id);
CREATE INDEX idx_interactions_date ON interactions(date DESC);

-- ============================================
-- TRIGGERS FOR updated_at
-- ============================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers to tables
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_companies_updated_at
  BEFORE UPDATE ON companies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contacts_updated_at
  BEFORE UPDATE ON contacts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- AUTO-CREATE PROFILE ON USER SIGNUP
-- ============================================

-- Function to automatically create a profile when a user signs up
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile when user signs up via Supabase Auth
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE interactions ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------
-- PROFILES POLICIES
-- ----------------------------------------

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ----------------------------------------
-- COMPANIES POLICIES
-- ----------------------------------------

-- Users can only view their own companies
CREATE POLICY "Users can view own companies"
  ON companies FOR SELECT
  USING (auth.uid() = created_by_id);

-- Users can create companies (automatically assigned to them)
CREATE POLICY "Users can create companies"
  ON companies FOR INSERT
  WITH CHECK (auth.uid() = created_by_id);

-- Users can update their own companies
CREATE POLICY "Users can update own companies"
  ON companies FOR UPDATE
  USING (auth.uid() = created_by_id)
  WITH CHECK (auth.uid() = created_by_id);

-- Users can delete their own companies
CREATE POLICY "Users can delete own companies"
  ON companies FOR DELETE
  USING (auth.uid() = created_by_id);

-- ----------------------------------------
-- CONTACTS POLICIES
-- ----------------------------------------

-- Users can only view their own contacts
CREATE POLICY "Users can view own contacts"
  ON contacts FOR SELECT
  USING (auth.uid() = created_by_id);

-- Users can create contacts
CREATE POLICY "Users can create contacts"
  ON contacts FOR INSERT
  WITH CHECK (auth.uid() = created_by_id);

-- Users can update their own contacts
CREATE POLICY "Users can update own contacts"
  ON contacts FOR UPDATE
  USING (auth.uid() = created_by_id)
  WITH CHECK (auth.uid() = created_by_id);

-- Users can delete their own contacts
CREATE POLICY "Users can delete own contacts"
  ON contacts FOR DELETE
  USING (auth.uid() = created_by_id);

-- ----------------------------------------
-- INTERACTIONS POLICIES
-- ----------------------------------------

-- Users can only view their own interactions
CREATE POLICY "Users can view own interactions"
  ON interactions FOR SELECT
  USING (auth.uid() = created_by_id);

-- Users can create interactions
CREATE POLICY "Users can create interactions"
  ON interactions FOR INSERT
  WITH CHECK (auth.uid() = created_by_id);

-- Users can delete their own interactions
CREATE POLICY "Users can delete own interactions"
  ON interactions FOR DELETE
  USING (auth.uid() = created_by_id);

-- ============================================
-- HELPER FUNCTIONS FOR CROSS-TABLE VALIDATION
-- ============================================

-- Function to verify company ownership (for contact creation with company)
CREATE OR REPLACE FUNCTION verify_company_ownership(company_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  IF company_uuid IS NULL THEN
    RETURN TRUE;
  END IF;
  RETURN EXISTS (
    SELECT 1 FROM companies
    WHERE id = company_uuid AND created_by_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to verify contact ownership (for interaction creation)
CREATE OR REPLACE FUNCTION verify_contact_ownership(contact_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  IF contact_uuid IS NULL THEN
    RETURN TRUE;
  END IF;
  RETURN EXISTS (
    SELECT 1 FROM contacts
    WHERE id = contact_uuid AND created_by_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
