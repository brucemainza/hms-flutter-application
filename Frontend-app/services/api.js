import axios from "axios";
import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";

const EXPO_EXTRA = Constants.expoConfig?.extra || {};

function getExpoHostIp() {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoClient?.hostUri ||
    Constants.manifest?.debuggerHost ||
    "";

  if (!hostUri) return null;
  return hostUri.split(":")[0] || null;
}

const expoHostIp = getExpoHostIp();
const autoDetectedDevBase = expoHostIp ? `http://${expoHostIp}:8000` : null;

export let API_BASE =
  EXPO_EXTRA.apiUrl ||
  global.API_URL ||
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  autoDetectedDevBase ||
  "http://127.0.0.1:8000";

// Helper to change the API base at runtime (useful for testing emulators/devices)
export function setApiBase(url) {
  API_BASE = url;
  client.defaults.baseURL = url;
}

// Axios client

const client = axios.create({
  baseURL: API_BASE,
  timeout: 20000,
  headers: { Accept: "application/json", "Content-Type": "application/json" },
});

// attach access token to requests
client.interceptors.request.use(async (config) => {
  try {
    const token = await SecureStore.getItemAsync("accessToken");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch (e) {}
  return config;
});

// Refresh logic for 401
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((p) => {
    if (error) p.reject(error);
    else p.resolve(token);
  });
  failedQueue = [];
};

