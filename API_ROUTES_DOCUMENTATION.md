# API Routes Documentation

## Base URL
- **Development**: `http://localhost:8001`
- **Production**: `https://unpack-login-flow.preview.emergentagent.com`

All API routes are prefixed with `/api`

---

## 🔐 Authentication Routes

### 1. Register User
- **Endpoint**: `POST /api/auth/register`
- **Description**: Create a new user account
- **Auth Required**: No
- **Request Body**:
```json
{
  "username": "string",
  "email": "string (optional)",
  "password": "string",
  "role": "user" // optional: user, admin, responder
}
```
- **Success Response (200)**:
```json
{
  "message": "User registered successfully"
}
```
- **Error Response (400)**:
```json
{
  "detail": "Username already registered"
}
```

### 2. Login User
- **Endpoint**: `POST /api/auth/login`
- **Description**: Authenticate user and get access token
- **Auth Required**: No
- **Request Body**:
```json
{
  "username": "string",
  "password": "string"
}
```
- **Success Response (200)**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "user": {
    "username": "string",
    "email": "string",
    "role": "user"
  }
}
```
- **Error Response (401)**:
```json
{
  "detail": "Invalid credentials"
}
```

### 3. Get Current User
- **Endpoint**: `GET /api/auth/me`
- **Description**: Get current authenticated user information
- **Auth Required**: Yes (Bearer Token)
- **Headers**:
```
Authorization: Bearer <access_token>
```
- **Success Response (200)**:
```json
{
  "username": "string",
  "email": "string",
  "role": "user",
  "id": "uuid"
}
```

---

## 📋 Incident Reports Routes

### 1. Create Incident Report
- **Endpoint**: `POST /api/incidents/`
- **Description**: Submit a new incident report
- **Auth Required**: Yes (Bearer Token)
- **Request Body**:
```json
{
  "incidentType": "string",
  "fullName": "string",
  "phoneNumber": "string (optional)",
  "description": "string",
  "images": ["url1", "url2"],
  "location": {
    "lat": 14.5995,
    "lon": 120.9842
  },
  "address": "string (optional)",
  "timestamp": "ISO 8601 datetime string",
  "status": "submitted",
  "priority": "medium" // low, medium, high, critical
}
```
- **Success Response (200)**: Returns created IncidentReport object

### 2. Get All Incident Reports
- **Endpoint**: `GET /api/incidents/`
- **Description**: Retrieve all incident reports with optional filtering
- **Auth Required**: Yes (Bearer Token)
- **Query Parameters**:
  - `skip`: int (default: 0) - Number of records to skip
  - `limit`: int (default: 100) - Max records to return
  - `status`: string (optional) - Filter by status
  - `priority`: string (optional) - Filter by priority
- **Success Response (200)**: Returns array of IncidentReport objects

### 3. Get Incident Report by ID
- **Endpoint**: `GET /api/incidents/{report_id}`
- **Description**: Get a specific incident report
- **Auth Required**: Yes (Bearer Token)
- **Success Response (200)**: Returns IncidentReport object
- **Error Response (404)**:
```json
{
  "detail": "Report not found"
}
```

### 4. Update Incident Report
- **Endpoint**: `PUT /api/incidents/{report_id}`
- **Description**: Update incident report (responders and admins only)
- **Auth Required**: Yes (Bearer Token) - Requires admin or responder role
- **Request Body**:
```json
{
  "status": "string (optional)",
  "assigned_to": "string (optional)",
  "priority": "string (optional)",
  "notes": "string (optional)"
}
```
- **Success Response (200)**: Returns updated IncidentReport object
- **Error Response (403)**:
```json
{
  "detail": "Not enough permissions"
}
```

### 5. Delete Incident Report
- **Endpoint**: `DELETE /api/incidents/{report_id}`
- **Description**: Delete an incident report (admins only)
- **Auth Required**: Yes (Bearer Token) - Requires admin role
- **Success Response (200)**:
```json
{
  "message": "Report deleted successfully"
}
```

### 6. Get User Reports
- **Endpoint**: `GET /api/incidents/user/{user_id}`
- **Description**: Get all reports for a specific user
- **Auth Required**: Yes (Bearer Token)
- **Success Response (200)**: Returns array of IncidentReport objects

---

## 👥 Admin Routes

### 1. Get All Users
- **Endpoint**: `GET /api/admin/users`
- **Description**: Retrieve all users (admin only)
- **Auth Required**: Yes (Bearer Token) - Requires admin role
- **Success Response (200)**:
```json
[
  {
    "id": "uuid",
    "username": "string",
    "email": "string",
    "role": "user",
    "created_at": "ISO 8601 datetime"
  }
]
```

### 2. Update User
- **Endpoint**: `PUT /api/admin/users/{user_id}`
- **Description**: Update user information (admin only)
- **Auth Required**: Yes (Bearer Token) - Requires admin role
- **Request Body**:
```json
{
  "email": "string (optional)",
  "role": "string (optional)"
}
```
- **Success Response (200)**: Returns updated UserResponse object

### 3. Delete User
- **Endpoint**: `DELETE /api/admin/users/{user_id}`
- **Description**: Delete a user (admin only)
- **Auth Required**: Yes (Bearer Token) - Requires admin role
- **Success Response (200)**:
```json
{
  "message": "User deleted successfully"
}
```

---

## 🏥 Health & Status Routes

### 1. Health Check
- **Endpoint**: `GET /api/health`
- **Description**: Check system health and service status
- **Auth Required**: No
- **Success Response (200)**:
```json
{
  "status": "healthy",
  "timestamp": "2026-01-03T15:00:00+00:00",
  "services": {
    "database": "healthy",
    "api": "healthy"
  },
  "system": {
    "cpu_percent": 25.8,
    "memory_percent": 61.0,
    "disk_usage": 15.7
  },
  "version": "1.0.0"
}
```

### 2. Metrics (Prometheus)
- **Endpoint**: `GET /metrics`
- **Description**: Prometheus metrics endpoint
- **Auth Required**: No
- **Response**: Prometheus-formatted metrics

### 3. Create Status Check
- **Endpoint**: `POST /api/status`
- **Description**: Create a status check entry
- **Auth Required**: No
- **Request Body**:
```json
{
  "client_name": "string"
}
```
- **Success Response (200)**: Returns StatusCheck object

### 4. Get Status Checks
- **Endpoint**: `GET /api/status`
- **Description**: Retrieve all status checks
- **Auth Required**: No
- **Success Response (200)**: Returns array of StatusCheck objects

---

## 🔑 Authentication Flow

### Standard JWT Authentication
1. User registers via `/api/auth/register`
2. User logs in via `/api/auth/login` and receives `access_token`
3. Include token in all subsequent requests:
   ```
   Authorization: Bearer <access_token>
   ```
4. Token expires after 30 minutes

### Google OAuth Authentication
1. Frontend initiates Google OAuth via Supabase
2. User authenticates with Google
3. Supabase redirects back to application with session
4. Session is managed by Supabase client

---

## 📝 Data Models

### User
```typescript
{
  id: string (UUID)
  username: string
  email: string | null
  hashed_password: string
  role: "user" | "admin" | "responder"
  created_at: datetime
}
```

### IncidentReport
```typescript
{
  id: string (UUID)
  incidentType: string
  fullName: string
  phoneNumber: string
  description: string
  images: string[]
  location: {
    lat: number | null
    lon: number | null
  }
  address: string
  timestamp: string
  status: string
  created_at: datetime
  assigned_to: string | null
  priority: "low" | "medium" | "high" | "critical"
}
```

---

## 🚨 Error Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (invalid or missing token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 500 | Internal Server Error |

---

## 🧪 Testing Examples

### Using cURL

**Register a new user:**
```bash
curl -X POST http://localhost:8001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123"}'
```

**Login:**
```bash
curl -X POST http://localhost:8001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"password123"}'
```

**Get current user (with token):**
```bash
curl http://localhost:8001/api/auth/me \
  -H "Authorization: Bearer <your_token_here>"
```

**Create incident report:**
```bash
curl -X POST http://localhost:8001/api/incidents/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_token_here>" \
  -d '{
    "incidentType": "Fire",
    "fullName": "John Doe",
    "description": "Building fire reported",
    "timestamp": "2026-01-03T15:00:00Z",
    "status": "submitted",
    "priority": "high"
  }'
```

---

## ✅ API Routes Status

All routes have been tested and verified:

✅ Health Check: `GET /api/health` - **Working**  
✅ Root: `GET /api/` - **Working**  
✅ Register: `POST /api/auth/register` - **Working**  
✅ Login: `POST /api/auth/login` - **Working**  
✅ Get Current User: `GET /api/auth/me` - **Working**  
✅ Get Incidents: `GET /api/incidents/` - **Working**  
✅ Status Checks: `GET /api/status` - **Working**  

**Last Verified**: January 3, 2026
