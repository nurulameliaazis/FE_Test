import axios from "axios";
import { Gerbang } from "../types";

const API_URL = "http://localhost:8080/api/gerbangs";

export const fetchGerbangs = async (token?: string): Promise<Gerbang[]> => {
  const res = await axios.get(API_URL, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return (res.data.data.rows?.rows || []).map((item: any) => ({
    id: item.id,
    kode: `GB${item.id.toString().padStart(3, "0")}`,
    nama: item.NamaGerbang,
    ruas: item.IdCabang.toString(),
    lokasi: item.NamaCabang,
    status: "Aktif",
  }));
};

export const addGerbang = async (gerbang: Gerbang, token?: string) => {
  const payload = {
    id: gerbang.id || Math.floor(Math.random() * 10000),
    IdCabang: Number(gerbang.ruas),
    NamaGerbang: gerbang.nama,
    NamaCabang: gerbang.lokasi,
  };
  await axios.post(API_URL, payload, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  // Pastikan semua field string agar search bisa jalan
  return {
    ...gerbang,
    id: payload.id,
    kode: `GB${payload.id.toString().padStart(3,"0")}`,
    ruas: payload.IdCabang.toString(),
    nama: gerbang.nama,
    lokasi: gerbang.lokasi,
    status: gerbang.status || "Aktif",
  };
};


export const editGerbang = async (gerbang: Gerbang, token?: string) => {
  const payload = {
    id: gerbang.id,
    IdCabang: Number(gerbang.ruas),
    NamaGerbang: gerbang.nama,
    NamaCabang: gerbang.lokasi,
  };
  await axios.put(API_URL, payload, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return gerbang;
};

export const deleteGerbang = async (gerbang: Gerbang, token?: string) => {
  const payload = {
    id: gerbang.id,
    IdCabang: Number(gerbang.ruas),
  };
  await axios.delete(API_URL, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    data: payload,
  });
};