client.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error?.config;
    if (!originalRequest) return Promise.reject(error);

    // Don't try to refresh token on login/auth requests
    const isAuthRequest = originalRequest.url?.includes("/api/token/");
    if (isAuthRequest) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axios(originalRequest);
        });
      }

      isRefreshing = true;
      try {
        const refresh = await SecureStore.getItemAsync("refreshToken");
        if (!refresh) throw new Error("No refresh token available");

        const resp = await axios.post(`${API_BASE}/api/token/refresh/`, { refresh });
        const newAccess = resp.data.access;
        await SecureStore.setItemAsync("accessToken", newAccess);
        processQueue(null, newAccess);
        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        return axios(originalRequest);
      } catch (err) {
        processQueue(err, null);
        await SecureStore.deleteItemAsync("accessToken");
        await SecureStore.deleteItemAsync("refreshToken");
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// token helpers
export async function setAuthTokens({ access, refresh }) {
  if (access) await SecureStore.setItemAsync("accessToken", access);
  if (refresh) await SecureStore.setItemAsync("refreshToken", refresh);
}

export async function getAuthToken() {
  return await SecureStore.getItemAsync("accessToken");
}

export async function clearAuthTokens() {
  await SecureStore.deleteItemAsync("accessToken");
  await SecureStore.deleteItemAsync("refreshToken");
}

// Complete token and auth data wipe - clears ALL token-related data
export async function completeAuthWipe() {
  console.log("🔥 STARTING COMPLETE AUTH WIPE...");
  
  // 1. Clear SecureStore
  const secureStoreKeys = [
    "accessToken",
    "refreshToken",
    "userProfile",
    "userId",
    "userName",
  ];
  
  for (const key of secureStoreKeys) {
    try {
      await SecureStore.deleteItemAsync(key);
      console.log(`  ✓ SecureStore: Deleted ${key}`);
    } catch (e) {
      console.log(`  ℹ️ SecureStore: ${key} not found`);
    }
  }
  
  // 2. Reset axios client defaults and remove any cached authorization headers
  client.defaults.headers.common["Authorization"] = "";
  console.log(`  ✓ Axios: Cleared Authorization header`);
  
  // 3. Reset request/response interceptor state
  isRefreshing = false;
  failedQueue = [];
  console.log(`  ✓ Interceptors: Reset refresh state`);
  
  console.log("✅ COMPLETE AUTH WIPE FINISHED");
  return true;
}

// Auth endpoints
export async function loginRequest(identifier, password) {
  // Support backends that expect either `email` or `username`
  const payload = { password };
  if (identifier && typeof identifier === "string" && identifier.includes("@")) {
    payload.email = identifier;
  } else {
    payload.username = identifier;
  }

  const res = await client.post(`/api/token/`, payload);
  const { access, refresh } = res.data;
  await setAuthTokens({ access, refresh });
  return res.data;
}

export async function logoutRequest() {
  try {
    const refresh = await SecureStore.getItemAsync("refreshToken");
    if (refresh) {
      // send refresh token so backend can blacklist/revoke it
      await client.post(`/api/auth/logout/`, { refresh });
    } else {
      // fallback call (may require auth) — don't fail if it errors
      await client.post("/api/auth/logout/");
    }
  } catch (e) {
    // ignore backend errors on logout
  } finally {
    await clearAuthTokens();
  }
}

// Register Landlord function - enhanced to match registerTenant
export async function registerLandlord(payload = {}, profileImageUri = null, signatureUri = null) {
  try {
    console.log("=== REGISTER LANDLORD ===");
    console.log("Original payload:", payload);
    console.log("Profile image URI:", profileImageUri);
    
    // Create a clean copy and ensure all values are proper strings (not arrays)
    const registrationPayload = {};
    Object.keys(payload).forEach(k => {
      let value = payload[k];
      
      // Handle array values (shouldn't happen but just in case)
      if (Array.isArray(value)) {
        value = value[0] || '';
      }
      
      // Convert to string and trim whitespace
      if (value !== undefined && value !== null) {
        registrationPayload[k] = String(value).trim();
      }
    });
    
    console.log("Processed payload:", registrationPayload);
    
    // Always use FormData to handle both image and non-image cases consistently
    const fd = new FormData();

    // Append all payload fields as strings
    Object.entries(registrationPayload).forEach(([key, value]) => {
      if (value && value !== "") {
        fd.append(key, value);
        console.log(`FormData field: ${key} = ${value}`);
      }
    });

    // Append profile picture if exists
    if (profileImageUri) {
      console.log("Adding profile picture...");
      const filename = profileImageUri.split('/').pop() || 'profile.jpg';
      const type = filename.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
      
      fd.append("profile_picture", {
        uri: profileImageUri,
        name: filename,
        type: type,
      });
      console.log(`Added profile_picture: ${filename}`);
    }

    // Append signature image if exists (backend expects landlord_signature)
    if (signatureUri) {
      console.log("Adding landlord signature...");
      // Ensure filename has a valid extension; default to png
      const rawName = signatureUri.split('/').pop() || 'signature.png';
      const hasExt = /\.[a-zA-Z0-9]+$/.test(rawName);
      const filename = hasExt ? rawName : `${rawName}.png`;
      const type = filename.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';

      fd.append("landlord_signature", {
        uri: signatureUri,
        name: filename,
        type: type,
      });
      console.log(`Added landlord_signature: ${filename} (${type})`);
    }

    console.log("Sending FormData request...");
    
    // Use simple axios call without client for file uploads
    return await axios({
      method: 'post',
      url: `${API_BASE}/api/register/landlord/`,
      data: fd,
      headers: {
        'Content-Type': 'multipart/form-data',
        'Accept': 'application/json',
      },
      timeout: 30000,
    });
    
  } catch (error) {
    console.error("❌ REGISTER LANDLORD ERROR");
    
    // Extract more detailed error information
    let errorDetails = {
      message: error.message,
      code: error.code,
    };
    
    if (error.response) {
      errorDetails.status = error.response.status;
      errorDetails.headers = error.response.headers;
      
      // Try to parse the response data
      if (error.response.data) {
        if (typeof error.response.data === 'string') {
          // Check if it's HTML error page
          if (error.response.data.includes('<!doctype html>')) {
            // Extract text from HTML if possible
            const match = error.response.data.match(/<h1[^>]*>([^<]+)<\/h1>/);
            errorDetails.data = match ? match[1] : 'HTML Error Page';
          } else {
            errorDetails.data = error.response.data;
          }
        } else {
          errorDetails.data = error.response.data;
        }
      }
      
      // Try to get response text
      if (error.response.request && error.response.request._response) {
        errorDetails.rawResponse = error.response.request._response.substring(0, 500);
      }
    } else if (error.request) {
      errorDetails.request = 'No response received from server';
    }
    
    console.error("Error details:", JSON.stringify(errorDetails, null, 2));
    
    // Create a more informative error
    const enhancedError = new Error(`Landlord registration failed: ${errorDetails.message}`);
    enhancedError.details = errorDetails;
    throw enhancedError;
  }
}
 
export async function registerTenant(payload = {}, profileImageUri = null, studentIdImageUri = null) {
  try {
    console.log("=== REGISTER TENANT ===");
    console.log("Original payload:", payload);
    console.log("Profile image URI:", profileImageUri);
    console.log("Student ID URI:", studentIdImageUri);
    
    // Create a clean copy and ensure all values are proper strings (not arrays)
    const registrationPayload = {};
    Object.keys(payload).forEach(k => {
      let value = payload[k];
      
      // Handle array values (shouldn't happen but just in case)
      if (Array.isArray(value)) {
        value = value[0] || '';
      }
      
      // Convert to string and trim whitespace
      if (value !== undefined && value !== null) {
        registrationPayload[k] = String(value).trim();
      }
    });
    
    console.log("Processed payload:", registrationPayload);
    
    // Always use FormData to handle both image and non-image cases consistently
    const fd = new FormData();

    // Append all payload fields as strings
    Object.entries(registrationPayload).forEach(([key, value]) => {
      if (value && value !== "") {
        fd.append(key, value);
        console.log(`FormData field: ${key} = ${value}`);
      }
    });

    // Append profile picture if exists
    if (profileImageUri) {
      console.log("Adding profile picture...");
      const filename = profileImageUri.split('/').pop() || 'profile.jpg';
      const type = filename.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
      
      fd.append("profile_picture", {
        uri: profileImageUri,
        name: filename,
        type: type,
      });
      console.log(`Added profile_picture: ${filename}`);
    }

    // Append student ID if exists
    if (studentIdImageUri) {
      console.log("Adding student ID...");
      const filename = studentIdImageUri.split('/').pop() || 'student_id.jpg';
      const type = filename.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
      
      fd.append("studentid", {
        uri: studentIdImageUri,
        name: filename,
        type: type,
      });
      console.log(`Added studentid: ${filename}`);
    }

    console.log("Sending FormData request...");
    
    // Use simple axios call without client for file uploads
    return await axios({
      method: 'post',
      url: `${API_BASE}/api/register/tenant/`,
      data: fd,
      headers: {
        'Content-Type': 'multipart/form-data',
        'Accept': 'application/json',
      },
      timeout: 30000,
    });
    
  } catch (error) {
    console.error("❌ REGISTER TENANT ERROR");
    
    // Extract more detailed error information
    let errorDetails = {
      message: error.message,
      code: error.code,
    };
    
    if (error.response) {
      errorDetails.status = error.response.status;
      errorDetails.headers = error.response.headers;
      
      // Try to parse the response data
      if (error.response.data) {
        if (typeof error.response.data === 'string') {
          // Check if it's HTML error page
          if (error.response.data.includes('<!doctype html>')) {
            // Extract text from HTML if possible
            const match = error.response.data.match(/<h1[^>]*>([^<]+)<\/h1>/);
            errorDetails.data = match ? match[1] : 'HTML Error Page';
          } else {
            errorDetails.data = error.response.data;
          }
        } else {
          errorDetails.data = error.response.data;
        }
      }
      
      // Try to get response text
      if (error.response.request && error.response.request._response) {
        errorDetails.rawResponse = error.response.request._response.substring(0, 500);
      }
    } else if (error.request) {
      errorDetails.request = 'No response received from server';
    }
    
    console.error("Error details:", JSON.stringify(errorDetails, null, 2));
    
    // Create a more informative error
    const enhancedError = new Error(`Registration failed: ${errorDetails.message}`);
    enhancedError.details = errorDetails;
    throw enhancedError;
  }
}

function guessImageType(uri = "") {
  const lower = uri.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".heic")) return "image/heic";
  return "image/jpeg";
}

