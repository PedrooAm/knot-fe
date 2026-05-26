"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { getCurrentUser, getEvents, getEventsForUser, getEventsByCreator, getParticipantsForEvent } from "@api/userService";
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
      decoded.uid ||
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

      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const userId = token ? parseJwtId(token) : null;

      const fetchParticipantsForEventsList = async (events: EventType[]) => {
        if (!events || events.length === 0) return [];
        
        const participantPromises = events.map(event => {
          const targetEventId = (event as any).id || (event as any).Id || (event as any).eventId || (event as any).EventId;
          
          if (!targetEventId) return Promise.resolve([]);

          return getParticipantsForEvent(String(targetEventId)).catch(err => {
            console.error(`Failed to fetch participants for event ${targetEventId}:`, err);
            return []; 
          });
        });

        const nestedParticipants = await Promise.all(participantPromises);
        return nestedParticipants.flat();
      };

      const targetUid = userId || (fetchedCurrentUser?.id || (fetchedCurrentUser as any)?.Id);

      if (targetUid) {
        setCurrentUserId(String(targetUid));

        const [participatingEvents, createdEvents, allEvents] = await Promise.all([
          getEventsForUser(String(targetUid)),
          getEventsByCreator(String(targetUid)),
          getEvents()
        ]);

        const rawCreated = Array.isArray(createdEvents) 
          ? createdEvents 
          : (createdEvents && typeof createdEvents === "object" && "items" in createdEvents) 
            ? (createdEvents as any).items 
            : [];

        const uniqueEventsMap = new Map<string, any>();
        const allEventsArray = Array.isArray(allEvents)
          ? allEvents
          : (allEvents && typeof allEvents === "object" && "items" in allEvents)
            ? (allEvents as any).items
            : [];

        (participatingEvents || []).forEach((ev: any) => {
          const idKey = String(ev.id || ev.Id || "").toLowerCase().trim();
          if (idKey) uniqueEventsMap.set(idKey, { ...ev, __fromParticipating: true });
        });

        rawCreated.forEach((ev: any) => {
          const idKey = String(ev.id || ev.Id || "").toLowerCase().trim();
          if (idKey) {
            const existing = uniqueEventsMap.get(idKey);
            uniqueEventsMap.set(
              idKey,
              existing
                ? { ...ev, ...existing, __fromCreated: true }
                : { ...ev, __fromCreated: true }
            );
          }
        });

        const discoveryEventsMap = new Map<string, any>(uniqueEventsMap);
        allEventsArray.forEach((ev: any) => {
          const idKey = String(ev.id || ev.Id || "").toLowerCase().trim();
          if (idKey && !discoveryEventsMap.has(idKey)) {
            discoveryEventsMap.set(idKey, ev);
          }
        });

        const allParticipants = await fetchParticipantsForEventsList(
          Array.from(discoveryEventsMap.values())
        );

        const currentUserParticipantEventIds = new Set(
          allParticipants
            .filter((participant: any) => {
              const participantUserId = String(
                participant.userId || participant.UserId || ""
              ).toLowerCase().trim();
              return participantUserId === String(targetUid).toLowerCase().trim();
            })
            .map((participant: any) =>
              String(participant.eventId || participant.EventId || "")
                .toLowerCase()
                .trim()
            )
            .filter(Boolean)
        );

        allEventsArray.forEach((ev: any) => {
          const idKey = String(ev.id || ev.Id || "").toLowerCase().trim();
          if (idKey && currentUserParticipantEventIds.has(idKey) && !uniqueEventsMap.has(idKey)) {
            uniqueEventsMap.set(idKey, { ...ev, __fromParticipating: true });
          }
        });

        const combinedList = Array.from(uniqueEventsMap.values());
        setEventsList(combinedList);
        setParticipantsList(allParticipants);
      } else {
        setCurrentUserId("");
        setEventsList([]);
        setParticipantsList([]);
      }

    } catch (error) {
      console.error("Failed to fetch app data:", error);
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
