export interface LoginPayload {
  username: string;
  password: string;
}
export interface LoginResponse {
  token: string;
  user?: {
    id?: number;
    username?: string;
    role?: string;
  };
}
export type Method = "Tunai" | "E-Toll" | "Flo" | "KTP";

export interface Row {
  id: number;
  ruas: string;
  gerbang: string;
  gardu: string;
  hari: string;
  tanggal: string;
  metode: Method;
  gol1: number;
  gol2: number;
  gol3: number;
  gol4: number;
  gol5: number;
  total: number;
}

export interface ApiResponse {
  status: boolean;
  data: {
    rows: {
      rows: any[];
    };
  };
}

export interface Gerbang {
   id: number;
   kode: string; 
   nama: string;
   ruas: string; 
   lokasi: string; 
   status: string; 
}
export interface Lalin {
  IdGerbang: number;
  IdCabang: number;
  Shift: number;
  Tunai: number;
  eMandiri: number;
  eBri: number;
  eBni: number;
  eBca: number;
  eNobu: number;
  eDKI: number;
  eMega: number;
  eFlo: number;
  [key: string]: any;
}
