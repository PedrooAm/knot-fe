"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { getCurrentUser, getEventsForUser, getParticipantsForEvent, getEvents } from "@api/userService";
import User from "@type/user";
import type { events as EventType } from "@type/event";
import type { eventParticipant } from "@type/eventParticipant";

const parseJwtId = (token: string): string | null => {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(atob(base64));
    
    return (
      decoded.sub || 
      decoded.id || 
      decoded.nameid || 
      decoded.userId ||
            decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] || 
      null
    );
  } catch {
    return null;
  }
};

type UserContextType = {
  currentUser: User | null;
  currentUserId: string;
  eventsList: EventType[];
  participantsList: eventParticipant[];
  loading: boolean;
  setCurrentUser: React.Dispatch<React.SetStateAction<User | null>>;
  setEventsList: React.Dispatch<React.SetStateAction<EventType[]>>;
  refreshData: () => Promise<void>;
};

export const UserContext = createContext<UserContextType | null>(null);

export const useUserContext = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUserContext must be used within a UserProvider");
  }
  return context;
};

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [eventsList, setEventsList] = useState<EventType[]>([]);
  const [participantsList, setParticipantsList] = useState<eventParticipant[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAppData = useCallback(async () => {
    try {
      setLoading(true);

      const fetchedCurrentUser = await getCurrentUser();
      setCurrentUser(fetchedCurrentUser);

      let profileId = String(fetchedCurrentUser?.id || (fetchedCurrentUser as any)?.Id || "").trim();
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const fallbackTokenId = token ? parseJwtId(token) : null;
      
      const activeUserId = profileId || fallbackTokenId || "";
      setCurrentUserId(activeUserId);

      const fetchParticipantsForEventsList = async (events: EventType[]) => {
        if (!events || events.length === 0) return [];
        
        const participantPromises = events.map(event => {
          const targetEventId = (event as any).id;
          if (!targetEventId) return Promise.resolve([]);

          return getParticipantsForEvent(String(targetEventId)).catch(() => []);
        });

        const nestedParticipants = await Promise.all(participantPromises);
        return nestedParticipants.flat();
      };

      if (activeUserId && activeUserId !== "string") {
        
        const fetchedParticipatingEvents = await getEventsForUser(activeUserId).catch(() => []);

        const allEvents = await getEvents().catch(() => []);

        const createdByUser = Array.isArray(allEvents)
          ? allEvents.filter((e: any) => {
              const creatorId = String(
                e?.creatorId ?? e?.CreatorId ?? e?.creatorUserId ?? e?.CreatorUserId ?? e?.createdBy ?? e?.createdById ?? e?.CreatedById ?? ""
              ).trim().toLowerCase();
              return creatorId !== "" && creatorId === activeUserId.toLowerCase();
            })
          : [];

        const mergedEvents: any[] = Array.isArray(fetchedParticipatingEvents) ? [...fetchedParticipatingEvents] : [];
        const existingIds = new Set(mergedEvents.map((ev: any) => String(ev?.id ?? ev?.Id ?? "")));

        for (const ev of createdByUser) {
          const evId = String(ev?.id ?? ev?.Id ?? "").trim();
          if (evId && !existingIds.has(evId)) {
            mergedEvents.push(ev);
            existingIds.add(evId);
          }
        }

        setEventsList(mergedEvents || []);

        const allParticipants = await fetchParticipantsForEventsList(mergedEvents || []);
        setParticipantsList(allParticipants);
      } else {
        setCurrentUserId("");
        setEventsList([]);
        setParticipantsList([]);
      }

    } catch (error) {
      console.error("Failed to fetch app data from database:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppData();
  }, [fetchAppData]);

  return (
    <UserContext.Provider
      value={{
        currentUser,
        currentUserId,
        eventsList,
        participantsList,
        loading,
        setCurrentUser,
        setEventsList,
        refreshData: fetchAppData,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};