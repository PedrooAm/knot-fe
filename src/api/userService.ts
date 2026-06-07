"use client";

import { apiClient } from "./apiClient";
import type { User } from "@type/user";
import type { events as EventType } from "@type/event";
import type { eventParticipant } from "@type/eventParticipant";

const parseJwt = (token: string): Record<string, unknown> | null => {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => `%${(`00${c.charCodeAt(0).toString(16)}`).slice(-2)}`)
        .join("")
    );

    return JSON.parse(decoded);
  } catch {
    return null;
  }
};

export const getUsers = async (): Promise<User[]> => {
  if (typeof window === "undefined") return [];
  const token = localStorage.getItem("token");
  if (!token) return [];


  return apiClient("/user");
};

export const getCurrentUser = async (): Promise<User | null> => {
  if (typeof window === "undefined") return null;

  const token = localStorage.getItem("token");
  if (!token) return null;

  const savedEmail = localStorage.getItem("email");
  const tokenPayload = parseJwt(token);
  
  const email =
    savedEmail ||
    (typeof tokenPayload?.email === "string" ? tokenPayload.email : null) ||
    (typeof tokenPayload?.sub === "string" ? tokenPayload.sub : null) ||
    (typeof tokenPayload?.unique_name === "string" ? tokenPayload.unique_name : null);

  if (email) {
    try {
      const data = await apiClient(`/user/email/${encodeURIComponent(email)}`);
      if (data) {
        if (Array.isArray(data)) return data[0] ?? null;
        if (typeof data === "object" && "user" in data) {
          return (data as { user: User }).user;
        }
        return data as User;
      }
    } catch (error) {
      console.warn("Could not fetch user by email:", error);
    }
  }

  const users = await getUsers();
  if (!email) return null;

  return (
    users.find((user) =>
      !!user.email && user.email.toLowerCase() === email.toLowerCase()
    ) ?? null
  );
};

export const getEvents = async (): Promise<EventType[]> => {
  if (typeof window === "undefined") return [];
  return apiClient("/event");
};

export const getEventsForUser = async (userId: string): Promise<EventType[]> => {
  if (typeof window === "undefined" || !userId) return [];
  return apiClient(`/event/participating/${userId}`);
};

export const getParticipantsForEvent = async (eventId: string): Promise<eventParticipant[]> => {
  if (typeof window === "undefined" || !eventId || eventId === "undefined") return [];
  
  const cleanId = String(eventId).trim();
  return apiClient(`/event/${cleanId}/participants`);
};

export const updateInvitationStatus = async (
  eventId: string,
  userIds: string | string[],
  hasAccepted: boolean
): Promise<void> => {
  const idCandidates = (Array.isArray(userIds) ? userIds : [userIds])
    .map((id) => String(id || "").trim())
    .filter(Boolean);

  let lastError: unknown;

  for (const userId of idCandidates) {
    const endpoint = `/event/${eventId}/participants/${userId}`;

    try {
      return await apiClient(endpoint, {
        method: "PATCH",
        body: JSON.stringify({ hasAccepted, HasAccepted: hasAccepted }),
      });
    } catch (objectPayloadError) {
      lastError = objectPayloadError;

      try {
        return await apiClient(endpoint, {
          method: "PATCH",
          body: JSON.stringify(hasAccepted),
        });
      } catch (booleanPayloadError) {
        lastError = booleanPayloadError;
      }
    }
  }

  throw lastError ?? new Error("No participant id was available for invitation update.");
};
