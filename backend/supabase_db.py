"""
Supabase Database Client Module
Provides database operations for the Emergency Response API.
"""

import os
from dotenv import load_dotenv
from pathlib import Path
from supabase import create_client, Client
from typing import Optional, List, Dict, Any

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Supabase connection settings
SUPABASE_URL = os.environ.get('SUPABASE_URL')
SUPABASE_ANON_KEY = os.environ.get('SUPABASE_ANON_KEY')
SUPABASE_SERVICE_ROLE_KEY = os.environ.get('SUPABASE_SERVICE_ROLE_KEY')

# Global client instance
_supabase_client: Optional[Client] = None

def get_supabase() -> Client:
    """Get or create Supabase client instance."""
    global _supabase_client
    if _supabase_client is None:
        # Use service role key for backend operations (bypasses RLS)
        _supabase_client = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
    return _supabase_client

def close_supabase():
    """Close Supabase client connection."""
    global _supabase_client
    _supabase_client = None

# ============ Status Checks Operations ============

async def create_status_check(data: Dict[str, Any]) -> Dict[str, Any]:
    """Create a new status check record."""
    supabase = get_supabase()
    result = supabase.table('status_checks').insert(data).execute()
    return result.data[0] if result.data else None

async def get_all_status_checks(limit: int = 1000) -> List[Dict[str, Any]]:
    """Get all status check records."""
    supabase = get_supabase()
    result = supabase.table('status_checks').select('*').limit(limit).execute()
    return result.data or []

# ============ Users Operations ============

async def create_user(data: Dict[str, Any]) -> Dict[str, Any]:
    """Create a new user."""
    supabase = get_supabase()
    result = supabase.table('users').insert(data).execute()
    return result.data[0] if result.data else None

async def get_user_by_username(username: str) -> Optional[Dict[str, Any]]:
    """Get a user by username."""
    supabase = get_supabase()
    result = supabase.table('users').select('*').eq('username', username).execute()
    return result.data[0] if result.data else None

async def get_user_by_id(user_id: str) -> Optional[Dict[str, Any]]:
    """Get a user by ID."""
    supabase = get_supabase()
    result = supabase.table('users').select('*').eq('id', user_id).execute()
    return result.data[0] if result.data else None

async def get_all_users(limit: int = 100) -> List[Dict[str, Any]]:
    """Get all users."""
    supabase = get_supabase()
    result = supabase.table('users').select('*').limit(limit).order('created_at', desc=True).execute()
    return result.data or []

async def update_user(user_id: str, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """Update a user."""
    supabase = get_supabase()
    result = supabase.table('users').update(data).eq('id', user_id).execute()
    return result.data[0] if result.data else None

async def delete_user(user_id: str) -> bool:
    """Delete a user."""
    supabase = get_supabase()
    result = supabase.table('users').delete().eq('id', user_id).execute()
    return len(result.data) > 0 if result.data else False

# ============ Incident Reports Operations ============

async def create_incident_report(data: Dict[str, Any]) -> Dict[str, Any]:
    """Create a new incident report."""
    supabase = get_supabase()
    result = supabase.table('incident_reports').insert(data).execute()
    return result.data[0] if result.data else None

async def get_incident_reports(
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    priority: Optional[str] = None
) -> List[Dict[str, Any]]:
    """Get incident reports with optional filtering."""
    supabase = get_supabase()
    query = supabase.table('incident_reports').select('*')
    
    if status:
        query = query.eq('status', status)
    if priority:
        query = query.eq('priority', priority)
    
    # Apply pagination
    query = query.range(skip, skip + limit - 1)
    query = query.order('created_at', desc=True)
    
    result = query.execute()
    return result.data or []

async def get_incident_report_by_id(report_id: str) -> Optional[Dict[str, Any]]:
    """Get a specific incident report by ID."""
    supabase = get_supabase()
    result = supabase.table('incident_reports').select('*').eq('id', report_id).execute()
    return result.data[0] if result.data else None

async def update_incident_report(report_id: str, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """Update an incident report."""
    supabase = get_supabase()
    result = supabase.table('incident_reports').update(data).eq('id', report_id).execute()
    return result.data[0] if result.data else None

async def delete_incident_report(report_id: str) -> bool:
    """Delete an incident report."""
    supabase = get_supabase()
    result = supabase.table('incident_reports').delete().eq('id', report_id).execute()
    return len(result.data) > 0 if result.data else False

async def get_incident_reports_by_user(full_name: str) -> List[Dict[str, Any]]:
    """Get all incident reports for a specific user."""
    supabase = get_supabase()
    result = supabase.table('incident_reports').select('*').eq('full_name', full_name).execute()
    return result.data or []

# ============ Health Check ============

async def check_database_health() -> bool:
    """Check if database connection is healthy."""
    try:
        supabase = get_supabase()
        # Try a simple query
        supabase.table('status_checks').select('id').limit(1).execute()
        return True
    except Exception:
        return False
