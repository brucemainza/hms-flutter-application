# Required Backend API Endpoints for HMS Frontend App

This document outlines all the API endpoints that need to be implemented in the backend based on the frontend app functionality.

## Authentication & User Management

### Authentication
- `POST /api/auth/token/` or `POST /api/token/` - Login (username, password)
  - Returns: `{ access, refresh }` or `{ token }`
- `POST /api/auth/token/refresh/` - Refresh access token
- `POST /api/auth/logout/` - Logout (optional, token blacklisting)
- `GET /api/users/me/` - Get current user profile
  - Returns: User profile with role (tenant/landlord/admin/super_admin)

### User Registration & Onboarding

#### Tenant Onboarding
- `POST /api/register/tenant/` - Register tenant user
  - Body: { username, email, password, name, nrc/passport, dob, gender, profile_image }
- `GET /api/onboarding/options/` - Get onboarding options/configuration

#### Landlord Onboarding
- `POST /api/register/landlord/` - Register landlord user
  - Body: { username, email, password, business_name, business_type, contact_info, ... }

## Hostel Management

### Hostel Blocks
- `GET /api/hostel_blocks/` - List all hostel blocks
  - Query params: search, landlord_id (for landlord view)
- `GET /api/hostel_blocks/<id>/` - Get hostel block details
- `POST /api/hostel_blocks/` - Create hostel block (landlord only)
  - Body: { name, address, description, amenities, images, ... }
- `PUT /api/hostel_blocks/<id>/` - Update hostel block (landlord only)
- `DELETE /api/hostel_blocks/<id>/` - Delete hostel block (landlord only)

### Rooms
- `GET /api/hostel_blocks/<block_id>/rooms/` - List rooms in a hostel block
- `GET /api/rooms/<id>/` - Get room details
- `POST /api/hostel_blocks/<block_id>/rooms/` - Create room (landlord only)
  - Body: { room_number, capacity, room_type, amenities, ... }
- `PUT /api/rooms/<id>/` - Update room (landlord only)
- `DELETE /api/rooms/<id>/` - Delete room (landlord only)

### Bedspaces
- `GET /api/rooms/<room_id>/bedspaces/` - List bedspaces in a room
- `GET /api/bedspace/<id>/` - Get bedspace details
- `POST /api/rooms/<room_id>/bedspaces/` - Create bedspace (landlord only)
  - Body: { bed_number, price_per_month, status, ... }
- `PUT /api/bedspace/<id>/` - Update bedspace (landlord only)
- `POST /api/bedspaces/<bedspace_id>/assign/` - Assign bedspace to tenant
- `GET /api/bedspaces/available/` - Get available bedspaces
  - Query params: hostel_block_id, min_price, max_price, ...

## Applications

### Application Management
- `POST /api/apply/` - Submit application
  - Body: { bedspace_id, application_type (individual/group), group_members (if group), documents, ... }
- `GET /api/my-applications/` - Get current user's applications (tenant)
- `GET /api/apply/landlord/applications/` - Get applications for landlord's hostels
- `GET /api/application/<id>/` - Get application details
- `POST /api/application/<id>/review/` - Review application (approve/reject) (landlord only)
  - Body: { status (approved/rejected), notes, ... }

### Group Applications
- `POST /api/apply/group/` - Submit group application
  - Body: { bedspace_ids, group_members, ... }
- `GET /api/apply/group/<id>/` - Get group application details

## Search & Discovery

### Search Endpoints
- `GET /api/search/hostels/` - Search hostels
  - Query params: q (search term), min_price, max_price, amenities, location, available_bedspaces, ...
  - Returns: List of hostels with availability status
- `GET /api/hostels/featured/` - Get featured hostels
- `GET /api/hostels/<id>/` - Get hostel details with rooms and bedspaces
- `GET /api/hostels/<id>/reviews/` - Get hostel reviews and ratings

### Saved/Favorites
- `GET /api/saved/` - Get user's saved hostels
- `POST /api/saved/` - Save hostel to favorites
  - Body: { hostel_block_id }
- `DELETE /api/saved/<id>/` - Remove saved hostel

## Payments

### Payment Management
- `GET /api/payments/` - Get payments (filtered by user role)
  - For tenant: their payments
  - For landlord: payments for their hostels
  - Query params: status (paid/pending/overdue), date_from, date_to
- `GET /api/payments/<id>/` - Get payment details
- `POST /api/payments/` - Create payment record
  - Body: { bedspace_id, amount, payment_method, payment_date, ... }
- `PUT /api/payments/<id>/status/` - Update payment status
- `GET /api/payments/receipt/<id>/` - Download payment receipt

### Payment Statistics (Landlord)
- `GET /api/payments/stats/` - Get payment statistics
  - Returns: { total_revenue, monthly_revenue, pending_payments, paid_this_month }
- `GET /api/financial_report/` - Get financial report
  - Query params: date_from, date_to, hostel_block_id

### Rent Management (Tenant)
- `GET /api/rent/current/` - Get current rent status
- `GET /api/rent/history/` - Get rent payment history
- `POST /api/rent/pay/` - Initiate rent payment

## Maintenance Requests

### Maintenance Management
- `GET /api/maintenance/` - Get maintenance requests
  - For tenant: their requests
  - For landlord: requests for their hostels
  - Query params: status (pending/in_progress/resolved), priority
