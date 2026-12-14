import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  DailyMenu,
  MealSession,
  MenuCount,
  MenuShifts,
  WeekMenuDay,
} from "@/types/schema.types";
import { menuAPI, publicMenuAPI } from "@/lib/menu";
import { pickTodayMenu } from "@/lib/menu-config";

export function useTodayMenu() {
  const query = useQuery({
    queryKey: ["today-menu"],
    queryFn: async () => {
      const response = await menuAPI.getToday();
      if (!response.success) throw new Error("Failed to fetch menu");
      return response.data as DailyMenu;
    },
  });

  return {
    menu: query.data ?? null,
    loading: query.isPending,
    error: query.error?.message ?? null,
    refetch: async () => {
      await query.refetch();
    },
  };
}

export function useMonthlyMenus(year: number, month: number) {
  const query = useQuery({
    queryKey: ["monthly-menus", year, month],
    queryFn: async () => {
      const response = await menuAPI.getMonthly(year, month);
      if (!response.success) throw new Error("Failed to fetch menus");
      return response.data as DailyMenu[];
    },
  });

  return {
    menus: query.data ?? [],
    loading: query.isPending,
    error: query.error?.message ?? null,
    refetch: async () => {
      await query.refetch();
    },
  };
}

export function useMenuByDate(date: string) {
  const query = useQuery({
    queryKey: ["menu-by-date", date],
    queryFn: async () => {
      const response = await menuAPI.getByDate(date);
      if (!response.success) throw new Error("Failed to fetch menu");
      return response.data as DailyMenu;
    },
    enabled: !!date,
  });

  return {
    menu: query.data ?? null,
    loading: query.isPending,
    error: query.error?.message ?? null,
    refetch: async () => {
      await query.refetch();
    },
  };
}

/**
 * Тухайн өдрийн бүртгэлийн тоо + тогоочийн засварын үйлдэл.
 *
 * Бүх бүртгэл kiosk-аар дамждаг ба МАРГААШИЙН төлөө хийгддэг. Тиймээс энэ
 * нь тухайн өдөр хэдэн порц чанах вэ гэсэн төлөвлөгөөний тоо.
 *
 * refetchInterval — тогооч дэлгэцээ нээлттэй орхиход амьд шинэчлэгдэнэ.
 */
export function useMenuCount(date: string | null) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["menu-count", date],
    queryFn: async () => {
      const res = await menuAPI.getCount(date!);
      if (!res.success) throw new Error("Failed to load count");
      return res.data as MenuCount;
    },
    enabled: !!date,
    refetchInterval: 30_000,
  });

  const removeTapMutation = useMutation({
    mutationFn: (session: MealSession) => menuAPI.removeKioskTap(date!, session),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menu-count", date] });
    },
  });

  return {
    count: query.data ?? null,
    loading: query.isPending,
    error: query.error?.message ?? null,
    removingTap: removeTapMutation.isPending,
    removeKioskTap: async (session: MealSession) => {
      await removeTapMutation.mutateAsync(session);
    },
    refetch: async () => {
      await query.refetch();
    },
  };
}

/**
 * Нийтийн 7 хоногийн цэс (нэвтрэлтгүй).
 *
 * Админ цэс засвал нээлттэй байгаа утсан дээр ч шинэчлэгдэх ёстой:
 * буцаж ороход (focus) болон 5 минут тутамд дахин татна.
 */
export function usePublicWeekMenu() {
  return useQuery({
    queryKey: ["public-week-menu"],
    queryFn: publicMenuAPI.getWeek,
    staleTime: 60_000,
    refetchInterval: 5 * 60_000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}

/**
 * Login хуудасны өнөөдрийн цэс. Нийтийн 7 хоногтой ижил кэш.
 * Алдаа гарвал дахин оролдохгүй — login-ийг хэзээ ч саатуулах ёсгүй, лого л гарна.
 * Оффисын компьютер login дээр шөнөжин нээлттэй үлдэж болно: өдөр солигдох,
 * админ засах үед хуучин цэс "өнөөдрийнх" болж харагдахгүйн тулд дахин татна.
 */
export function usePublicTodayMenu() {
  return useQuery({
    queryKey: ["public-week-menu"],
    queryFn: publicMenuAPI.getWeek,
    staleTime: 60_000,
    refetchInterval: 5 * 60_000,
    refetchOnWindowFocus: true,
    retry: false,
    select: pickTodayMenu,
  });
}

/** Админы засварлах 7 хоног. date — 7 хоногийн аль ч өдөр. */
export function useWeekMenu(date: string) {
  return useQuery({
    queryKey: ["week-menu", date],
    queryFn: () => menuAPI.getWeek(date),
    // Засварлаж байх үед дахин татвал бичсэн зүйл дарагдана.
    refetchOnWindowFocus: false,
  });
}

export function useSaveWeekMenu() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (args: {
      date: string;
      days: WeekMenuDay[];
      shifts: MenuShifts;
    }) => menuAPI.saveWeek(args.date, { days: args.days, shifts: args.shifts }),
    onSuccess: (saved) => {
      queryClient.setQueryData(["week-menu", saved.weekStart], saved);
      queryClient.invalidateQueries({ queryKey: ["public-week-menu"] });
    },
  });
}
