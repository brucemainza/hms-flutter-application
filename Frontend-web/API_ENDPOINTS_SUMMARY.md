# API Endpoints Summary: Existing vs Required

## Overview
This document provides a quick reference of what endpoints are already implemented vs what still needs to be created based on the frontend app requirements.

## ✅ Already Implemented Endpoints

### Authentication & User Management
- ✅ `POST /api/token/` - Login (TokenObtainPairView)
- ✅ `POST /api/token/refresh/` - Refresh token
- ✅ `POST /api/auth/logout/` - Logout
- ✅ `GET /api/profile/` - Get user profile (UserProfileView)
- ✅ `POST /api/register/tenant/` - Register tenant
- ✅ `POST /api/register/landlord/` - Register landlord
- ✅ `POST /api/auth/change-password/` - Change password
- ✅ `POST /api/auth/password-reset/` - Password reset request
- ✅ `POST /api/auth/password-reset/confirm/` - Password reset confirm
- ✅ `GET /api/onboarding/options/` - Get onboarding options

### Hostel Management
- ✅ `GET /api/hostel_blocks/` - List hostel blocks
- ✅ `POST /api/hostel_blocks/` - Create hostel block
- ✅ `GET /api/hostel_block/<id>/` - Get hostel block details
- ✅ `GET /api/hostel_blocks/<block_id>/rooms/` - List rooms
- ✅ `POST /api/hostel_blocks/<block_id>/rooms/` - Create room
- ✅ `GET /api/rooms/<id>/` - Get room details
- ✅ `GET /api/rooms/<room_id>/bedspaces/` - List bedspaces
- ✅ `POST /api/rooms/<room_id>/bedspaces/` - Create bedspace
- ✅ `GET /api/bedspace/<id>/` - Get bedspace details
- ✅ `POST /api/bedspaces/<bedspace_id>/assign/` - Assign bedspace

### Applications
- ✅ `POST /apply/apply/` - Submit application
- ✅ `GET /apply/my-applications/` - Get user's applications
- ✅ `GET /apply/landlord/applications/` - Get landlord's applications
- ✅ `POST /apply/application/<id>/review/` - Review application

### Contracts
- ✅ `GET /apply/contract-templates/` - List contract templates
- ✅ `POST /apply/contract-templates/create/` - Create contract template
- ✅ `POST /apply/contracts/create/` - Create contract
- ✅ `GET /apply/contracts/<id>/` - Get contract details
- ✅ `POST /apply/contracts/<id>/finalize/` - Finalize contract
- ✅ `POST /apply/contracts/<id>/upload/` - Upload contract
- ✅ `POST /apply/contracts/<id>/fill/` - Fill contract
- ✅ `POST /apply/contracts/<id>/pay/` - Contract payment

### Financial
- ✅ `GET /api/financial_report/` - Get financial report

## ❌ Missing Endpoints (Need to be Implemented)

### Authentication & User Management
- ❌ `GET /api/users/me/` - Get current user (may exist as `/api/profile/` but need to verify response format)

### Hostel Management
- ❌ `PUT /api/hostel_blocks/<id>/` - Update hostel block
- ❌ `DELETE /api/hostel_blocks/<id>/` - Delete hostel block
- ❌ `PUT /api/rooms/<id>/` - Update room
- ❌ `DELETE /api/rooms/<id>/` - Delete room
- ❌ `PUT /api/bedspace/<id>/` - Update bedspace
- ❌ `DELETE /api/bedspace/<id>/` - Delete bedspace

### Search & Discovery
- ❌ `GET /api/search/hostels/` - Search hostels with filters
- ❌ `GET /api/hostels/featured/` - Get featured hostels
- ❌ `GET /api/hostels/<id>/` - Get hostel details (comprehensive view)
- ❌ `GET /api/hostels/<id>/reviews/` - Get hostel reviews
- ❌ `GET /api/bedspaces/available/` - Get available bedspaces with filters

### Saved/Favorites
- ❌ `GET /api/saved/` - Get saved hostels
- ❌ `POST /api/saved/` - Save hostel
- ❌ `DELETE /api/saved/<id>/` - Remove saved hostel

### Applications
- ❌ `GET /api/application/<id>/` - Get application details
- ❌ `POST /apply/group/` - Submit group application
- ❌ `GET /apply/group/<id>/` - Get group application details
- ❌ `GET /api/applications/<id>/status/` - Get application status
- ❌ `GET /api/applications/stats/` - Get application statistics

