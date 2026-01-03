from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import os
import uuid
from dotenv import load_dotenv
from pathlib import Path

# Import Supabase database operations
from supabase_db import (
    create_user,
    get_user_by_username,
    create_incident_report,
    get_incident_reports,
    get_incident_report_by_id,
    update_incident_report,
    delete_incident_report,
    get_incident_reports_by_user
)

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Security setup
security = HTTPBearer()
SECRET_KEY = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Authentication Models
class UserCreate(BaseModel):
    username: str
    password: str
    email: Optional[str] = None
    role: str = "user"  # user, admin, responder

class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# User Model
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    email: Optional[str] = None
    hashed_password: str
    role: str = "user"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Incident Report Models (enhanced)
class LocationData(BaseModel):
    lat: Optional[float] = None
    lon: Optional[float] = None

class IncidentReport(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    incidentType: str
    fullName: str
    phoneNumber: Optional[str] = ""
    description: str
    images: List[str] = []
    location: Optional[LocationData] = None
    address: Optional[str] = ""
    timestamp: str
    status: str = "submitted"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    assigned_to: Optional[str] = None
    priority: str = "medium"  # low, medium, high, critical

class IncidentReportCreate(BaseModel):
    incidentType: str
    fullName: str
    phoneNumber: Optional[str] = ""
    description: str
    images: List[str] = []
    location: Optional[LocationData] = None
    address: Optional[str] = ""
    timestamp: str
    status: str = "submitted"
    priority: str = "medium"

class IncidentReportUpdate(BaseModel):
    status: Optional[str] = None
    assigned_to: Optional[str] = None
    priority: Optional[str] = None
    notes: Optional[str] = None

# Authentication Functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
        token_data = TokenData(username=username)
    except jwt.PyJWTError:
        raise credentials_exception
    
    user = await get_user_by_username(token_data.username)
    if user is None:
        raise credentials_exception
    return user

# Helper function to convert DB record to IncidentReport
def db_to_incident_report(record: Dict[str, Any]) -> IncidentReport:
    """Convert a database record to IncidentReport model."""
    location = None
    if record.get('location_lat') is not None and record.get('location_lon') is not None:
        location = LocationData(lat=record['location_lat'], lon=record['location_lon'])
    
    created_at = record.get('created_at')
    if isinstance(created_at, str):
        created_at = datetime.fromisoformat(created_at.replace('Z', '+00:00'))
    
    return IncidentReport(
        id=record['id'],
        incidentType=record.get('incident_type', ''),
        fullName=record.get('full_name', ''),
        phoneNumber=record.get('phone_number', ''),
        description=record.get('description', ''),
        images=record.get('images', []),
        location=location,
        address=record.get('address', ''),
        timestamp=record.get('timestamp', ''),
        status=record.get('status', 'submitted'),
        created_at=created_at,
        assigned_to=record.get('assigned_to'),
        priority=record.get('priority', 'medium')
    )

# Helper function to convert IncidentReportCreate to DB format
def incident_report_to_db(report: IncidentReportCreate, report_id: str = None) -> Dict[str, Any]:
    """Convert IncidentReportCreate to database format."""
    data = {
        "id": report_id or str(uuid.uuid4()),
        "incident_type": report.incidentType,
        "full_name": report.fullName,
        "phone_number": report.phoneNumber or '',
        "description": report.description,
        "images": report.images,
        "address": report.address or '',
        "timestamp": report.timestamp,
        "status": report.status,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "priority": report.priority
    }
    
    if report.location:
        data["location_lat"] = report.location.lat
        data["location_lon"] = report.location.lon
    
    return data

# Authentication Router
auth_router = APIRouter()

@auth_router.post("/register", response_model=Dict[str, Any])
async def register_user(user: UserCreate):
    # Check if user already exists
    existing_user = await get_user_by_username(user.username)
    if existing_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    # Create new user
    hashed_password = hash_password(user.password)
    user_dict = {
        "id": str(uuid.uuid4()),
        "username": user.username,
        "email": user.email,
        "hashed_password": hashed_password,
        "role": user.role,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await create_user(user_dict)
    return {"message": "User registered successfully"}

@auth_router.post("/login")
async def login_user(user: UserLogin):
    db_user = await get_user_by_username(user.username)
    if not db_user or not verify_password(user.password, db_user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": db_user["username"], "role": db_user.get("role", "user")}, expires_delta=access_token_expires
    )
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "user": {
            "username": db_user["username"],
            "email": db_user.get("email"),
            "role": db_user.get("role", "user")
        }
    }

@auth_router.get("/me")
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    """Get current user information"""
    return {
        "username": current_user["username"],
        "email": current_user.get("email"),
        "role": current_user.get("role", "user"),
        "id": current_user.get("id")
    }

# Incident Reports Router
incident_router = APIRouter()

@incident_router.post("/", response_model=IncidentReport)
async def create_incident_report_endpoint(
    report: IncidentReportCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new incident report"""
    report_id = str(uuid.uuid4())
    report_dict = incident_report_to_db(report, report_id)
    
    created_report = await create_incident_report(report_dict)
    
    if not created_report:
        raise HTTPException(status_code=500, detail="Failed to create report")
    
    return db_to_incident_report(created_report)

@incident_router.get("/", response_model=List[IncidentReport])
async def get_incident_reports_endpoint(
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    """Get all incident reports with optional filtering"""
    reports = await get_incident_reports(skip=skip, limit=limit, status=status, priority=priority)
    
    return [db_to_incident_report(report) for report in reports]

@incident_router.get("/{report_id}", response_model=IncidentReport)
async def get_incident_report_endpoint(
    report_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get a specific incident report by ID"""
    report = await get_incident_report_by_id(report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    
    return db_to_incident_report(report)

@incident_router.put("/{report_id}", response_model=IncidentReport)
async def update_incident_report_endpoint(
    report_id: str,
    report_update: IncidentReportUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update an incident report (for responders and admins)"""
    # Check if user has permission to update
    if current_user["role"] not in ["admin", "responder"]:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    update_data = {k: v for k, v in report_update.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No valid fields to update")
    
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    update_data["updated_by"] = current_user["username"]
    
    updated_report = await update_incident_report(report_id, update_data)
    
    if not updated_report:
        raise HTTPException(status_code=404, detail="Report not found or no changes made")
    
    return db_to_incident_report(updated_report)

@incident_router.delete("/{report_id}")
async def delete_incident_report_endpoint(
    report_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete an incident report (for admins only)"""
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin privileges required")
    
    deleted = await delete_incident_report(report_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Report not found")
    
    return {"message": "Report deleted successfully"}

@incident_router.get("/user/{user_id}", response_model=List[IncidentReport])
async def get_user_reports_endpoint(
    user_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get all reports for a specific user"""
    # Users can only see their own reports, admins can see all
    if current_user["role"] != "admin" and current_user["username"] != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    reports = await get_incident_reports_by_user(user_id)
    
    return [db_to_incident_report(report) for report in reports]

# Admin User Management Router
admin_router = APIRouter()

class UserUpdate(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

class UserResponse(BaseModel):
    id: str
    username: str
    email: Optional[str]
    role: str
    created_at: str

@admin_router.get("/users", response_model=List[UserResponse])
async def get_all_users_endpoint(
    current_user: dict = Depends(get_current_user)
):
    """Get all users (Admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin privileges required")
    
    from supabase_db import get_all_users
    users = await get_all_users()
    
    return [
        UserResponse(
            id=user["id"],
            username=user["username"],
            email=user.get("email"),
            role=user.get("role", "user"),
            created_at=user.get("created_at", "")
        )
        for user in users
    ]

@admin_router.put("/users/{user_id}", response_model=UserResponse)
async def update_user_endpoint(
    user_id: str,
    user_update: UserUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update user (Admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin privileges required")
    
    from supabase_db import update_user, get_user_by_id
    
    update_data = {k: v for k, v in user_update.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No valid fields to update")
    
    updated_user = await update_user(user_id, update_data)
    
    if not updated_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return UserResponse(
        id=updated_user["id"],
        username=updated_user["username"],
        email=updated_user.get("email"),
        role=updated_user.get("role", "user"),
        created_at=updated_user.get("created_at", "")
    )

@admin_router.delete("/users/{user_id}")
async def delete_user_endpoint(
    user_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete user (Admin only)"""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin privileges required")
    
    # Prevent admin from deleting themselves
    if current_user.get("id") == user_id:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
    
    from supabase_db import delete_user
    deleted = await delete_user(user_id)
    
    if not deleted:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {"message": "User deleted successfully"}

# Include routers in main app
def include_auth_routes(app):
    app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])
    app.include_router(admin_router, prefix="/api/admin", tags=["Admin"])

def include_incident_routes(app):
    app.include_router(incident_router, prefix="/api/incidents", tags=["Incident Reports"])
