"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { getCurrentUser, getEventsForUser, getParticipantsForEvent } from "@api/userService";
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

      // Helper function to fetch participants for an array of events
      const fetchParticipantsForEventsList = async (events: EventType[]) => {
        if (!events || events.length === 0) return [];
        
        const participantPromises = events.map(event => {
          // Robust mapping fallback to grab whichever ID casing the backend returned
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

      if (userId) {
        setCurrentUserId(userId);

        const fetchedEvents = await getEventsForUser(userId);
        setEventsList(fetchedEvents || []);

        const allParticipants = await fetchParticipantsForEventsList(fetchedEvents || []);
        setParticipantsList(allParticipants);
      } else {
        if (fetchedCurrentUser?.id || (fetchedCurrentUser as any)?.Id) {
          const profileId = String(fetchedCurrentUser?.id || (fetchedCurrentUser as any).Id);
          setCurrentUserId(profileId);
          
          const fetchedEvents = await getEventsForUser(profileId);
          setEventsList(fetchedEvents || []);

          const allParticipants = await fetchParticipantsForEventsList(fetchedEvents || []);
          setParticipantsList(allParticipants);
        } else {
          setCurrentUserId("");
          setEventsList([]);
          setParticipantsList([]);
        }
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