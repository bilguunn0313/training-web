"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Wordmark } from "@/components/brand/Wordmark";
import { useSaveWeekMenu, useWeekMenu } from "@/hooks/useMenu";
import {
  WEEK_CATEGORIES,
  WEEKDAY_NAMES,
  addDays,
  formatShortDate,
  localToday,
  mondayOf,
} from "@/lib/menu-config";
import { normalizeTable, parseTable } from "@/lib/menu-paste";
import {
  MenuCategory,
  MenuShifts,
  WeekMenu,
  WeekMenuDay,
} from "@/types/schema.types";

// Админ 7 хоног бүрийн цэсийг (Да–Ба × 4 ангилал) нэг хүснэгтээр оруулна.
// Excel/Word-ийн хүснэгтийг хуулж нэг нүдэнд буулгахад бүх нүд бөглөгдөнө.

interface Draft {
  days: WeekMenuDay[];
  shifts: MenuShifts;
}

const toDraft = (week: WeekMenu): Draft => ({
  days: week.days.map((d) => ({ ...d })),
  shifts: {
    breakfast: { ...week.shifts.breakfast },
    lunch: { ...week.shifts.lunch },
  },
});

function draftEquals(a: Draft, b: Draft): boolean {
  const daysEqual = a.days.every((day, i) =>
    WEEK_CATEGORIES.every((c) => day[c.key] === b.days[i]?.[c.key])
  );
  const s = (d: Draft) =>
    `${d.shifts.breakfast.start}${d.shifts.breakfast.end}${d.shifts.lunch.start}${d.shifts.lunch.end}`;
  return daysEqual && s(a) === s(b);
}

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

/**
 * Гараар бичсэн цагийг "ЦЦ:ММ" болгоно: "830" → "08:30", "8:3" → "08:03",
 * "1330" → "13:30". Танихгүй бол байгаагаар нь буцаана (алдаа харуулна).
 */
function normalizeTime(raw: string): string {
  const v = raw.trim().replace(/[.,\s]/g, ":");
  let h: string, m: string;
  if (v.includes(":")) [h, m = "0"] = v.split(":");
  else if (/^\d{3,4}$/.test(v)) [h, m] = [v.slice(0, -2), v.slice(-2)];
  else if (/^\d{1,2}$/.test(v)) [h, m] = [v, "0"];
  else return raw;
  const out = `${h.padStart(2, "0")}:${m.padStart(2, "0")}`;
  return TIME_PATTERN.test(out) ? out : raw;
}

function shiftError(shifts: MenuShifts): string | null {
  if (![shifts.breakfast, shifts.lunch].every((r) => TIME_PATTERN.test(r.start) && TIME_PATTERN.test(r.end))) {
    return "Цагийг ЦЦ:ММ хэлбэрээр, 24 цагаар оруулна уу. Жишээ нь 13:30";
  }
  const bad = (r: { start: string; end: string }) => r.start >= r.end;
  if (bad(shifts.breakfast))
    return "Өглөөний ээлжийн эхлэх цаг дуусах цагаасаа өмнө байх ёстой";
  if (bad(shifts.lunch))
    return "Өдрийн ээлжийн эхлэх цаг дуусах цагаасаа өмнө байх ёстой";
  return null;
}

// ─── Хуудас ──────────────────────────────────────────────────────────

