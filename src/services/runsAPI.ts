import { BASE_URL } from "@/config/api";
import type { RunDetails } from "@/types/RunDetails";
import { ApiError } from "./authAPI";

export async function getRunDetails(
  runId: string,
  token: string,
): Promise<RunDetails> {
  const response = await fetch(`${BASE_URL}/runs/${runId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      data.error || "Unable to load Run Event Details",
      response.status,
    );
  }

  return data;
}
