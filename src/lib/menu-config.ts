import { CookingPot, Layers, Soup, Sunrise, UtensilsCrossed } from "lucide-react";
import {
  MealChoice,
  MealSession,
  MenuCategory,
  PublicWeekMenu,
} from "@/types/schema.types";

// Хоолны сешн ба порцын сонголтын нийтлэг тохиргоо.
// Kiosk болон /menu хуудас хоёулаа үүнийг ашиглана — шошго зөрөхөөс сэргийлнэ.

export const SESSIONS: MealSession[] = ["breakfast", "lunch"];

/**
 * Сешн бүрийн өнгөний таних тэмдэг.
 *
 * Kiosk дээр хоёр товч 1.5 метрээс зогсож харахад ЯЛГАРАХ ёстой. Хэлбэр,
 * үсэг хоёроос өнгө хамаагүй хурдан ялгагддаг тул өглөө/өдрийг өөр өнгөөр
 * тэмдэглэв. Хоол тул дулаан өнгө сонгосон — цэнхэр-саарал нь эмнэлгийн
 * бүртгэл шиг мэдрэмж өгдөг.
 *
 * Tailwind класс нэрийг эх кодоос уншдаг тул бүтэн нэрээр бичсэн —
 * `text-${color}-500` гэж угсарвал build-д ороогүй ангилал болно.
 */
interface SessionAccent {
  idleBorder: string;
  icon: string;
  lineLabel: string;
  activeBg: string;
  activeBorder: string;
  activeShadow: string;
  arrow: string;
  choiceActive: string;
}

export const SESSION_CONFIG: Record<
  MealSession,
  { label: string; short: string; icon: typeof Sunrise; accent: SessionAccent }
> = {
  // Өглөө — алтлаг шар, нар мандахтай нийцнэ
  breakfast: {
    label: "Өглөөний хоол",
    short: "Өглөө",
    icon: Sunrise,
    accent: {
      idleBorder: "border-amber-300",
      icon: "text-amber-500",
      lineLabel: "text-amber-600",
      activeBg: "bg-amber-600",
      activeBorder: "border-amber-600",
      activeShadow: "shadow-amber-600/25",
      arrow: "border-t-amber-600",
      choiceActive: "active:border-amber-500 active:bg-amber-50",
    },
  },
  // Өдөр — гүн улбар шар, илүү тодорхой
  lunch: {
    label: "Өдрийн хоол",
    short: "Өдөр",
    icon: Soup,
    accent: {
      idleBorder: "border-orange-400",
      icon: "text-orange-600",
      lineLabel: "text-orange-700",
      activeBg: "bg-orange-700",
      activeBorder: "border-orange-700",
      activeShadow: "shadow-orange-700/25",
      arrow: "border-t-orange-700",
      choiceActive: "active:border-orange-500 active:bg-orange-50",
    },
  },
};

export const CHOICES: MealChoice[] = ["meal_1", "meal_2", "both"];

export const CHOICE_CONFIG: Record<
  MealChoice,
  { label: string; icon: typeof CookingPot }
> = {
  meal_1: { label: "1-р хоол", icon: CookingPot },
  meal_2: { label: "2-р хоол", icon: UtensilsCrossed },
  both: { label: "Бүгд", icon: Layers },
};

/** Мэнюний нэг мөр — kiosk болон нийтийн API-аас ирдэг хөнгөн хэлбэр. */
export interface PublicMenuItem {
  name: string;
  itemType: MenuCategory;
  mealSession: MealSession;
}

/** Тухайн сешний 1-р эсвэл 2-р хоолны нэр. Цэс ороогүй бол null. */
export function dishNameFor(
  items: PublicMenuItem[],
  session: MealSession,
  choice: MealChoice
): string | null {
  if (choice === "both") return null;
  const match = items.find(
    (i) => i.mealSession === session && i.itemType === choice
  );
  return match?.name ?? null;
}

/**
 * Товчны доод мөрөнд гарах тайлбар.
 *
 * Гол товч дээр "1-р хоол" гэж бичсэн байдаг тул энэ нь ЗӨВХӨН нэмэлт
 * мэдээлэл өгөх ёстой — хоолны нэр. Цэс ороогүй бол `null` буцаана,
 * дуудагч тал доод мөрийг огт харуулахгүй (эс тэгвэл нэг л текст хоёр
 * удаа гарна).
 *
 * "Бүгд" нь тодорхой нэргүй тул хоёр хоолыг нэгтгэж харуулна.
 */
export function choiceSubtitle(
  items: PublicMenuItem[],
  session: MealSession,
  choice: MealChoice
): string | null {
  if (choice !== "both") return dishNameFor(items, session, choice);

  const first = dishNameFor(items, session, "meal_1");
  const second = dishNameFor(items, session, "meal_2");
  if (first && second) return `${first} + ${second}`;
  return "1-р + 2-р хоол";
}

// Kiosk дээр зөвхөн СОНГОХ боломжтой хоолыг харуулна.
// Уух зүйл сонголтод ордоггүй тул жагсаалтад ч гаргахгүй.
const SHOWN_ITEMS: { type: "meal_1" | "meal_2"; label: string }[] = [
  { type: "meal_1", label: "1-р" },
  { type: "meal_2", label: "2-р" },
];

