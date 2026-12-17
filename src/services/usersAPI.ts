import { BASE_URL } from "@/config/api";
import type { PublicProfile } from "@/types/PublicProfile";
import { ApiError } from "./authAPI";

export async function getPublicProfile(
  userId: string,
  token: string,
): Promise<PublicProfile> {
  const response = await fetch(`${BASE_URL}/users/${userId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      data.error || "Unable to load runner profile",
      response.status,
    );
  }

  return data;
}
