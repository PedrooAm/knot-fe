import { User } from "../types/interfaces/user";

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export const getUsers = async (): Promise<User[]> => {
  const response = await fetch(`${API_BASE}/user`);
  
  if (!response.ok) {
    throw new Error(`Error: ${response.status} ${response.statusText}`);
  }
  
  return response.json();
};