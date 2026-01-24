import axios from "axios";
import { Platform } from "react-native";
import Constants from "expo-constants";

// ==========================================
// STORAGE ADAPTER - Works on Web & Mobile
// ==========================================

const Storage = {
  async getItem(key) {
    if (Platform.OS === 'web') {
      // Use localStorage on web
      try {
        return localStorage.getItem(key);
      } catch (e) {
        console.error('LocalStorage getItem error:', e);
        return null;
      }
    } else {
      // Use SecureStore on native
      const SecureStore = require('expo-secure-store');
      try {
        return await SecureStore.getItemAsync(key);
      } catch (e) {
        console.error('SecureStore getItem error:', e);
        return null;
      }
    }
  },

  async setItem(key, value) {
    if (Platform.OS === 'web') {
      // Use localStorage on web
      try {
        localStorage.setItem(key, value);
      } catch (e) {
        console.error('LocalStorage setItem error:', e);
      }
    } else {
      // Use SecureStore on native
      const SecureStore = require('expo-secure-store');
      try {
        await SecureStore.setItemAsync(key, value);
      } catch (e) {
        console.error('SecureStore setItem error:', e);
      }
    }
  },

  async deleteItem(key) {
    if (Platform.OS === 'web') {
      // Use localStorage on web
      try {
        localStorage.removeItem(key);
      } catch (e) {
        console.error('LocalStorage deleteItem error:', e);
      }
    } else {
      // Use SecureStore on native
      const SecureStore = require('expo-secure-store');
      try {
        await SecureStore.deleteItemAsync(key);
      } catch (e) {
        console.error('SecureStore deleteItem error:', e);
      }
    }
  },
};

// ==========================================
// API CONFIGURATION
// ==========================================

const EXPO_EXTRA = Constants.expoConfig?.extra || {};
const DEFAULT_DEV_URLS = [
  "http://10.0.2.2:8000", // Android emulator
  "http://127.0.0.1:8000",
  "http://localhost:8000",
  "http://localhost:8081",  
  "http://192.168.43.114:8000",
];

export let API_BASE =
  EXPO_EXTRA.apiUrl || global.API_URL || "http://localhost:8000";

export function setApiBase(url) {
  API_BASE = url;
  client.defaults.baseURL = url;
}

// ==========================================
// AXIOS CLIENT
// ==========================================

const client = axios.create({
  baseURL: API_BASE,
  timeout: 20000,
  headers: { Accept: "application/json", "Content-Type": "application/json" },
});

