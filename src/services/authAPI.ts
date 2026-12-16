import { BASE_URL } from "@/config/api";
import type {
  CurrentUserResponse,
  LoginResponse,
  RegisterResponse,
} from "@/types/Auth";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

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

export async function getCurrentUser(
  token: string,
): Promise<CurrentUserResponse> {
  const response = await fetch(`${BASE_URL}/auth/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      data.error || "Unable to verify session",
      response.status,
    );
  }

  return data;
}

export async function registerUser(
  displayName: string,
  email: string,
  password: string,
): Promise<RegisterResponse> {
  const response = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ displayName, email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Unable to register");
  }

  return data;
}
