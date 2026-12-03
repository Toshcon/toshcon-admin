import axios from "axios";

export function requestErrorMessage(error: unknown, fallback = "Something went wrong. Please try again.") {
  if (!axios.isAxiosError<{ message?: unknown }>(error)) return fallback;
  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") return "The request took too long. Please try again.";
  if (!error.response) return "We couldn’t connect to the server. Check your connection and try again.";
  const status = error.response.status;
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You don’t have permission to do this. Please contact your administrator.";
  if (status === 404) return "This record could not be found. It may have been removed.";
  if (status === 429) return "Too many requests. Please wait a moment and try again.";
  if (status >= 500) return "The service is temporarily unavailable. Please try again shortly.";
  const message = error.response.data?.message;
  return typeof message === "string" && message.trim() ? message : fallback;
}
