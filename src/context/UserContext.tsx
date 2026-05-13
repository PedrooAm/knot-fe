"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { getUsers, getCurrentUser, getEvents } from "@api/userService";
import User from "@type/user";
import type { events as EventType } from "@type/event";
import type { eventParticipant } from "@type/eventParticipant";

type UserContextType = {
  users: User[];
  currentUser: User | null;
  eventsList: EventType[];
  participantsList: eventParticipant[];
  loading: boolean;
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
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
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [eventsList, setEventsList] = useState<EventType[]>([]);
  const [participantsList, setParticipantsList] = useState<eventParticipant[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAppData = useCallback(async () => {
    try {
      setLoading(true);

      const [fetchedUsers, fetchedCurrentUser, fetchedEvents] = await Promise.all([
        getUsers(),
        getCurrentUser(),
        getEvents(),
      ]);

      setUsers(fetchedUsers || []);
      setCurrentUser(fetchedCurrentUser);
      setEventsList(fetchedEvents || []);
      
      setParticipantsList([]); 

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
        users,
        currentUser,
        eventsList,
        participantsList,
        loading,
        setUsers,
        setCurrentUser,
        setEventsList,
        refreshData: fetchAppData,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};