/**
 * Тухайн сешнд оруулсан цэсийг дэлгэцэнд харуулах мөрүүд болгоно.
 *
 * Хүн товч дарахаасаа ӨМНӨ юу өгөхийг харах ёстой — тиймээс сешний карт
 * дээр шууд гаргана. Цэс ороогүй бол хоосон массив буцаах ба дуудагч тал
 * юу ч зурахгүй.
 */
export function sessionMenuLines(
  items: PublicMenuItem[],
  session: MealSession
): { label: string; name: string }[] {
  return SHOWN_ITEMS.flatMap(({ type, label }) =>
    items
      .filter((i) => i.mealSession === session && i.itemType === type)
      .map((i) => ({ label, name: i.name }))
  );
}

// ─── 7 хоногийн цэс ──────────────────────────────────────────────────
// Нийтийн цэс ба админы засварлах хүснэгт хоёулаа үүнийг ашиглана.

export const WEEK_CATEGORIES: { key: MenuCategory; label: string }[] = [
  { key: "meal_1", label: "1-р хоол" },
  { key: "meal_2", label: "2-р хоол" },
  { key: "side", label: "Зууш" },
  { key: "drink", label: "Уух зүйл" },
];

/** Даваагаас Баасан хүртэл — 7 хоногийн days массивын индекстэй ижил дараалал. */
export const WEEKDAY_NAMES = ["Даваа", "Мягмар", "Лхагва", "Пүрэв", "Баасан"];

const SHORT_CATEGORY_LABEL: Record<MenuCategory, string> = {
  meal_1: "1-р",
  meal_2: "2-р",
  side: "Зууш",
  drink: "Уух",
};

export interface TodayMenu {
  weekday: string;
  date: string;
  /** Зөвхөн бөглөсөн ангилал, WEEK_CATEGORIES-ийн дарааллаар. */
  lines: { key: MenuCategory; label: string; short: string; dish: string }[];
}

/**
 * Нийтийн 7 хоногоос өнөөдрийн цэс (login хуудсанд).
 *
 * Амралтын өдөр (өнөөдөр 7 хоногт байхгүй) эсвэл бүх нүд хоосон бол null —
 * тэр үед login хуудас ердийн логогоо харуулна.
 */
export function pickTodayMenu(week: PublicWeekMenu): TodayMenu | null {
  if (!week.hasMenu) return null;
  const index = week.days.findIndex((d) => d.date === week.today);
  if (index < 0) return null;

  const day = week.days[index];
  const lines = WEEK_CATEGORIES.filter((c) => day[c.key]?.trim()).map((c) => ({
    key: c.key,
    label: c.label,
    short: SHORT_CATEGORY_LABEL[c.key],
    dish: day[c.key].trim(),
  }));
  if (lines.length === 0) return null;

  return { weekday: WEEKDAY_NAMES[index], date: week.today, lines };
}

/** "YYYY-MM-DD" → локал цагийн Date (UTC-ээр задлахгүй). */
function parseDate(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toDateString(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Төхөөрөмжийн локал өнөөдөр. Зөвхөн админы 7 хоног сонголтод — нийтийн цэс серверийн огноог ашиглана. */
export function localToday(): string {
  return toDateString(new Date());
}

export function addDays(date: string, days: number): string {
  const d = parseDate(date);
  return toDateString(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days));
}

/** Тухайн огноо орших 7 хоногийн Даваа. Ням гарагийг өмнөх 7 хоногт тооцно. */
export function mondayOf(date: string): string {
  const day = parseDate(date).getDay();
  return addDays(date, day === 0 ? -6 : 1 - day);
}

/** "12-р сарын 4" */
export function formatMonthDay(date: string): string {
  const d = parseDate(date);
  return `${d.getMonth() + 1}-р сарын ${d.getDate()}`;
}

/** "11-р сарын 30 – 12-р сарын 4", нэг сар дотор бол "12-р сарын 7 – 11" */
export function formatWeekRange(start: string, end: string): string {
  const a = parseDate(start);
  const b = parseDate(end);
  if (a.getMonth() === b.getMonth()) {
    return `${a.getMonth() + 1}-р сарын ${a.getDate()} – ${b.getDate()}`;
  }
  return `${formatMonthDay(start)} – ${formatMonthDay(end)}`;
}

/** "11/30" — админы 7 хоног сонгогчид. */
export function formatShortDate(date: string): string {
  const d = parseDate(date);
  return `${d.getMonth() + 1}/${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Үндсэн сайтын холбоос.
 *
 * menu.* subdomain дээр proxy.ts бүх замыг нийтийн цэс рүү rewrite хийдэг
 * тул "/login" гэх мэт зам тэнд ажиллахгүй — үндсэн домэйн руу заана.
 * Зөвхөн browser дээр (useEffect дотор) дуудна.
 */
export function mainSiteHref(path: string): string {
  const { protocol, hostname, port } = window.location;
  if (!hostname.startsWith("menu.")) return path;
  const host = `training.${hostname.slice("menu.".length)}`;
  return `${protocol}//${host}${port ? `:${port}` : ""}${path}`;
}
