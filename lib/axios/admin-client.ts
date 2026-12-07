import "client-only";
import axios from "axios";

export const adminClient = axios.create({ baseURL: "/api/admin", timeout: 15_000 });
adminClient.interceptors.response.use((response) => response, (error) => {
  if (axios.isAxiosError(error) && error.response?.status === 401 && typeof window !== "undefined") window.dispatchEvent(new Event("admin-session-expired"));
  return Promise.reject(error);
});
