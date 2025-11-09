import axios from "axios";
import { Row } from "../types";

// Base URL API
const API_URL = "http://localhost:8080/api";

export const getLalins = async (): Promise<{ status: boolean; data: any }> => {
  try {
    const response = await axios.get(`${API_URL}/lalins`);
    return response.data;
  } catch (error) {
    console.error("Gagal mengambil data lalins:", error);
    throw error;
  }
};