### Payments
- ❌ `GET /api/payments/` - Get payments (with filters)
- ❌ `GET /api/payments/<id>/` - Get payment details
- ❌ `POST /api/payments/` - Create payment record
- ❌ `PUT /api/payments/<id>/status/` - Update payment status
- ❌ `GET /api/payments/receipt/<id>/` - Download payment receipt
- ❌ `GET /api/payments/stats/` - Get payment statistics
- ❌ `GET /api/rent/current/` - Get current rent status (tenant)
- ❌ `GET /api/rent/history/` - Get rent payment history
- ❌ `POST /api/rent/pay/` - Initiate rent payment

### Maintenance Requests
- ❌ `GET /api/maintenance/` - Get maintenance requests
- ❌ `GET /api/maintenance/<id>/` - Get maintenance request details
- ❌ `POST /api/maintenance/` - Submit maintenance request
- ❌ `PUT /api/maintenance/<id>/status/` - Update maintenance status
- ❌ `PUT /api/maintenance/<id>/` - Update maintenance request

### Current Bedspace & Lease
- ❌ `GET /api/bedspace/current/` - Get current assigned bedspace (tenant)
- ❌ `GET /api/lease/<id>/` - Get lease details

### Notifications & Alerts
- ❌ `GET /api/notifications/` - Get notifications
- ❌ `PUT /api/notifications/<id>/read/` - Mark notification as read
- ❌ `PUT /api/notifications/read-all/` - Mark all as read
- ❌ `GET /api/notifications/unread-count/` - Get unread count
- ❌ `GET /api/alerts/` - Get alerts

### Dashboard & Analytics
- ❌ `GET /api/dashboard/tenant/` - Tenant dashboard data
- ❌ `GET /api/dashboard/landlord/` - Landlord dashboard data
- ❌ `GET /api/analytics/` - Analytics data

### Profile Management
- ❌ `PUT /api/profile/` - Update user profile
- ❌ `POST /api/profile/upload-image/` - Upload profile image
- ❌ `GET /api/profile/business/` - Get business details (landlord)
- ❌ `PUT /api/profile/business/` - Update business details (landlord)

### Reviews & Ratings
- ❌ `GET /api/reviews/hostel/<hostel_id>/` - Get hostel reviews
- ❌ `POST /api/reviews/` - Submit review

### Announcements
- ❌ `GET /api/announcements/` - Get announcements
- ❌ `POST /api/announcements/` - Create announcement

### Image Upload
- ❌ `POST /api/upload/image/` - Upload image

### Activity Logs
- ❌ `GET /api/activity/` - Get activity logs

## Priority Implementation Order

### High Priority (Critical for Basic Functionality)
1. ✅ Authentication endpoints - **Already Implemented**
2. ✅ User registration - **Already Implemented**
3. ✅ Basic hostel/room/bedspace CRUD - **Already Implemented**
4. ✅ Application submission/review - **Already Implemented**
5. ❌ **Search & Discovery** - Search hostels, featured hostels, available bedspaces
6. ❌ **Dashboard endpoints** - Tenant and landlord dashboards
7. ❌ **Payment endpoints** - Rent payment, payment history, payment tracking
8. ❌ **Saved/Favorites** - Save/unsave hostels

### Medium Priority (Important Features)
1. ❌ **Maintenance requests** - Submit and manage maintenance
2. ❌ **Notifications** - User notifications and alerts
3. ❌ **Current bedspace info** - Tenant's current assignment
4. ❌ **Reviews & ratings** - Hostel reviews
5. ❌ **Profile updates** - Update user and business profiles
6. ❌ **Group applications** - Support for group application flow

### Low Priority (Nice to Have)
1. ❌ **Announcements** - Landlord announcements
2. ❌ **Analytics** - Advanced analytics beyond financial reports
3. ❌ **Activity logs** - Detailed activity tracking
4. ❌ **Image upload** - Generic image upload endpoint

## Notes for Implementation

1. **Endpoint Paths**: Note that some endpoints use `/api/` prefix and others use `/apply/`. Consider standardizing.

2. **Response Format**: Ensure all endpoints follow consistent response formats:
   - Success: `{ data: {...}, message: "..." }`
   - Error: `{ error: "message", details: {...} }`

3. **Pagination**: All list endpoints should support pagination:
   - Query params: `?limit=20&offset=0` or `?page=1&page_size=20`

4. **Filtering**: List endpoints should support filtering:
   - Example: `/api/payments/?status=pending&date_from=2024-01-01`

5. **Authentication**: Most endpoints should require JWT authentication except:
   - Public hostel search/list
   - Registration endpoints
   - Password reset

6. **Permissions**: Implement role-based permissions:
   - Tenant endpoints: Only accessible by tenants
   - Landlord endpoints: Only accessible by landlords/admins
   - Admin endpoints: Only accessible by super admins

