import { apiClient } from "./apiClient";

export const login = (credentials: any) => {
  return apiClient("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
};

export const register = (userData : any) =>{
  return apiClient("/auth/register",{
    method: "POST",
    body: JSON.stringify(userData),
  })
}