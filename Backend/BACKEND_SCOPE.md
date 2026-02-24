# Damage Report System - Backend API Scope Document

**Document Version:** 1.0  
**Created:** February 2026  
**Component:** Report Damages System for Boarding House Management

---

## 1. Overview

This document outlines the data structures, API endpoints, and business logic required to build backend services for the damage report system. The system enables tenants to report property damages and landlords to manage repairs and resolutions.

---

## 2. Core Data Model

### 2.1 DamageReport Object

```typescript
interface DamageReport {
  id: string;                    // UUID - unique identifier
  tenantId: string;              // Foreign key - references User/Tenant
  landlordId?: string;           // Foreign key - references User/Landlord (optional for future)
  description: string;           // Damage description (0-1000 chars)
  location: string;              // Location within property (e.g., "Master Bedroom", "Kitchen")
  priority: 'low' | 'medium' | 'high';  // Severity level
  status: 'pending' | 'in-progress' | 'resolved';  // Current state
  images: Image[];               // Array of attached images/photos
  landlordNotes: string;         // Landlord's response/notes (0-500 chars)
  
  // Timestamps
  createdAt: Date;               // Report submission timestamp
  inProgressAt?: Date;           // When landlord started work
  resolvedAt?: Date;             // When issue was marked resolved
  updatedAt: Date;               // Last modification timestamp
  
  // Metadata
  isDeleted: boolean;            // Soft delete flag
  deletedAt?: Date;              // When report was deleted
  deletedBy?: string;            // Which user (tenant/landlord) deleted it
}

interface Image {
  id: string;                    // UUID - unique image identifier
  damageReportId: string;        // Foreign key reference
  url: string;                   // S3 or CDN URL for image storage
  fileName: string;              // Original file name
  fileSize: number;              // File size in bytes
  mimeType: string;              // e.g., "image/jpeg", "image/png"
  uploadedAt: Date;              // Upload timestamp
  uploadedBy: string;            // Tenant ID who uploaded
}
```

### 2.2 Database Schema

**Table: damage_reports**
```sql
CREATE TABLE damage_reports (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES users(id),
  landlord_id UUID REFERENCES users(id),
  description VARCHAR(1000) NOT NULL,
  location VARCHAR(200),
  priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
  status ENUM('pending', 'in-progress', 'resolved') DEFAULT 'pending',
  landlord_notes VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  in_progress_at TIMESTAMP,
  resolved_at TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMP,
  deleted_by UUID REFERENCES users(id),
  
  INDEXES:
  - INDEX idx_tenant_id (tenant_id)
  - INDEX idx_landlord_id (landlord_id)
  - INDEX idx_status (status)
  - INDEX idx_priority (priority)
  - INDEX idx_created_at (created_at)
  - INDEX idx_is_deleted (is_deleted)
);
```

**Table: damage_report_images**
```sql
CREATE TABLE damage_report_images (
  id UUID PRIMARY KEY,
  damage_report_id UUID NOT NULL REFERENCES damage_reports(id) ON DELETE CASCADE,
  url VARCHAR(500) NOT NULL,
  file_name VARCHAR(255),
  file_size INTEGER,
  mime_type VARCHAR(50),
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  uploaded_by UUID NOT NULL REFERENCES users(id),
  
  INDEXES:
  - INDEX idx_damage_report_id (damage_report_id)
  - INDEX idx_uploaded_at (uploaded_at)
);
```

---

## 3. API Endpoints

### 3.1 Create Damage Report (Tenant)

**Endpoint:** `POST /api/damage-reports`

**Authentication:** Required (Bearer token)

**Request Body:**
```json
{
  "description": "Water leak from ceiling in bedroom",
  "location": "Room 204",
  "priority": "high",
  "images": []
}
```

