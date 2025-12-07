import axios from "axios";
import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";

const EXPO_EXTRA = Constants.expoConfig?.extra || {};
const DEFAULT_DEV_URLS = [
  // emulator common addresses — pick appropriate per environment
  "http://10.0.2.2:8000", // Android emulator
  "http://127.0.0.1:8000",
  "http://localhost:8000",
];

const API_BASE =
  EXPO_EXTRA.apiUrl || global.API_URL || "http://192.168.0.190:8000"; // replace with your dev server IP if needed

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

export async function clearAuthTokens() {
  await SecureStore.deleteItemAsync("accessToken");
  await SecureStore.deleteItemAsync("refreshToken");
}

// Auth endpoints
export async function loginRequest(username, password) {
  const res = await axios.post(`${API_BASE}/api/token/`, { username, password });
  const { access, refresh } = res.data;
  await setAuthTokens({ access, refresh });
  return res.data;
}

export async function logoutRequest() {
  try {
    const refresh = await SecureStore.getItemAsync("refreshToken");
    if (refresh) {
      // send refresh token so backend can blacklist/revoke it
      await axios.post(`${API_BASE}/api/auth/logout/`, { refresh });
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

// Registers (handle JSON or multipart if imageUri provided)
export async function registerLandlord(payload = {}, imageUri = null) {
  if (imageUri) {
    const fd = new FormData();
    Object.keys(payload).forEach((k) => {
      if (payload[k] !== undefined && payload[k] !== null) fd.append(k, payload[k]);
    });
    fd.append("profile_image", {
      uri: imageUri,
      name: "profile.jpg",
      type: "image/jpeg",
    });
    return axios.post(`${API_BASE}/api/register/landlord/`, fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }
  return axios.post(`${API_BASE}/api/register/landlord/`, payload);
}
 
export async function registerTenant(payload = {}, profileImageUri = null, studentIdImageUri = null) {
  if (profileImageUri || studentIdImageUri) {
    const fd = new FormData();

    // Append all payload fields (payload keys should already match backend names)
    Object.keys(payload).forEach((k) => {
      if (payload[k] !== undefined && payload[k] !== null) {
        fd.append(k, payload[k]);
      }
    });

    // Append profile picture using backend field name 'profile_picture'
    if (profileImageUri) {
      fd.append("profile_picture", {
        uri: profileImageUri,
        name: "profile.jpg",
        type: "image/jpeg",
      });
    }

    // Append student ID image using backend field name 'studentid'
    if (studentIdImageUri) {
      fd.append("studentid", {
        uri: studentIdImageUri,
        name: "student_id.jpg",
        type: "image/jpeg",
      });
    }

    // Do not set Content-Type manually; let axios set the multipart boundary
    return axios.post(`${API_BASE}/api/register/tenant/`, fd);
  }

  return axios.post(`${API_BASE}/api/register/tenant/`, payload);
 }
 
 // Profile helpers
export function getProfile() {
  return client.get("/api/profile/");
}
export function updateProfile(formData) {
  // expects FormData when uploading files
  return client.put("/api/profile/", formData, { headers: { "Content-Type": "multipart/form-data" } });
}

// Password management
export function changePassword(oldPassword, newPassword) {
  return client.post("/api/auth/password-change/", { old_password: oldPassword, new_password: newPassword });
}

export function resetPasswordRequest(email) {
  return axios.post(`${API_BASE}/api/auth/password-reset/`, { email });
}

export function resetPasswordConfirm(uid, token, newPassword) {
  return axios.post(`${API_BASE}/api/auth/password-reset/confirm/`, { uid, token, new_password: newPassword });
}

// Hostel Blocks
export function getHostelBlocks(filters = {}) {
  return client.get("/api/hostel_blocks/", { params: filters });
}

export function createHostelBlock(payload) {
  return client.post("/api/hostel_blocks/", payload);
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
  return client.post("/apply/apply/", payload);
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

export function payContract(contractId, payload) {
  return client.post(`/apply/contracts/${contractId}/pay/`, payload);
}

export default client;