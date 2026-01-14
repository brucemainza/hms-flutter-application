import axios from "axios";

// 1. Backend URL Configuration
export let API_BASE = "http://192.168.0.190:8000"; 

// 2. Create the Web Axios Client
const client = axios.create({
  baseURL: API_BASE,
  timeout: 20000,
  headers: { Accept: "application/json", "Content-Type": "application/json" },
});

// 3. Web-compatible Token logic (Replaces SecureStore with localStorage)
client.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem("accessToken");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch (error) {
    console.error("Auth interceptor error", error);
  }
  return config;
});

// Helper to change base at runtime
export function setApiBase(url) {
  API_BASE = url;
  client.defaults.baseURL = url;
}

/** * ALL BACKEND FUNCTIONS PORTED FROM MOBILE
 * These use the 'client' above to communicate with your Django backend.
 */

// Auth
export function login(credentials) {
  return client.post("/api/login/", credentials);
}

export function registerTenant(data) {
  return client.post("/api/register/tenant/", data);
}

export function registerLandlord(data) {
  return client.post("/api/register/landlord/", data);
}

export function logout() {
  return client.post("/api/logout/");
}

export function forgotPassword(email) {
  return client.post("/api/forgot-password/", { email });
}

export function changePassword(payload) {
  return client.post("/api/change-password/", payload);
}

// User & Profile
export function getProfile() {
  return client.get("/api/profile/");
}

export function updateProfile(data) {
  return client.patch("/api/profile/update/", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
}

// Admin Dashboard & Stats
export function getAssignedHostels() {
  return client.get("/apply/hostels/assigned/");
}

export function getAdminStats() {
  return client.get("/api/admin/stats/");
}

// Hostels
export function getHostels(params) {
  return client.get("/apply/hostels/", { params });
}

export function getHostel(id) {
  return client.get(`/apply/hostels/${id}/`);
}

export function createHostel(data) {
  return client.post("/apply/hostels/create/", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
}

export function updateHostel(id, data) {
  return client.patch(`/apply/hostels/${id}/update/`, data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
}

// Blocks & Rooms
export function getBlocks(hostelId) {
  return client.get(`/apply/hostels/${hostelId}/blocks/`);
}

export function createBlock(hostelId, data) {
  return client.post(`/apply/hostels/${hostelId}/blocks/create/`, data);
}

export function getRooms(blockId) {
  return client.get(`/apply/blocks/${blockId}/rooms/`);
}

export function createRoom(blockId, data) {
  return client.post(`/apply/blocks/${blockId}/rooms/create/`, data);
}

// Applications
export function getApplications(params) {
  return client.get("/apply/applications/", { params });
}

export function getApplication(id) {
  return client.get(`/apply/applications/${id}/`);
}

export function createApplication(data) {
  return client.post("/apply/applications/create/", data);
}

export function updateApplicationStatus(id, status, notes = "") {
  return client.patch(`/apply/applications/${id}/status/`, { status, notes });
}

// Maintenance
export function getMaintenanceRequests(params) {
  return client.get("/api/maintenance/", { params });
}

export function createMaintenanceRequest(data) {
  return client.post("/api/maintenance/create/", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
}

export function updateMaintenanceStatus(id, status, notes = "") {
  return client.patch(`/api/maintenance/${id}/status/`, { status, notes });
}

// Notifications
export function getNotifications() {
  return client.get("/api/notifications/");
}

export function getUnreadNotificationCount() {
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

export function payContract(contractId, payload) {
  return client.post(`/apply/contracts/${contractId}/pay/`, payload);
}

// Wishlist (Saved Hostels)
export function getWishlist() {
  return client.get('/api/wishlist/');
}

export function addToWishlist(blockId) {
  return client.post('/api/wishlist/add/', { block_id: blockId });
}

export function removeFromWishlist(blockId) {
  return client.delete(`/api/wishlist/remove/${blockId}/`);
}