import { apiClient } from "./apiClient";
import  type { User } from "@type/user";

export const getUsers = async (): Promise<User[]> => {
  if (typeof window === "undefined") return [];
  
  const token = localStorage.getItem("token");
  if (!token) return [];
  
  return apiClient("/user");
};