**Response (201 Created):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "tenantId": "user-123",
  "description": "Water leak from ceiling in bedroom",
  "location": "Room 204",
  "priority": "high",
  "status": "pending",
  "landlordNotes": null,
  "images": [],
  "createdAt": "2026-02-19T10:30:00Z",
  "inProgressAt": null,
  "resolvedAt": null,
  "updatedAt": "2026-02-19T10:30:00Z"
}
```

**Error Responses:**
- `400 Bad Request` - Invalid input (description too long, invalid priority, etc.)
- `401 Unauthorized` - Missing/invalid authentication
- `500 Internal Server Error` - Server error

---

### 3.2 Get All Damage Reports (Tenant)

**Endpoint:** `GET /api/damage-reports?filter=all&sort=createdAt&order=desc`

**Authentication:** Required

**Query Parameters:**
- `filter`: `all` | `pending` | `in-progress` | `resolved` (default: `all`)
- `sort`: `createdAt` | `priority` | `status` (default: `createdAt`)
- `order`: `asc` | `desc` (default: `desc`)
- `limit`: number (default: 50)
- `offset`: number (default: 0)

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "tenantId": "user-123",
      "description": "Water leak from ceiling in bedroom",
      "location": "Room 204",
      "priority": "high",
      "status": "pending",
      "landlordNotes": null,
      "images": [],
      "createdAt": "2026-02-19T10:30:00Z",
      "inProgressAt": null,
      "resolvedAt": null
    }
  ],
  "total": 5,
  "limit": 50,
  "offset": 0
}
```

---

### 3.3 Get Single Damage Report

**Endpoint:** `GET /api/damage-reports/:id`

**Authentication:** Required

**Response (200 OK):** Full DamageReport object

**Error Responses:**
- `404 Not Found` - Report doesn't exist
- `403 Forbidden` - User doesn't have permission to view this report

---

### 3.4 Update Damage Report Status (Landlord)

**Endpoint:** `PATCH /api/damage-reports/:id/status`

**Authentication:** Required (Landlord role)

**Request Body:**
```json
{
  "status": "in-progress",
  "landlordNotes": "Started repairs. Will be done by Friday."
}
```

**Valid Status Transitions:**
- `pending` → `in-progress` (when landlord starts work)
- `in-progress` → `resolved` (when work is complete)
- `pending` → `resolved` (for quick fixes)
- Cannot transition backwards

**Response (200 OK):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "in-progress",
  "inProgressAt": "2026-02-19T11:00:00Z",
  "landlordNotes": "Started repairs. Will be done by Friday.",
  "updatedAt": "2026-02-19T11:00:00Z"
}
```

**Error Responses:**
- `400 Bad Request` - Invalid status transition
- `403 Forbidden` - User is not landlord
- `404 Not Found` - Report doesn't exist

---

### 3.5 Add Landlord Notes

**Endpoint:** `PATCH /api/damage-reports/:id/notes`

**Authentication:** Required (Landlord role)

**Request Body:**
```json
{
  "landlordNotes": "Plumber confirmed water damage. Estimated cost: $500"
}
```

**Response (200 OK):**
```json
{
  "landlordNotes": "Plumber confirmed water damage. Estimated cost: $500",
  "updatedAt": "2026-02-19T11:15:00Z"
}
```

---

### 3.6 Delete Damage Report

**Endpoint:** `DELETE /api/damage-reports/:id`

**Authentication:** Required

**Business Rules:**
- Only accessible when `status === 'resolved'`
- Either tenant or landlord can delete
- Should be soft delete (set `isDeleted = true`)

**Response (204 No Content)**

**Error Responses:**
- `400 Bad Request` - Report is not in resolved state
- `403 Forbidden` - User is not the report owner or landlord
- `404 Not Found` - Report doesn't exist

---

### 3.7 Upload Images for Damage Report

**Endpoint:** `POST /api/damage-reports/:id/images`

**Authentication:** Required (Creator only)

**Content-Type:** `multipart/form-data`

**Request:**
- Form field: `file` (binary image data)
- Supported types: `image/jpeg`, `image/png`, `image/webp`, `image/gif`
- Max file size: 5MB per image
- Max 10 images per report

**Response (201 Created):**
```json
{
  "id": "img-123",
  "damageReportId": "550e8400-e29b-41d4-a716-446655440000",
  "url": "https://cdn.example.com/uploads/damage-reports/img-123.jpg",
  "fileName": "damage-photo-1.jpg",
  "fileSize": 2048576,
  "mimeType": "image/jpeg",
  "uploadedAt": "2026-02-19T10:35:00Z"
}
```

**Error Responses:**
- `400 Bad Request` - Invalid file type or size
- `403 Forbidden` - User cannot edit this report
- `413 Payload Too Large` - File exceeds size limit

---

### 3.8 Delete Image from Report

**Endpoint:** `DELETE /api/damage-reports/:reportId/images/:imageId`

**Authentication:** Required

**Response (204 No Content)**

**Error Responses:**
- `403 Forbidden` - User cannot edit this report
- `404 Not Found` - Report or image doesn't exist

---

## 4. Notifications & Events

The frontend currently uses localStorage, but the backend should implement the following event system:

### 4.1 Events to Trigger Notifications

1. **New Report Created** → Notify all landlords
   - Event: `damage_report.created`
   - Data: Report ID, Tenant ID, Priority
   - Recipient: Property landlords

2. **Report Status Changed to In-Progress** → Notify tenant
   - Event: `damage_report.in_progress`
   - Data: Report ID, Landlord notes
   - Recipient: Tenant who created report

3. **Report Status Changed to Resolved** → Notify tenant
   - Event: `damage_report.resolved`
   - Data: Report ID, Landlord notes, Resolution time
   - Recipient: Tenant who created report

4. **Report Deleted** → Log action
   - Event: `damage_report.deleted`
   - Data: Report ID, Deleted by (user ID), Timestamp
   - Recipient: Audit logs

---

## 5. Business Logic Rules

### 5.1 Status Workflow
```
pending
  ↓