export function WeekMenuEditor() {
  const [weekStart, setWeekStart] = useState(() => mondayOf(localToday()));
  const query = useWeekMenu(weekStart);
  const save = useSaveWeekMenu();

  const [draft, setDraft] = useState<Draft | null>(null);
  const saved = query.data ? toDraft(query.data) : null;
  const dirty = !!draft && !!saved && !draftEquals(draft, saved);
  const timeError = draft ? shiftError(draft.shifts) : null;

  // Сервер өгөгдөл ирэх (7 хоног солих, хадгалах) бүрт ноорогийг шинэчилнэ.
  useEffect(() => {
    if (query.data) setDraft(toDraft(query.data));
  }, [query.data]);

  // Хадгалаагүй өөрчлөлттэй хуудсыг хаахаас сэргийлнэ.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const goToWeek = (monday: string) => {
    if (
      dirty &&
      !window.confirm("Хадгалаагүй өөрчлөлт байна. Хадгалалгүй өөр 7 хоног руу шилжих үү?")
    ) {
      return;
    }
    setDraft(null);
    setWeekStart(monday);
  };

  const handleSave = useCallback(async () => {
    if (!draft || !dirty || save.isPending) return;
    if (timeError) {
      toast.error(timeError);
      return;
    }
    try {
      await save.mutateAsync({ date: weekStart, ...draft });
      toast.success("Цэс хадгалагдлаа. Нийтийн цэсэнд шууд гарсан.");
    } catch (err) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Хадгалж чадсангүй. Дахин оролдоно уу.";
      toast.error(message.replace(/^Validation failed:\s*/, ""));
    }
  }, [draft, dirty, save, timeError, weekStart]);

  // Ctrl+S / Cmd+S
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleSave]);

  const setCell = (dayIndex: number, key: MenuCategory, value: string) => {
    setDraft((d) =>
      d
        ? {
            ...d,
            days: d.days.map((day, i) =>
              i === dayIndex ? { ...day, [key]: value } : day
            ),
          }
        : d
    );
  };

  const setShift = (
    shift: keyof MenuShifts,
    edge: "start" | "end",
    value: string
  ) => {
    setDraft((d) =>
      d
        ? {
            ...d,
            shifts: { ...d.shifts, [shift]: { ...d.shifts[shift], [edge]: value } },
          }
        : d
    );
  };

  const handlePaste = (
    e: React.ClipboardEvent<HTMLTextAreaElement>,
    rowIndex: number,
    dayIndex: number
  ) => {
    const text = e.clipboardData.getData("text/plain");
    // Таб байхгүй бол энгийн текст — нүдэнд өөрт нь буулгана.
    if (!text.includes("\t")) return;

    const table = normalizeTable(parseTable(text));
    if (!draft || table.cells.length === 0) return;
    e.preventDefault();

    // Толгойтой бол нэрээр нь, толгойгүй бол идэвхтэй нүднээс эхлэн дарааллаар.
    let filled = 0;
    const days = draft.days.map((day) => ({ ...day }));
    table.cells.forEach((row, r) => {
      const key = table.rowCategories
        ? table.rowCategories[r]
        : WEEK_CATEGORIES[rowIndex + r]?.key;
      if (!key) return;
      row.forEach((value, c) => {
        const di = table.colDays ? table.colDays[c] : dayIndex + c;
        if (di === null || di === undefined || !days[di]) return;
        days[di][key] = value;
        filled++;
      });
    });
    setDraft({ ...draft, days });
    toast.success(`Хүснэгтээс ${filled} нүд буулгалаа. Шалгаад хадгална уу.`);
  };

  const thisWeek = mondayOf(localToday());
  const friday = addDays(weekStart, 4);
  const relation =
    weekStart === thisWeek
      ? "Энэ 7 хоног"
      : weekStart < thisWeek
        ? "Өнгөрсөн"
        : "Ирэх";

  return (
    <div className="cosmo min-h-dvh bg-white text-ink">
      <header className="border-b border-rule bg-white">
        <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:h-[72px] lg:px-12">
          <Link href="/home" aria-label="Нүүр хуудас" className="flex min-h-11 items-center">
            <Wordmark className="text-[22px]" />
          </Link>
          <Link
            href="/menu"
            target="_blank"
            className="flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-brand-700 transition-colors hover:text-ink"
          >
            Нийтийн цэсийг харах
            <ArrowUpRight className="size-[18px]" aria-hidden />
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-8 sm:px-6 lg:px-12 lg:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div>
            <h1 className="type-section">
              Цэс оруулах
            </h1>
            <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-ink-2 lg:text-lg">
              7 хоног бүрийн цэсийг энд оруулна. Хадгалмагц нийтийн цэсэнд шууд
              гарна.
            </p>
          </div>
          <div className="flex items-center gap-5">
            <p role="status" className="text-sm text-ink-2">
              {dirty ? "Хадгалаагүй өөрчлөлт байна" : draft ? "Бүгд хадгалагдсан" : ""}
            </p>
            <button
              type="button"
              onClick={handleSave}
              disabled={!dirty || save.isPending || !!timeError}
              className="h-[52px] rounded-control bg-brand px-7 text-base font-semibold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-ink/15 disabled:text-ink-2"
            >
              {save.isPending ? "Хадгалж байна…" : "Хадгалах"}
            </button>
          </div>
        </div>

        {/* 7 хоног сонгох + ээлжийн цаг */}
        <div className="mt-8 flex flex-wrap gap-2">
          <div className="flex flex-1 basis-[320px] items-center gap-3 rounded-card bg-paper px-3 py-3">
            <button
              type="button"
              onClick={() => goToWeek(addDays(weekStart, -7))}
              aria-label="Өмнөх 7 хоног"
              className="grid size-11 place-items-center rounded-control bg-white text-ink transition-colors hover:bg-brand-100"
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <div className="min-w-[150px] text-center">
              <div className="text-xl font-semibold tracking-[-0.01em] tabular-nums">
                {formatShortDate(weekStart)} – {formatShortDate(friday)}
              </div>
              <div className="text-[13px] text-ink-3">{relation}</div>
            </div>
            <button
              type="button"
              onClick={() => goToWeek(addDays(weekStart, 7))}
              aria-label="Дараагийн 7 хоног"
              className="grid size-11 place-items-center rounded-control bg-white text-ink transition-colors hover:bg-brand-100"
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
            {weekStart !== thisWeek && (
              <button
                type="button"
                onClick={() => goToWeek(thisWeek)}
                className="ml-1 min-h-11 px-2 text-[15px] font-semibold text-brand-700 hover:text-ink"
              >
                Энэ 7 хоног руу
              </button>
            )}
          </div>

          {draft && (
            <>
              <ShiftInput
                label="Өглөөний ээлж"
                value={draft.shifts.breakfast}
                onChange={(edge, v) => setShift("breakfast", edge, v)}
              />
              <ShiftInput
                label="Өдрийн ээлж"
                value={draft.shifts.lunch}
                onChange={(edge, v) => setShift("lunch", edge, v)}
              />
            </>
          )}
        </div>
        {timeError && (
          <p role="alert" className="mt-2 text-sm font-medium text-danger">
            {timeError}
          </p>
        )}

        {/* Цэсний хүснэгт */}
        {query.isError ? (
          <div role="alert" className="mt-6 rounded-card bg-paper px-5 py-8">
            <h2 className="type-h4 font-semibold">Цэсийг ачаалж чадсангүй</h2>
            <p className="mt-2 text-ink-2">
              Интернэт холболтоо шалгаад дахин оролдоно уу.
            </p>
            <button
              type="button"
              onClick={() => query.refetch()}
              className="mt-5 h-[52px] rounded-control bg-brand px-6 font-semibold text-white hover:bg-brand-600"
            >
              Дахин оролдох
            </button>
          </div>
        ) : (
          <div className="cosmo-scroll mt-6 overflow-x-auto rounded-card border border-rule">
            <table className="w-full min-w-[960px] table-fixed border-collapse border-hidden">
              <caption className="sr-only">
                {formatShortDate(weekStart)} – {formatShortDate(friday)} 7 хоногийн цэс
              </caption>
              <colgroup>
                <col className="w-[148px]" />
                {WEEKDAY_NAMES.map((n) => (
                  <col key={n} />
                ))}
              </colgroup>
              <thead>
                <tr>
                  <td className="border border-rule bg-paper" />
                  {WEEKDAY_NAMES.map((name, i) => {
                    const date = addDays(weekStart, i);
                    const isToday = date === localToday();
                    return (
                      <th
                        key={name}
                        scope="col"
                        className={`border border-rule px-4 py-3.5 text-left align-top font-normal ${
                          isToday ? "bg-brand text-white" : "bg-paper"
                        }`}
                      >
                        <span className="type-h4 block font-semibold">
                          {name}
                        </span>
                        <span
                          className={`text-sm tabular-nums ${
                            isToday ? "text-night-text" : "text-ink-3"
                          }`}
                        >
                          {formatShortDate(date)}
                          {isToday && " · Өнөөдөр"}
                        </span>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {WEEK_CATEGORIES.map((cat, r) => (
                  <tr key={cat.key}>
                    <th
                      scope="row"
                      className="border border-rule bg-paper px-4 py-4 text-left align-top font-display text-[15px] font-semibold"
                    >
                      {cat.label}
                    </th>
                    {WEEKDAY_NAMES.map((dayName, c) => (
                      <td
                        key={dayName}
                        className="border border-rule bg-white p-0 align-top"
                      >
                        {draft ? (
                          <textarea
                            value={draft.days[c][cat.key]}
                            onChange={(e) => setCell(c, cat.key, e.target.value)}
                            onPaste={(e) => handlePaste(e, r, c)}
                            aria-label={`${dayName}, ${cat.label}`}
                            maxLength={255}
                            rows={2}
                            className="block min-h-[84px] w-full resize-none bg-transparent px-4 py-3 text-base font-medium leading-snug text-ink outline-none transition-colors [field-sizing:content] focus:bg-brand-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
                          />
                        ) : (
                          <div className="min-h-[84px]" aria-hidden />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

function ShiftInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: { start: string; end: string };
  onChange: (edge: "start" | "end", value: string) => void;
}) {
  // type="time" нь компьютерийн хэлний тохиргоогоор 12 цагийн (AM/PM)
  // хэлбэрт шилждэг тул энгийн текст талбар, үргэлж 24 цаг.
  const field = (edge: "start" | "end", aria: string) => (
    <input
      type="text"
      inputMode="numeric"
      autoComplete="off"
      maxLength={5}
      placeholder="00:00"
      value={value[edge]}
      onChange={(e) => onChange(edge, e.target.value)}
      onBlur={(e) => onChange(edge, normalizeTime(e.target.value))}
      aria-label={`${label} ${aria}`}
      aria-invalid={!TIME_PATTERN.test(value[edge])}
      className="h-11 w-[84px] rounded-control border border-rule bg-white px-2.5 text-center text-base font-medium tabular-nums text-ink placeholder:text-ink-3 aria-[invalid=true]:border-danger focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-brand"
    />
  );

  return (
    <fieldset className="flex flex-1 basis-[300px] items-center justify-between gap-3 rounded-card bg-paper px-4 py-3">
      <legend className="sr-only">{label}</legend>
      <span aria-hidden className="text-[15px] font-semibold">
        {label}
      </span>
      <span className="flex items-center gap-2">
        {field("start", "эхлэх")}
        <span aria-hidden className="text-ink-3">
          –
        </span>
        {field("end", "дуусах")}
      </span>
    </fieldset>
  );
}
