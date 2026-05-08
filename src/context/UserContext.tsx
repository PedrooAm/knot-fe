"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { getUsers } from "@api/userService";
import User from "@type/user";

type UserContextType = {
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
};

export const UserContext = createContext<UserContextType | null>(null);

export const useUserContext = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUserContext must be used within UserProvider");
  }
  return context;
};

export const fetchCurrentUser = async () => {
    if(typeof window === "undefined") return;
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
        const userData = await getCurrentUser();
        

  return (
    <UserContext.Provider value={{ users, setUsers }}>
      {children}
    </UserContext.Provider>
  );
};