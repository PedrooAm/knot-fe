"use client";

import { apiClient } from "./apiClient";
import type { User } from "@type/user";
import type { events as EventType } from "@type/event";
import type { eventParticipant } from "@type/eventParticipant";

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
  
  if (savedEmail) {
    try {
      const data = await apiClient(`/user/email/${encodeURIComponent(savedEmail)}`);
      if (data) {
        if (Array.isArray(data)) return data[0] ?? null;
        return data as User;
      }
    } catch (error) {
      console.warn("Could not fetch user by email:", error);
    }
  }
  return null;
};

export const getEvents = async (): Promise<EventType[]> => {
  if (typeof window === "undefined") return [];
  return apiClient("/event");
};

export const getEventsForUser = async (userId: string): Promise<EventType[]> => {
  if (typeof window === "undefined" || !userId || userId === "string") return [];
  
  try {
    const participatingEvents = await apiClient(`/Event/participating/${userId}`).catch(() => []);
    
    if (Array.isArray(participatingEvents)) {
      return participatingEvents;
    }
    
    return [];
  } catch (error) {
    console.error("Error fetching events for user:", error);
    return [];
  }
};

export const getParticipantsForEvent = async (eventId: string): Promise<eventParticipant[]> => {
  if (typeof window === "undefined" || !eventId || eventId === "undefined" || eventId === "string") return [];
  return apiClient(`/event/${eventId}/participants`);
};

export const updateInvitationStatus = async (
  eventId: string,
  userIds: string | string[],
  hasAccepted: boolean
): Promise<void> => {
  const idCandidates = (Array.isArray(userIds) ? userIds : [userIds])
    .map((id) => String(id || "").trim())
    .filter((id) => id && id !== "string");

  if (idCandidates.length === 0 || eventId === "string") return;

  for (const userId of idCandidates) {
    const endpoint = `/event/${eventId}/participants/${userId}`;
    try {
      return await apiClient(endpoint, {
        method: "PATCH",
        body: JSON.stringify({ hasAccepted, HasAccepted: hasAccepted }),
      });
    } catch {
      try {
        return await apiClient(endpoint, {
          method: "PATCH",
          body: JSON.stringify(hasAccepted),
        });
      } catch (e) {
        console.error(e);
      }
    }
  }
};