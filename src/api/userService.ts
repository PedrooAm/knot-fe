import { apiClient } from "./apiClient";
import  type { User } from "@type/user";

export const getUsers = (): Promise<User[]> => {
  return apiClient("/user");
};