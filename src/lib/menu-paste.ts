import type { MenuCategory } from "@/types/schema.types";
import { WEEKDAY_NAMES } from "./menu-config";

// Админы 7 хоногийн хүснэгтэд Excel/Word-оос буулгах.

/**
 * Excel/Word-ийн хүснэгтийн текст (таб, мөр). Excel нь мөр таслал агуулсан
 * нүдийг "..." дотор хийдэг тул энгийн split хангалтгүй.
 */
export function parseTable(text: string): string[][] {
  const t = text.replace(/\r\n?/g, "\n");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (quoted) {
      if (ch === '"' && t[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"' && cell === "") {
      quoted = true;
    } else if (ch === "\t") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.map((r) =>
    r.map((c) =>
      c
        .split("\n")
        .map((p) => p.trim())
        .filter(Boolean)
        .join(", ")
    )
  );
}

const DAY_PATTERN = new RegExp(`^(${WEEKDAY_NAMES.join("|")})`, "i");
const DATE_PATTERN = /^\d{1,2}\s*[./-]\s*\d{1,2}|сарын/i;
const CATEGORY_PATTERN = /^(\d\s*-?\s*р\s*хоол|хоол|зууш|салат|уух|ундаа|ангилал)/i;

const looksLikeDay = (c: string) => DAY_PATTERN.test(c) || DATE_PATTERN.test(c);
const countMatches = (cells: string[], test: (c: string) => boolean) =>
  cells.filter((c) => c && test(c)).length;

/** Толгой баганын шошгоос ангилал: "1-р хоол" → meal_1, "Ундаа" → drink. */
function categoryFromLabel(label: string): MenuCategory | null {
  const l = label.toLowerCase();
  if (/^1\s*-?\s*р/.test(l)) return "meal_1";
  if (/^2\s*-?\s*р/.test(l)) return "meal_2";
  if (/зууш|салат/.test(l)) return "side";
  if (/уух|ундаа/.test(l)) return "drink";
  return null;
}

/** Толгой мөрийн шошгоос өдрийн индекс (Даваа = 0). Огноо бол null. */
function dayFromLabel(label: string): number | null {
  const i = WEEKDAY_NAMES.findIndex((d) => label.toLowerCase().startsWith(d.toLowerCase()));
  return i === -1 ? null : i;
}

export interface PastedTable {
  /** Толгойгүй утгууд, мөр × багана. */
  cells: string[][];
  /** Мөр бүрийн ангилал — толгой багана байсан бол, үгүй бол null. */
  rowCategories: (MenuCategory | null)[] | null;
  /** Багана бүрийн өдөр (0–4) — толгой мөрөнд өдрийн нэр байсан бол, үгүй бол null. */
  colDays: (number | null)[] | null;
}

/**
 * Толгой мөр (өдрүүд), толгой багана (ангилал)-ыг салгана. Хүснэгт эргүү
 * (мөрөнд өдөр, баганад ангилал) байвал эргүүлнэ.
 *
 * Толгой байвал утгыг НЭРЭЭР нь байршуулна — Excel-д нэг мөр дутуу байсан
 * ч «Зууш» нь «2-р хоол» руу шилжихгүй.
 */
export function normalizeTable(matrix: string[][]): PastedTable {
  let m = matrix;
  const firstCol = (x: string[][]) => x.map((r) => r[0] ?? "");

  const rowsAreDays = countMatches(firstCol(m).slice(1), looksLikeDay) >= 2;
  const headIsDays = countMatches(m[0] ?? [], looksLikeDay) >= 2;
  if (rowsAreDays && !headIsDays) {
    const width = Math.max(...m.map((r) => r.length));
    m = Array.from({ length: width }, (_, c) => m.map((r) => r[c] ?? ""));
  }

  let header: string[] | null = null;
  if (countMatches(m[0] ?? [], looksLikeDay) >= 2) {
    header = m[0];
    m = m.slice(1);
  }

  let rowCategories: (MenuCategory | null)[] | null = null;
  const hasHeaderCol =
    countMatches(firstCol(m), (c) => CATEGORY_PATTERN.test(c)) >= 2;
  if (hasHeaderCol) {
    rowCategories = firstCol(m).map(categoryFromLabel);
    m = m.map((r) => r.slice(1));
  }

  let colDays: (number | null)[] | null = null;
  if (header) {
    const days = (hasHeaderCol ? header.slice(1) : header).map(dayFromLabel);
    // Огноогоор (11/30) өгсөн бол өдрийг тодорхойлж чадахгүй — дарааллаар.
    if (days.every((d) => d !== null)) colDays = days;
  }

  return { cells: m, rowCategories, colDays };
}
