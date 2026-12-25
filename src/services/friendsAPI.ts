import { BASE_URL } from "@/config/api";
import type { Friend } from "@/types/Friend";
import type { IncomingFriendRequest } from "@/types/IncomingFriendRequest";
import type { RelationshipStatus } from "@/types/RelationshipStatus";
import { ApiError } from "./authAPI";

type SendFriendRequestResponse = {
  status: "pending";
  createdAt: string;
};

type AcceptFriendRequestResponse = {
  status: "accepted";
  createdAt: string;
};

type DeclineFriendRequestResponse = {
  status: "declined";
  createdAt: string;
};

export async function getFriendRequests(
  token: string,
): Promise<IncomingFriendRequest[]> {
  const response = await fetch(`${BASE_URL}/friends/requests/incoming`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      data.error || "Unable to Get Friend Requests",
      response.status,
    );
  }

  return data;
}

export async function sendFriendRequest(
  receiverId: string,
  token: string,
): Promise<SendFriendRequestResponse> {
  const response = await fetch(`${BASE_URL}/friends/request`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ receiverId }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new ApiError(
      data.error || "Unable to Create Friend Request",
      response.status,
    );
  }

  return data;
}

export async function acceptFriendRequest(
  senderId: string,
  token: string,
): Promise<AcceptFriendRequestResponse> {
  const response = await fetch(
    `${BASE_URL}/friends/requests/${senderId}/accept`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
  const data = await response.json();
  if (!response.ok) {
    throw new ApiError(
      data.error || "Unable to Accept Friend Request",
      response.status,
    );
  }

  return data;
}

export async function getFriendsList(token: string): Promise<Friend[]> {
  const response = await fetch(`${BASE_URL}/friends`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new ApiError(
      data.error || "Unable to Retrieve Friends List",
      response.status,
    );
  }

  return data;
}

export async function removeFriend(
  friendId: string,
  token: string,
): Promise<void> {
  const response = await fetch(`${BASE_URL}/friends/${friendId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const data = await response.json();

    throw new ApiError(
      data.error || "Unable to Remove Friend",
      response.status,
    );
  }
}

export async function declineFriendRequest(
  senderId: string,
  token: string,
): Promise<DeclineFriendRequestResponse> {
  const response = await fetch(
    `${BASE_URL}/friends/requests/${senderId}/decline`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
  const data = await response.json();
  if (!response.ok) {
    throw new ApiError(
      data.error || "Unable to Decline Friend Request",
      response.status,
    );
  }

  return data;
}

export async function getRelationshipStatus(
  runnerId: string,
  token: string,
): Promise<RelationshipStatus> {
  const response = await fetch(
    `${BASE_URL}/friends/relationships/${runnerId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
  const data = await response.json();
  if (!response.ok) {
    throw new ApiError(
      data.error || "Unable to get Relationship Status",
      response.status,
    );
  }

  return data.relationship;
}

export async function cancelFriendRequest(
  receiverId: string,
  token: string,
): Promise<void> {
  const response = await fetch(
    `${BASE_URL}/friends/requests/${receiverId}/cancel`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    const data = await response.json();

    throw new ApiError(
      data.error || "Unable to Cancel Friend Request",
      response.status,
    );
  }
}
