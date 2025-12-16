# Home Screen Backend Integration Guide

## Overview
The tenant Home screen has been updated to fetch real data from the Django backend API instead of using mock data.

## Changes Made

### 1. **API Integration**
- Added imports for `getProfile()` and `getHostelBlocks()` from `api.js`
- Uses `useFocusEffect` hook to refresh data when screen comes into focus

### 2. **State Management**
New state variables added:
```javascript
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);
const [profileData, setProfileData] = useState(null);
const [hostelData, setHostelData] = useState(null);
const [currentHostel, setCurrentHostel] = useState(null);
```

### 3. **Data Fetching**
The `fetchHomeData()` function:
- Calls `getProfile()` to fetch user profile data
- Calls `getHostelBlocks()` to fetch available hostels
- Sets current hostel from user's profile or first available hostel
- Handles errors with user-friendly alerts

### 4. **Dynamic Data Display**
The following now use real data from backend:
```javascript
// User name displayed from profile
{profileData?.name || profileData?.first_name || "Guest"}

// User avatar initial from profile
{(profileData?.name || profileData?.first_name || "U")[0].toUpperCase()}
```

## API Endpoints Used

### `getProfile()`
**URL:** `GET /api/profile/`

**Response Data Used:**
- `name` - User's full name
- `first_name` - User's first name (fallback)
- `hostel` - Current hostel assignment (if any)
- `email` - User's email
- `phone` - User's phone number
- `profile_picture` - User's profile image URL

### `getHostelBlocks(filters = {})`
**URL:** `GET /api/hostel_blocks/`

**Parameters:**
- `limit` - Maximum number of results (default: 10)

**Response Data Used:**
- `results` - Array of hostel blocks
- Each hostel contains: `id`, `name`, `address`, `price`, `amenities`, etc.

## Expected Backend Response Format

### Profile Response
```json
{
  "id": 1,
  "username": "student_username",
  "email": "student@example.com",
  "name": "John Student",
  "first_name": "John",
  "last_name": "Student",
  "phone": "+260 97 123 4567",
  "profile_picture": "https://...",
  "role": "student",
  "hostel": {
    "id": 1,
    "name": "Zangalume BH",
    "address": "Zangalume, Lusaka",
    "rating": 4.5,
    "manager_name": "John Manager"
  }
}
```

### Hostel Blocks Response
```json
{
  "count": 10,
  "next": null,
  "previous": null,
  "results": [
    {
      "id": 1,
      "name": "Zangalume BH",
      "address": "Zangalume, Lusaka",
      "price": "K 1,200",
      "rating": 4.5,
      "amenities": ["WiFi", "Parking", "Security"],
      "manager_name": "John Manager",
      "manager_contact": "+260 97 123 4567"
    }
  ]
}
```

## Still Using Mock Data

The following are still using mock data (to be integrated in next phase):
- Hostel Services (6 items)
- Maintenance Categories (6 items)
- Quick Actions (6 items)
- Recent Alerts (4 items)
- Recent Activity (4 items)
- Featured Hostels (3 items)

These will require additional backend endpoints:
- `GET /api/services/` - For hostel services
- `GET /api/maintenance-categories/` - For maintenance options
- `GET /api/alerts/` - For recent alerts
- `GET /api/activity/` - For activity timeline
- `GET /api/featured-hostels/` - For recommendations

## Error Handling

If data fetching fails:
1. Error message is logged to console
2. User sees an alert with error message
3. Loading indicator disappears
4. User can retry by navigating away and back to the Home screen

## Testing the Integration

1. **With Valid User:**
   - Login to the app
   - Navigate to Home screen
   - Should see user's name and profile initial
   - Should see their hostel information

2. **With Invalid/Expired Token:**
   - Will see error alert
   - API interceptor will handle token refresh automatically

3. **With No Internet:**
   - Will see network error alert
   - Can retry when connection is available

## Next Steps

To complete the integration:

1. **Services Endpoint**
   ```javascript
   export function getHostelServices(hostelId) {
     return client.get(`/api/hostels/${hostelId}/services/`);
   }
   ```

2. **Alerts Endpoint**
   ```javascript
   export function getAlerts() {
     return client.get(`/api/alerts/`);
   }
   ```

3. **Activity Endpoint**
   ```javascript
   export function getActivity() {
     return client.get(`/api/activity/`);
   }
   ```

4. Update the corresponding state and add additional `fetchHostelServices()`, `fetchAlerts()`, and `fetchActivity()` calls in `fetchHomeData()`.

## Debug Info

Enable console logs to monitor data flow:
```javascript
console.log("Profile data:", profileRes.data);
console.log("Hostel data:", hostelRes.data);
```

Check the browser/device console to verify:
- API calls are being made
- Data is being received
- No authentication errors
- No CORS issues