- `GET /api/maintenance/<id>/` - Get maintenance request details
- `POST /api/maintenance/` - Submit maintenance request (tenant)
  - Body: { bedspace_id, issue_type, description, priority, images, ... }
- `PUT /api/maintenance/<id>/status/` - Update maintenance status (landlord)
  - Body: { status (pending/in_progress/resolved), notes, ... }
- `PUT /api/maintenance/<id>/` - Update maintenance request

## Current Bedspace & Lease

### Tenant Bedspace Information
- `GET /api/bedspace/current/` - Get current assigned bedspace (tenant)
  - Returns: { hostel_name, room_number, bed_number, status, lease_end_date, monthly_rent }
- `GET /api/lease/<id>/` - Get lease/contract details
- `GET /api/contracts/<id>/` - Get contract details
- `POST /api/contracts/<id>/finalize/` - Finalize contract
- `POST /api/contracts/<id>/upload/` - Upload contract document

## Notifications & Alerts

### Notifications
- `GET /api/notifications/` - Get user notifications
  - Query params: unread_only, limit, offset
- `PUT /api/notifications/<id>/read/` - Mark notification as read
- `PUT /api/notifications/read-all/` - Mark all notifications as read
- `GET /api/notifications/unread-count/` - Get unread notification count

### Alerts (Tenant)
- `GET /api/alerts/` - Get alerts (rent due, application status, maintenance, ...)

## Dashboard & Analytics

### Tenant Dashboard
- `GET /api/dashboard/tenant/` - Get tenant dashboard data
  - Returns: { current_bedspace, rent_summary, application_stats, recent_activity, alerts }

### Landlord/Super Admin Dashboard
- `GET /api/dashboard/landlord/` - Get landlord dashboard data
  - Returns: { summary_stats (total_hostels, total_rooms, total_bedspaces, occupied, vacant), monthly_revenue, pending_applications, recent_activity }

### Analytics (Landlord/Super Admin)
- `GET /api/analytics/` - Get analytics data
  - Query params: date_from, date_to, hostel_block_id
  - Returns: { occupancy_rate, revenue_trends, application_stats, ... }

## Profile Management

### User Profile
- `GET /api/profile/` - Get user profile (already exists)
- `PUT /api/profile/` - Update user profile
  - Body: { name, email, phone, profile_image, ... }
- `POST /api/profile/upload-image/` - Upload profile image

### Landlord Profile
- `GET /api/profile/business/` - Get business details (landlord)
- `PUT /api/profile/business/` - Update business details (landlord)
  - Body: { business_name, business_type, address, ... }

## Application Status Tracking

### Application Status
- `GET /api/applications/<id>/status/` - Get application status
- `GET /api/applications/stats/` - Get application statistics
  - For tenant: { total, pending, approved, rejected }
  - For landlord: { total, pending, approved, rejected }

## Contracts & Documents

### Contract Templates
- `GET /api/contract-templates/` - List contract templates (landlord)
- `POST /api/contract-templates/create/` - Create contract template (landlord)

### Contracts
- `POST /api/contracts/create/` - Create contract
- `GET /api/contracts/<id>/` - Get contract details
- `POST /api/contracts/<id>/finalize/` - Finalize contract
- `POST /api/contracts/<id>/upload/` - Upload contract document
- `POST /api/contracts/<id>/fill/` - Fill contract template

## Additional Features

### Reviews & Ratings
- `GET /api/reviews/hostel/<hostel_id>/` - Get hostel reviews
- `POST /api/reviews/` - Submit review (tenant)
  - Body: { hostel_block_id, rating, comment, ... }

### Announcements
- `GET /api/announcements/` - Get announcements
  - Query params: hostel_block_id, limit
- `POST /api/announcements/` - Create announcement (landlord)
  - Body: { hostel_block_id, title, message, ... }

### Image Upload
- `POST /api/upload/image/` - Upload image
  - Body: FormData with image file
  - Returns: { image_url }

### Activity Logs
- `GET /api/activity/` - Get user activity logs
  - Query params: limit, offset

## Summary by User Role

### Tenant Endpoints
- Authentication & Profile
- Hostel Search & Discovery
- Saved Hostels
- Application Submission (Individual & Group)
- Application Status Tracking
- Current Bedspace & Lease Info
- Rent Payment & History
- Maintenance Request Submission
- Notifications & Alerts
- Reviews

### Landlord/Super Admin Endpoints
- Authentication & Profile
- Hostel/Room/Bedspace CRUD
- Application Review & Management
- Payment Tracking & Financial Reports
- Maintenance Request Management
- Contract Management
- Dashboard & Analytics
- Announcements
- Notifications

## Notes

1. All endpoints should implement proper authentication using JWT tokens
2. Endpoints should return appropriate HTTP status codes (200, 201, 400, 401, 403, 404, 500)
3. All list endpoints should support pagination (limit, offset or page, page_size)
4. All list endpoints should support filtering and sorting where applicable
5. File upload endpoints should handle image/document uploads
6. Error responses should follow a consistent format: `{ error: "message", details: {...} }`
7. Success responses should follow RESTful conventions
8. Consider implementing rate limiting for sensitive endpoints

