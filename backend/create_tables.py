"""
Script to create Supabase tables programmatically.
"""

import os
from dotenv import load_dotenv
from pathlib import Path
from supabase import create_client, Client

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

SUPABASE_URL = os.environ.get('SUPABASE_URL')
SUPABASE_SERVICE_ROLE_KEY = os.environ.get('SUPABASE_SERVICE_ROLE_KEY')

def get_supabase_client() -> Client:
    """Get Supabase client with service role key for admin operations."""
    return create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

def create_tables():
    """
    Create tables in Supabase by executing SQL through the PostgREST API.
    
    Note: Supabase Python SDK doesn't directly support DDL operations.
    Tables should be created through Supabase Dashboard SQL Editor.
    
    Here's the SQL to run:
    """
    
    sql_script = """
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
    """
    
    print("="*60)
    print("SQL SCRIPT TO CREATE TABLES IN SUPABASE")
    print("="*60)
    print("\nPlease copy and run the following SQL in Supabase SQL Editor:")
    print("(Dashboard -> SQL Editor -> New query)")
    print("\n" + sql_script)
    print("\n" + "="*60)
    
    # Try to verify if tables exist
    try:
        supabase = get_supabase_client()
        
        # Check if tables exist by trying to query them
        tables = ['users', 'status_checks', 'incident_reports']
        existing_tables = []
        
        for table in tables:
            try:
                result = supabase.table(table).select('*').limit(1).execute()
                existing_tables.append(table)
                print(f"✓ Table '{table}' exists")
            except Exception as e:
                print(f"✗ Table '{table}' does not exist or has issues: {str(e)[:100]}")
        
        if len(existing_tables) == len(tables):
            print(f"\n✓ All {len(tables)} tables exist and are accessible!")
        else:
            print(f"\n⚠ Only {len(existing_tables)}/{len(tables)} tables exist.")
            print("Please run the SQL script above in Supabase SQL Editor.")
            
    except Exception as e:
        print(f"\nError checking tables: {e}")

if __name__ == "__main__":
    create_tables()
