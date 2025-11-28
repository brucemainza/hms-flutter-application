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
  EXPO_EXTRA.apiUrl || global.API_URL || DEFAULT_DEV_URLS[0];

const client = axios.create({
  baseURL: API_BASE,
  timeout: 20000,
  headers: { Accept: "application/json" },
});

// attach token to requests
client.interceptors.request.use(async (config) => {
  try {
    const token = await SecureStore.getItemAsync("authToken");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch (e) {}
  return config;
});

client.interceptors.response.use(
  (res) => res,
  async (error) => {
    // central error handling spot, useful for refresh logic
    return Promise.reject(error);
  }
);

export async function setAuthToken(token) {
  if (token) {
    await SecureStore.setItemAsync("authToken", token);
  } else {
    await SecureStore.deleteItemAsync("authToken");
  }
}

export async function getAuthToken() {
  return SecureStore.getItemAsync("authToken");
}

export default client;