function toAbsoluteMediaUrl(url) {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${API_BASE}${url.startsWith("/") ? "" : "/"}${url}`;
}

export function createDamageReport({ landlord_id, description, location, priority, images=[] }) {
  const fd = new FormData();
  fd.append("landlord_id", String(landlord_id));
  fd.append("description", description || "");
  fd.append("location", location || "");
  fd.append("priority", priority || "medium");

  images.forEach((uri, index) => {
    fd.append("uploaded_images", {
      uri,
      name: `damage_${Date.now()}_${index}.jpg`,
      type: guessImageType(uri),
    });
  });

  return client.post("/reports/api/damage-reports/create/", fd, {
    headers: { "Content-Type": "multipart/form-data" },
  });
}

export function getMyDamageReports(params = {}) {
  return client.get("/reports/api/damage-reports/my/", { params });
}

export function getLandlordDamageReports(params = {}) {
  return client.get("/reports/api/damage-reports/landlord/", { params });
}

export function addDamageReportNote(reportId, landlord_note) {
  return client.patch(`/reports/api/damage-reports/${reportId}/add-note/`, { landlord_note });
}

export function startDamageFix(reportId) {
  return client.patch(`/reports/api/damage-reports/${reportId}/start-fix/`);
}

export function resolveDamageReport(reportId) {
  return client.patch(`/reports/api/damage-reports/${reportId}/resolve/`);
}

export function deleteDamageReport(reportId) {
  return client.delete(`/reports/api/damage-reports/${reportId}/delete/`);
}

export { toAbsoluteMediaUrl };

 // Profile helpers
export function getProfile() {
  return client.get("/api/profile/");
}
export function updateProfile(formData) {
  // When sending FormData with files, we need to remove the Content-Type header
  // so axios will automatically set it to multipart/form-data with the correct boundary
  return client.patch("/api/profile/", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}

// Password management
export function changePassword(passwordData) {
  return client.post("/api/auth/password-change/", passwordData);
}

export function deleteAccount() {
  return client.delete("/api/auth/delete-account/");
}

export function resetPasswordRequest(email) {
  return client.post(`/api/auth/password-reset/`, { email });
}

export function resetPasswordVerify(email, code) {
  return client.post(`/api/auth/password-reset/verify/`, { email, code });
}

export function resetPasswordConfirm(email, code, newPassword, confirmPassword) {
  return client.post(`/api/auth/password-reset/confirm/`, {
    email,
    code,
    new_password: newPassword,
    confirm_password: confirmPassword,
  });
}

// Hostel Blocks
export function getHostelBlocks(filters = {}) {
  return client.get("/api/hostel_blocks/", { params: filters });
}

export function getMyHostelBlocks(filters = {}) {
  // For authenticated landlords - returns only their own hostels
  return client.get("/api/my_hostel_blocks/", { params: filters });
}

export function createHostelBlock(formData) {
  // formData is a FormData object with files; use multipart/form-data
  return client.post("/api/hostel_blocks/create/", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}

export function getHostelBlock(blockId) {
  return client.get(`/api/hostel_block/${blockId}/`);
}

export function updateHostelBlock(blockId, payload) {
  return client.put(`/api/hostel_block/${blockId}/`, payload);
}

export function deleteHostelBlock(blockId) {
  return client.delete(`/api/hostel_block/${blockId}/`);
}

// Landlord Hostel Management - Active Tenants and Bedspace Management
export function getActiveTenants(blockId) {
  /**
   * Get all PAID tenants (active occupants) for a specific hostel block.
   * Fetches landlord applications and filters for PAID status.
   */
  return getLandlordApplications({ block_id: blockId }).then(res => {
    const apps = res?.data?.results || res?.data || [];
    const activeTenants = apps.filter(app => {
      const status = (app.status || "").toLowerCase();
      return status === "paid";
    });
    return { data: activeTenants };
  });
}

// Rooms
export function getRooms(blockId, filters = {}) {
  return client.get(`/api/hostel_blocks/${blockId}/rooms/`, { params: filters });
}

export function createRoom(blockId, payload) {
  return client.post(`/api/hostel_blocks/${blockId}/rooms/`, payload);
}

export function getRoom(roomId) {
  return client.get(`/api/rooms/${roomId}/`);
}

export function updateRoom(roomId, payload) {
  return client.put(`/api/rooms/${roomId}/`, payload);
}

export function deleteRoom(roomId) {
  return client.delete(`/api/rooms/${roomId}/`);
}

// Bedspaces
export function getBedspaces(roomId, filters = {}) {
  return client.get(`/api/rooms/${roomId}/bedspaces/`, { params: filters });
}

export function createBedspace(roomId, payload) {
  return client.post(`/api/rooms/${roomId}/bedspaces/`, payload);
}

export function getBedspace(bedspaceId) {
  return client.get(`/api/bedspace/${bedspaceId}/`);
}

export function updateBedspace(bedspaceId, payload) {
  return client.put(`/api/bedspace/${bedspaceId}/`, payload);
}

export function deleteBedspace(bedspaceId) {
  return client.delete(`/api/bedspace/${bedspaceId}/`);
}

// Applications
export function createApplication(payload) {
  return client.post("/apply/apply/", payload).then(res => {
    // Ensure we return data even if status is 201, 202, etc.
    console.log("Create application response status:", res.status);
    return res;
  });
}

export function getMyApplications(filters = {}) {
  return client.get("/apply/my-applications/", { params: filters });
}

export function getLandlordApplications(filters = {}) {
  return client.get("/apply/landlord/applications/", { params: filters });
}

export function reviewApplication(applicationId, payload) {
  return client.post(`/apply/application/${applicationId}/review/`, payload);
}

// Notifications
export function getNotifications(unreadOnly = false) {
  return client.get("/api/notifications/", { params: { unread_only: unreadOnly } });
}

export function getNotificationCount() {
  return client.get("/api/notification/count/");
}

export function markNotificationsRead(notificationIds = [], markAll = false) {
  return client.post("/api/notifications/mark-read/", {
    notification_ids: notificationIds,
    mark_all: markAll,
  });
}

// Contracts
export function getContractTemplates(filters = {}) {
  return client.get("/apply/contract-templates/", { params: filters });
}

export function createContractTemplate(payload) {
  return client.post("/apply/contract-templates/create/", payload);
}

export function createContract(payload) {
  return client.post("/apply/contracts/create/", payload);
}

export function getContract(contractId) {
  return client.get(`/apply/contracts/${contractId}/`);
}

export function fillContract(contractId, payload) {
  return client.patch(`/apply/contracts/${contractId}/fill/`, payload);
}

export function finalizeContract(contractId) {
  return client.post(`/apply/contracts/${contractId}/finalize/`);
}

// Deprecated: Use initiatePayment instead
export function payContract(contractId, payload) {
  return client.post(`/apply/contracts/${contractId}/pay/`, payload);
}

// Payments - new payment gateway integration
export function initiatePayment(contractId, paymentData) {
  /**
   * Initiate a payment for a finalized contract.
   * paymentData should contain:
   * - contract_id: number
   * - payment_method: 'mtn_momo' | 'airtel_money' | 'zamtel_kwacha' | 'bank_transfer' | 'card'
   * - phone_number: string (required for mobile money methods)
   */
  return client.post('/api/payments/initiate/', {
    contract_id: contractId,
    ...paymentData,
  });
}

export function verifyPayment(reference) {
  /**
   * Verify payment status after redirect from payment gateway.
   * reference: payment reference from initiatePayment response
   */
  return client.get(`/api/payments/verify/${reference}/`);
}

export function getPaymentHistory(filters = {}) {
  /**
   * Get current tenant's payment history.
   */
  return client.get('/api/payments/history/', { params: filters });
}

export function getLandlordPaymentHistory(filters = {}) {
  /**
   * Get landlord's received payments history.
   */
  return client.get('/api/payments/landlord/history/', { params: filters });
}

// Wishlist endpoints
export function getWishlist() {
  return client.get('/api/wishlist/');
}

export function addToWishlist(blockId) {
  return client.post('/api/wishlist/add/', { block_id: blockId });
}

export function removeFromWishlist(blockId) {
  return client.post('/api/wishlist/remove/', { block_id: blockId });
}

export default client;