// Attach access token to requests
client.interceptors.request.use(async (config) => {
  try {
    const token = await Storage.getItem("accessToken");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch (e) {
    console.error('Error getting access token:', e);
  }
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
        const refresh = await Storage.getItem("refreshToken");
        if (!refresh) throw new Error("No refresh token available");

        const resp = await axios.post(`${API_BASE}/api/token/refresh/`, { refresh });
        const newAccess = resp.data.access;
        await Storage.setItem("accessToken", newAccess);
        processQueue(null, newAccess);
        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        return axios(originalRequest);
      } catch (err) {
        processQueue(err, null);
        await Storage.deleteItem("accessToken");
        await Storage.deleteItem("refreshToken");
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// ==========================================
// TOKEN HELPERS
// ==========================================

export async function setAuthTokens({ access, refresh }) {
  if (access) await Storage.setItem("accessToken", access);
  if (refresh) await Storage.setItem("refreshToken", refresh);
}

export async function getAuthToken() {
  return await Storage.getItem("accessToken");
}

export async function clearAuthTokens() {
  await Storage.deleteItem("accessToken");
  await Storage.deleteItem("refreshToken");
}

export async function completeAuthWipe() {
  console.log("🔥 STARTING COMPLETE AUTH WIPE...");
  
  const secureStoreKeys = [
    "accessToken",
    "refreshToken",
    "userProfile",
    "userId",
    "userName",
  ];
  
  for (const key of secureStoreKeys) {
    try {
      await Storage.deleteItem(key);
      console.log(`  ✓ Storage: Deleted ${key}`);
    } catch (e) {
      console.log(`  ℹ️ Storage: ${key} not found`);
    }
  }
  
  client.defaults.headers.common["Authorization"] = "";
  console.log(`  ✓ Axios: Cleared Authorization header`);
  
  isRefreshing = false;
  failedQueue = [];
  console.log(`  ✓ Interceptors: Reset refresh state`);
  
  console.log("✅ COMPLETE AUTH WIPE FINISHED");
  return true;
}

// ==========================================
// AUTH ENDPOINTS
// ==========================================

export async function loginRequest(identifier, password) {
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
    const refresh = await Storage.getItem("refreshToken");
    if (refresh) {
      await client.post(`/api/auth/logout/`, { refresh });
    } else {
      await client.post("/api/auth/logout/");
    }
  } catch (e) {
    console.error('Logout error:', e);
  } finally {
    await clearAuthTokens();
  }
}

// ==========================================
// REGISTER LANDLORD
// ==========================================

export async function registerLandlord(payload = {}, profileImageUri = null, signatureUri = null) {
  try {
    console.log("=== REGISTER LANDLORD ===");
    console.log("Original payload:", payload);
    console.log("Profile image URI:", profileImageUri);
    
    const registrationPayload = {};
    Object.keys(payload).forEach(k => {
      let value = payload[k];
      
      if (Array.isArray(value)) {
        value = value[0] || '';
      }
      
      if (value !== undefined && value !== null) {
        registrationPayload[k] = String(value).trim();
      }
    });
    
    console.log("Processed payload:", registrationPayload);
    
    const fd = new FormData();

    Object.entries(registrationPayload).forEach(([key, value]) => {
      if (value && value !== "") {
        fd.append(key, value);
        console.log(`FormData field: ${key} = ${value}`);
      }
    });

    if (profileImageUri) {
      console.log("Adding profile picture...");
      
      if (Platform.OS === 'web') {
        // For web, profileImageUri might be a File object or base64
        // If it's a File object from input element
        if (profileImageUri instanceof File) {
          fd.append("profile_picture", profileImageUri);
        } else {
          // Handle base64 or other formats
          const response = await fetch(profileImageUri);
          const blob = await response.blob();
          fd.append("profile_picture", blob, 'profile.jpg');
        }
      } else {
        // For mobile
        const filename = profileImageUri.split('/').pop() || 'profile.jpg';
        const type = filename.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
        
        fd.append("profile_picture", {
          uri: profileImageUri,
          name: filename,
          type: type,
        });
      }
      console.log(`Added profile_picture`);
    }

    if (signatureUri) {
      console.log("Adding landlord signature...");
      
      if (Platform.OS === 'web') {
        if (signatureUri instanceof File) {
          fd.append("landlord_signature", signatureUri);
        } else {
          const response = await fetch(signatureUri);
          const blob = await response.blob();
          fd.append("landlord_signature", blob, 'signature.png');
        }
      } else {
        const rawName = signatureUri.split('/').pop() || 'signature.png';
        const hasExt = /\.[a-zA-Z0-9]+$/.test(rawName);
        const filename = hasExt ? rawName : `${rawName}.png`;
        const type = filename.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';

        fd.append("landlord_signature", {
          uri: signatureUri,
          name: filename,
          type: type,
        });
      }
      console.log(`Added landlord_signature`);
    }

    console.log("Sending FormData request...");
    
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
    
    let errorDetails = {
      message: error.message,
      code: error.code,
    };
    
    if (error.response) {
      errorDetails.status = error.response.status;
      errorDetails.data = error.response.data;
    }
    
    console.error("Error details:", JSON.stringify(errorDetails, null, 2));
    
    const enhancedError = new Error(`Registration failed: ${errorDetails.message}`);
    enhancedError.details = errorDetails;
    throw enhancedError;
  }
}

// ==========================================
// REGISTER TENANT
// ==========================================

export async function registerTenant(payload = {}, profileImageUri = null, studentIdImageUri = null) {
  try {
    console.log("=== REGISTER TENANT ===");
    console.log("Original payload:", payload);
    
    const registrationPayload = {};
    Object.keys(payload).forEach(k => {
      let value = payload[k];
      
      if (Array.isArray(value)) {
        value = value[0] || '';
      }
      
      if (value !== undefined && value !== null) {
        registrationPayload[k] = String(value).trim();
      }
    });
    
    console.log("Processed payload:", registrationPayload);
    
    const fd = new FormData();

    Object.entries(registrationPayload).forEach(([key, value]) => {
      if (value && value !== "") {
        fd.append(key, value);
      }
    });

    if (profileImageUri) {
      if (Platform.OS === 'web') {
        if (profileImageUri instanceof File) {
          fd.append("profile_picture", profileImageUri);
        } else {
          const response = await fetch(profileImageUri);
          const blob = await response.blob();
          fd.append("profile_picture", blob, 'profile.jpg');
        }
      } else {
        const filename = profileImageUri.split('/').pop() || 'profile.jpg';
        const type = filename.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
        
        fd.append("profile_picture", {
          uri: profileImageUri,
          name: filename,
          type: type,
        });
      }
    }

    if (studentIdImageUri) {
      if (Platform.OS === 'web') {
        if (studentIdImageUri instanceof File) {
          fd.append("studentid", studentIdImageUri);
        } else {
          const response = await fetch(studentIdImageUri);
          const blob = await response.blob();
          fd.append("studentid", blob, 'student_id.jpg');
        }
      } else {
        const filename = studentIdImageUri.split('/').pop() || 'student_id.jpg';
        const type = filename.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
        
        fd.append("studentid", {
          uri: studentIdImageUri,
          name: filename,
          type: type,
        });
      }
    }

    console.log("Sending FormData request...");
    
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
    
    let errorDetails = {
      message: error.message,
      code: error.code,
    };
    
    if (error.response) {
      errorDetails.status = error.response.status;
      errorDetails.data = error.response.data;
    }
    
    console.error("Error details:", JSON.stringify(errorDetails, null, 2));
    
    const enhancedError = new Error(`Registration failed: ${errorDetails.message}`);
    enhancedError.details = errorDetails;
    throw enhancedError;
  }
}

// ==========================================
// PROFILE ENDPOINTS
// ==========================================

export function getProfile() {
  return client.get("/api/profile/");
}

export function updateProfile(formData) {
  return client.patch("/api/profile/", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}

// ==========================================
// PASSWORD MANAGEMENT
// ==========================================

export function changePassword(passwordData) {
  return client.post("/api/auth/password-change/", passwordData);
}

export function deleteAccount() {
  return client.delete("/api/auth/delete-account/");
}

export function resetPasswordRequest(email) {
  return client.post(`/api/auth/password-reset/`, { email });
}

export function resetPasswordConfirm(uid, token, newPassword) {
  return client.post(`/api/auth/password-reset/confirm/`, { uid, token, new_password: newPassword });
}

// ==========================================
// HOSTEL BLOCKS
// ==========================================

export function getHostelBlocks(filters = {}) {
  return client.get("/api/hostel_blocks/", { params: filters });
}

export function getMyHostelBlocks(filters = {}) {
  return client.get("/api/my_hostel_blocks/", { params: filters });
}

export function createHostelBlock(formData) {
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

// ==========================================
// ROOMS
// ==========================================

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

// ==========================================
// BEDSPACES
// ==========================================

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

// ==========================================
// APPLICATIONS
// ==========================================

export function createApplication(payload) {
  return client.post("/apply/apply/", payload).then(res => {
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

// ==========================================
// NOTIFICATIONS
// ==========================================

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

// ==========================================
// CONTRACTS
// ==========================================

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

export function payContract(contractId, payload) {
  return client.post(`/apply/contracts/${contractId}/pay/`, payload);
}

// ==========================================
// WISHLIST
// ==========================================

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