in-progress (landlord starts work)
  ↓
resolved (work complete)
  ↓
(can be deleted)
```

### 5.2 Permissions

| Action | Tenant | Landlord |
|--------|--------|----------|
| Create Report | ✓ | ✗ |
| View Own Reports | ✓ | ✗ |
| View All Reports | ✗ | ✓ |
| Update Status | ✗ | ✓ |
| Add Notes | ✗ | ✓ |
| Upload Images | ✓ (creator only) | ✗ |
| Delete Resolved | ✓ | ✓ |
| Delete Non-Resolved | ✗ | ✗ |

### 5.3 Data Validation

| Field | Rules |
|-------|-------|
| `description` | Required, 10-1000 characters, no HTML |
| `location` | Optional, 0-200 characters |
| `priority` | Required, enum: low/medium/high |
| `landlordNotes` | Optional, 0-500 characters, no HTML |
| `images` | Max 10 per report, max 5MB per image |

---

## 6. Scalability Considerations

- **Pagination:** Implement cursor-based pagination for large report lists
- **Caching:** Cache report counts by status for dashboard queries
- **Search:** Support full-text search on description and landlord notes
- **Archive:** Implement archival for resolved reports after 90 days
- **Rate Limiting:** Limit report creation to 10 per tenant per day
- **File Storage:** Use S3 or similar for image storage, not database

---

## 7. Security Requirements

- Validate all inputs (no SQL injection, XSS)
- Sanitize text fields (remove HTML tags)
- Validate image uploads (check MIME types, file signatures)
- Implement proper authentication & authorization
- Log all report modifications
- Use HTTPS for all API calls
- Implement rate limiting on endpoints
- Set appropriate CORS headers

---

## 8. Migration Strategy

### Phase 1: Current (Frontend Only)
- localStorage for persistence
- Works standalone without backend

### Phase 2: Add Backend
- Implement all endpoints above
- Connect frontend to API
- Migrate localStorage data to database

### Phase 3: Advanced Features (Future)
- Real-time notifications (WebSockets)
- Bulk operations
- Report templates
- Automatic escalation
- Analytics & reporting

---

## 9. Example cURL Requests

### Create a Damage Report
```bash
curl -X POST http://localhost:3000/api/damage-reports \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Broken window in bedroom",
    "location": "Room 305",
    "priority": "medium",
    "images": []
  }'
```

### Update Report Status
```bash
curl -X PATCH http://localhost:3000/api/damage-reports/550e8400-e29b-41d4-a716-446655440000/status \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "in-progress",
    "landlordNotes": "Window replacement ordered"
  }'
```

### Upload Image
```bash
curl -X POST http://localhost:3000/api/damage-reports/550e8400-e29b-41d4-a716-446655440000/images \
  -H "Authorization: Bearer TOKEN" \
  -F "file=@/path/to/damage-photo.jpg"
```

---

## 10. Contact & Questions

For clarifications or changes to this specification, please reach out to the frontend team.

