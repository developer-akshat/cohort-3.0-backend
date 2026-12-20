import axios from "axios";

const authClient = axios.create({
  baseURL: "/api/v1/auth",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

/**
 * Extracts the backend message from an Axios error.
 * @param {unknown} error
 * @returns {string}
 */
export function getApiErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || "Something went wrong. Please try again.";
  }
  return "Something went wrong. Please try again.";
}

/**
 * Creates an account.
 * @param {{name: string, email: string, password: string}} credentials
 */
export async function registerRequest(credentials) {
  const { data } = await authClient.post("/register", credentials);
  return data.data;
}

/**
 * Signs in to an existing account.
 * @param {{email: string, password: string}} credentials
 */
export async function loginRequest(credentials) {
  const { data } = await authClient.post("/login", credentials);
  return data.data;
}

/**
 * Requests a new access token using the HTTP-only refresh cookie.
 */
export async function refreshRequest() {
  const { data } = await authClient.post("/refresh");
  return data.data;
}

/**
 * Loads the current user's profile.
 * @param {string} accessToken
 */
export async function currentUserRequest(accessToken) {
  const { data } = await authClient.get("/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return data.data.user;
}

/**
 * Invalidates the current session cookie.
 */
export async function logoutRequest() {
  const { data } = await authClient.post("/logout");
  return data;
}
