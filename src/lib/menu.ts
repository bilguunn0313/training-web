import api from "./axios";
import {
  MealSession,
  MenuCategory,
  MenuShifts,
  PublicWeekMenu,
  WeekMenu,
  WeekMenuDay,
} from "@/types/schema.types";

interface MenuItemPayload {
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  itemType: MenuCategory;
  mealSession?: MealSession;
  ingredients?: string | null;
  calories?: number | null;
}

export const menuAPI = {
  getToday: async () => {
    const res = await api.get("/menu/today");
    return res.data;
  },
  getByDate: async (date: string) => {
    const res = await api.get(`/menu/${date}`);
    return res.data;
  },
  getMonthly: async (year: number, month: number) => {
    const res = await api.get(`/menu/monthly/${year}/${month}`);
    return res.data;
  },
  create: async (data: {
    menuDate: string;
    notes?: string | null;
    items?: MenuItemPayload[];
  }) => {
    const res = await api.post("/menu", data);
    return res.data;
  },
  update: async (
    id: number,
    data: {
      menuDate?: string;
      notes?: string | null;
      items?: MenuItemPayload[];
    }
  ) => {
    const res = await api.put(`/menu/${id}`, data);
    return res.data;
  },
  delete: async (id: number) => {
    const res = await api.delete(`/menu/${id}`);
    return res.data;
  },
  addItem: async (menuId: number, data: MenuItemPayload) => {
    const res = await api.post(`/menu/${menuId}/items`, data);
    return res.data;
  },
  updateItem: async (
    itemId: number,
    data: Partial<MenuItemPayload>
  ) => {
    const res = await api.put(`/menu/items/${itemId}`, data);
    return res.data;
  },
  deleteItem: async (itemId: number) => {
    const res = await api.delete(`/menu/items/${itemId}`);
    return res.data;
  },
  // ─── Хоолны бүртгэл ───────────────────────────────────────────────
  // Бүх бүртгэл kiosk-аар дамждаг тул энд зөвхөн унших зам байна.
  getCount: async (date: string) => {
    const res = await api.get(`/menu/count/${date}`);
    return res.data;
  },
  /** Тогооч андуурч дарсан kiosk бүртгэлийг хасах (−1). */
  removeKioskTap: async (date: string, session: MealSession) => {
    const res = await api.delete(`/menu/kiosk-tap/${date}/${session}`);
    return res.data;
  },
  // ─── 7 хоногийн цэс (админ) ───────────────────────────────────────
  // date нь 7 хоногийн аль ч өдөр байж болно — сервер Даваа руу шилжүүлнэ.
  getWeek: async (date: string): Promise<WeekMenu> => {
    const res = await api.get(`/menu/week/${date}`);
    return res.data.data;
  },
  saveWeek: async (
    date: string,
    data: { days: WeekMenuDay[]; shifts: MenuShifts }
  ): Promise<WeekMenu> => {
    const res = await api.put(`/menu/week/${date}`, data);
    return res.data.data;
  },
};

// ─── Нийтийн цэс (нэвтрэлтгүй) ─────────────────────────────────────
//
// ⚠️ @/lib/axios-ийг ЗОРИУДААР ашиглаагүй: тэр нь token хавсаргаж, 401
// ирвэл /login руу шиддэг. Нийтийн цэс хэнд ч, ямар ч төлөвт нээгдэх ёстой.

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export const publicMenuAPI = {
  /** Аль 7 хоногийг харуулахыг сервер шийднэ (утасны цаг буруу байж болно). */
  getWeek: async (): Promise<PublicWeekMenu> => {
    let res: Response;
    try {
      res = await fetch(`${API_BASE}/public/menu/week`, { cache: "no-store" });
    } catch {
      throw new Error("Сүлжээтэй холбогдож чадсангүй");
    }
    const body = await res.json().catch(() => null);
    if (!res.ok || !body?.success) {
      throw new Error(body?.message || `Алдаа гарлаа (${res.status})`);
    }
    return body.data as PublicWeekMenu;
  },
};
