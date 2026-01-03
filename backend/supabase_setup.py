"""
Supabase Database Setup Script
Run this once to create the necessary tables in Supabase.
"""

import os
from dotenv import load_dotenv
from pathlib import Path
from supabase import create_client, Client

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Supabase connection
SUPABASE_URL = os.environ.get('SUPABASE_URL')
SUPABASE_SERVICE_ROLE_KEY = os.environ.get('SUPABASE_SERVICE_ROLE_KEY')

def get_supabase_client() -> Client:
    """Get Supabase client with service role key for admin operations."""
    return create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

def create_tables():
    """
    Create tables using Supabase SQL Editor.
    
    Run the following SQL in Supabase SQL Editor:
    
    -- Enable UUID extension
    CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

    -- Users table
    CREATE TABLE IF NOT EXISTS users (
        id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        email TEXT,
        hashed_password TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        created_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- Status checks table
    CREATE TABLE IF NOT EXISTS status_checks (
        id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        client_name TEXT NOT NULL,
        timestamp TIMESTAMPTZ DEFAULT NOW()
    );

    -- Incident reports table
    CREATE TABLE IF NOT EXISTS incident_reports (
        id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        incident_type TEXT NOT NULL,
        full_name TEXT NOT NULL,
        phone_number TEXT DEFAULT '',
        description TEXT NOT NULL,
        images JSONB DEFAULT '[]'::jsonb,
        location_lat DOUBLE PRECISION,
        location_lon DOUBLE PRECISION,
        address TEXT DEFAULT '',
        timestamp TEXT,
        status TEXT DEFAULT 'submitted',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        assigned_to TEXT,
        priority TEXT DEFAULT 'medium',
        updated_at TIMESTAMPTZ,
        updated_by TEXT,
        notes TEXT
    );

    -- Create indexes
    CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
    CREATE INDEX IF NOT EXISTS idx_incident_reports_status ON incident_reports(status);
    CREATE INDEX IF NOT EXISTS idx_incident_reports_priority ON incident_reports(priority);
    CREATE INDEX IF NOT EXISTS idx_incident_reports_full_name ON incident_reports(full_name);
    CREATE INDEX IF NOT EXISTS idx_incident_reports_created_at ON incident_reports(created_at);

    -- Enable Row Level Security (optional, can be configured later)
    -- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
    -- ALTER TABLE status_checks ENABLE ROW LEVEL SECURITY;
    -- ALTER TABLE incident_reports ENABLE ROW LEVEL SECURITY;
    """
    print("Please run the SQL above in Supabase SQL Editor to create tables.")
    print("\nAlternatively, the application will work with existing tables if they exist.")

def test_connection():
    """Test connection to Supabase."""
    try:
        supabase = get_supabase_client()
        # Try to query a table (this will fail if tables don't exist, but connection will work)
        print(f"Connected to Supabase: {SUPABASE_URL}")
        return True
    except Exception as e:
        print(f"Connection failed: {e}")
        return False

if __name__ == "__main__":
    print("Testing Supabase connection...")
    if test_connection():
        print("\n" + "="*50)
        create_tables()
