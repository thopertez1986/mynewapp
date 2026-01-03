from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.responses import PlainTextResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from contextlib import asynccontextmanager

# Import authentication and incident management
from auth import include_auth_routes, include_incident_routes

# Import logging and monitoring
from logging_config import (
    setup_logging,
    setup_sentry,
    RequestLoggingMiddleware,
    PerformanceMonitoringMiddleware,
    get_metrics,
    lifespan as monitoring_lifespan,
    logger,
    CONTENT_TYPE_LATEST
)

# Import Supabase database operations
from supabase_db import (
    create_status_check,
    get_all_status_checks,
    check_database_health,
    close_supabase
)


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Setup logging and monitoring
setup_logging()
setup_sentry()

# Create the main app with lifespan
app = FastAPI(
    title="Emergency Response API",
    description="API for emergency incident reporting and management",
    version="1.0.0",
    lifespan=monitoring_lifespan
)

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Incident Report Models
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

@asynccontextmanager
async def app_lifespan(app):
    # Startup: Nothing needed for Supabase (tables created via SQL)
    logger.info("Application starting up with Supabase database")
    # Run monitoring lifespan
    async with monitoring_lifespan(app):
        yield
    # Shutdown: Close Supabase connection
    close_supabase()
    logger.info("Application shut down")

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check_endpoint(input: StatusCheckCreate):
    status_obj = StatusCheck(client_name=input.client_name)
    
    # Prepare data for Supabase
    doc = {
        "id": status_obj.id,
        "client_name": status_obj.client_name,
        "timestamp": status_obj.timestamp.isoformat()
    }
    
    await create_status_check(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await get_all_status_checks()
    
    # Convert ISO string timestamps back to datetime objects
    result = []
    for check in status_checks:
        result.append(StatusCheck(
            id=check['id'],
            client_name=check['client_name'],
            timestamp=datetime.fromisoformat(check['timestamp'].replace('Z', '+00:00')) if isinstance(check['timestamp'], str) else check['timestamp']
        ))
    
    return result

@api_router.get("/health")
async def health_check():
    """Enhanced health check endpoint with system metrics."""
    try:
        # Check database connection
        db_healthy = await check_database_health()
        db_status = "healthy" if db_healthy else "unhealthy"
    except Exception as e:
        logger.error(f"Database health check failed: {e}")
        db_status = "unhealthy"

    import psutil
    health_data = {
        "status": "healthy" if db_status == "healthy" else "unhealthy",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "services": {
            "database": db_status,
            "api": "healthy"
        },
        "system": {
            "cpu_percent": psutil.cpu_percent(interval=1),
            "memory_percent": psutil.virtual_memory().percent,
            "disk_usage": psutil.disk_usage('/').percent
        },
        "version": "1.0.0"
    }

    logger.info("Health check performed", extra={"health_status": health_data["status"]})
    return health_data

@app.get("/metrics")
async def metrics():
    """Prometheus metrics endpoint."""
    return PlainTextResponse(
        get_metrics(),
        media_type=CONTENT_TYPE_LATEST
    )

# Include the router in the main app
app.include_router(api_router)

# Include authentication and incident management routes
include_auth_routes(app)
include_incident_routes(app)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add monitoring middleware
app.add_middleware(PerformanceMonitoringMiddleware)
app.add_middleware(RequestLoggingMiddleware)


@app.on_event("shutdown")
async def shutdown_db_client():
    close_supabase()
