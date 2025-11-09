import axios from "axios";
import { Lalin } from "../types";

const API_URL = "http://localhost:8080/api/lalins";

export const getLalins = async (tanggal?: string, search?: string): Promise<Lalin[]> => {
  try {
    const res = await axios.get(API_URL, {
      params: { tanggal },
    });

    let rows: Lalin[] = res.data.data.rows.rows;
    if (search?.trim()) {
      const s = search.toLowerCase();
      rows = rows.filter((item) =>
        Object.values(item).some(
          (val) => val && val.toString().toLowerCase().includes(s)
        )
      );
    }

    return rows;
  } catch (err) {
    console.error("Gagal ambil data lalins:", err);
    return [];
  }
};
