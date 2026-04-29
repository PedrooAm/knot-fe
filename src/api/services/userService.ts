import { apiClient } from "./apiClient";
import { User } from "@type/user";

export const getUsers = (): Promise<User[]> => {
  return apiClient("/user");
};