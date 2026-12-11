import { BASE_URL } from "@/config/api";
import type { LoginResponse } from "@/types/Auth";

export async function loginUser(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Unable to log in");
  }

  return data;
}

export async function logoutUser(token: string): Promise<void> {
  const response = await fetch(`${BASE_URL}/auth/logout`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    throw new Error("Unable to log out");
  }
}
