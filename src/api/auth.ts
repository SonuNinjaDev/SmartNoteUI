import { getStoredRefreshToken, request } from "./client";

export interface User {
  id: string;
  email: string;
  full_name: string | null;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

export function registerUser(payload: {
  email: string;
  password: string;
  fullName?: string;
}): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      email: payload.email,
      password: payload.password,
      full_name: payload.fullName?.trim() || null,
    }),
  });
}

export function loginUser(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchCurrentUser(): Promise<User> {
  return request<User>("/auth/me");
}

export async function logoutUser(): Promise<void> {
  const refreshToken = getStoredRefreshToken();
  if (!refreshToken) return;

  try {
    await request<{ detail: string }>("/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
  } catch {
    // Ignore logout network/token errors so local sign-out always completes.
  }
}
