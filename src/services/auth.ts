import { LoginPayload } from "../types";
import api from "./api";

export const login = async (data: LoginPayload) => {
  const response = await api.post("/auth/login", data);
  return response.data; 
};
