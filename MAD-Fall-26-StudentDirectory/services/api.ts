// services/api.ts
import axios from "axios";

const BASE_URL = "http://192.168.168.250:3000";

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 8000,
  headers: {
    "Content-Type": "application/json",
  },
});
