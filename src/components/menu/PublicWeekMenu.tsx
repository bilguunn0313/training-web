"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Wordmark } from "@/components/brand/Wordmark";
import { usePublicWeekMenu } from "@/hooks/useMenu";
import { useUserContext } from "@/lib/userProvider";
import {
  WEEK_CATEGORIES,
  WEEKDAY_NAMES,
  formatMonthDay,
  formatWeekRange,
  mainSiteHref,
} from "@/lib/menu-config";
import {
  MenuShifts,
  PublicWeekMenu as WeekData,
  WeekMenuDay,
} from "@/types/schema.types";

// Нийтийн 7 хоногийн цэс — нэвтрэлтгүй.
//
// Утсанд (< lg) өдрүүд доош дараалж, хуудас нээгдэхэд өнөөдөр рүү өөрөө
// гүйлгэнэ. Компьютерт ангилал × өдөр хүснэгт, өнөөдрийн багана тодорно.
// Аль 7 хоног, аль өдөр "өнөөдөр" болохыг сервер шийднэ.

type DayState = "past" | "today" | "upcoming";

const MANAGER_ROLES = ["admin", "chief"];

// Host нь хуудас ачаалсны дараа өөрчлөгддөггүй — бүртгүүлэх зүйл алга.
const noSubscribe = () => () => {};

export function PublicWeekMenu() {
  const query = usePublicWeekMenu();

  return (
    <div
      className="cosmo min-h-dvh bg-white text-ink"
    >
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1440px] px-4 pb-14 pt-8 sm:px-6 lg:px-12 lg:pt-12">
        {query.isPending ? (
          <LoadingWeek />
        ) : query.isError ? (
          <LoadError
            message={query.error.message}
            retrying={query.isFetching}
            onRetry={() => query.refetch()}
          />
        ) : (
          <Week data={query.data} />
        )}
      </main>
    </div>
  );
}

// ─── Толгой ──────────────────────────────────────────────────────────

function SiteHeader() {
  const { user, loading } = useUserContext();
  const canManage = !!user && MANAGER_ROLES.includes(user.role);

  // menu.* subdomain дээр үндсэн сайт руу заах ёстой. Сервер дээр window
  // байхгүй тул энгийн зам буцааж, browser дээр hydrate хийсний дараа солино.
  const onMenuHost = useSyncExternalStore(
    noSubscribe,
    () => window.location.hostname.startsWith("menu."),
    () => false
  );
  const href = (path: string) => (onMenuHost ? mainSiteHref(path) : path);
  const hrefs = {
    login: href("/login"),
    home: href("/home"),
    manage: href("/menu/manage"),
  };

  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:h-[84px] lg:px-12">
        <Wordmark className="text-[24px] lg:text-[28px]" />
        {!loading && (
          <nav className="flex items-center gap-5 sm:gap-7">
            {canManage && (
              <HeaderLink href={hrefs.manage}>Цэс засах</HeaderLink>
            )}
            {user ? (
              <HeaderLink href={hrefs.home} arrow>
                Нүүр хуудас
              </HeaderLink>
            ) : (
              <HeaderLink href={hrefs.login} arrow>
                Нэвтрэх
              </HeaderLink>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}

function HeaderLink({
  href,
  arrow,
  children,
}: {
  href: string;
  arrow?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-brand-700 transition-colors hover:text-ink"
    >
      {children}
      {arrow && (
        <ArrowRight className="size-[18px]" aria-hidden />
      )}
    </Link>
  );
}

// ─── 7 хоног ─────────────────────────────────────────────────────────

function Week({ data }: { data: WeekData }) {
  const friday = data.days[data.days.length - 1].date;
  const inWeek = data.today >= data.weekStart && data.today <= friday;
  const isPastWeek = data.today > friday;

  const title = inWeek
    ? "Энэ 7 хоногийн цэс"
    : isPastWeek
      ? "Өнгөрсөн 7 хоногийн цэс"
      : "Ирэх 7 хоногийн цэс";

  // Өнгөрсөн өдрийг зөвхөн тухайн 7 хоног дотор бүдгэрүүлнэ — амралтын
  // өдөр өнгөрсөн 7 хоногийг харуулахад бүгдийг бүдгэрүүлэх утгагүй.
  const stateOf = (date: string): DayState => {
    if (!inWeek) return "upcoming";
    if (date === data.today) return "today";
    return date < data.today ? "past" : "upcoming";
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
        <div>
          <h1 className="type-section">
            {title}
          </h1>
          <p className="mt-3 text-base tabular-nums text-ink-2 lg:mt-4 lg:text-lg">
            {formatWeekRange(data.weekStart, friday)}
          </p>
          {isPastWeek && data.hasMenu && (
            <p className="mt-2 text-[15px] text-ink-2">
              Ирэх 7 хоногийн цэс хараахан ороогүй байна.
            </p>
          )}
        </div>
        <ShiftTimes shifts={data.shifts} />
      </div>

      {data.hasMenu ? (
        <>
          <PhoneWeek days={data.days} stateOf={stateOf} />
          <DesktopWeek days={data.days} stateOf={stateOf} />
        </>
      ) : (
        <EmptyWeek />
      )}

      <p className="mt-8 text-[13px] leading-snug text-ink-3">
        Цэс өөрчлөгдвөл энэ хуудас шууд шинэчлэгдэнэ.
      </p>
    </>
  );
}

function ShiftTimes({ shifts }: { shifts: MenuShifts }) {
  const rows = [
    { label: "Өглөөний ээлж", ...shifts.breakfast },
    { label: "Өдрийн ээлж", ...shifts.lunch },
  ];

  return (
    <dl className="grid w-full grid-cols-2 gap-2 sm:w-auto">
      {rows.map((row) => (
        <div key={row.label} className="rounded-control bg-paper px-4 py-3 lg:px-6 lg:py-4">
          <dt className="text-[13px] font-medium text-ink-2">
            {row.label}
          </dt>
          <dd className="mt-1 text-xl font-semibold tracking-[-0.02em] tabular-nums lg:text-2xl">
            {row.start}–{row.end}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Dish({ value }: { value: string }) {
  if (value) return <>{value}</>;
  return (
    <span className="text-ink-3" aria-label="Байхгүй">
      —
    </span>
  );
}

function TodayTag({ onBlue }: { onBlue?: boolean }) {
  // brand-300 нь брэндийн хөх дээр 5.3:1 (brand-400 нь 3.7:1 тул жижиг бичигт хүрэлцэхгүй).
  return (
    <span
      className={`font-display text-[13px] font-semibold uppercase tracking-[0.08em] ${
        onBlue ? "text-brand-300" : "text-brand-700"
      }`}
    >
      Өнөөдөр
    </span>
  );
}

// ─── Утас: өдрүүд доош дараалсан ─────────────────────────────────────

function PhoneWeek({
  days,
  stateOf,
}: {
  days: WeekMenuDay[];
  stateOf: (date: string) => DayState;
}) {
  const todayRef = useRef<HTMLElement | null>(null);
  const scrolled = useRef(false);
  const todayIndex = days.findIndex((d) => stateOf(d.date) === "today");

  // Нээгдэхэд нэг удаа өнөөдөр рүү гүйлгэнэ. Даваа гараг бол гарчиг, цаг
  // аль хэдийн харагдаж байгаа тул хөдөлгөхгүй. Дахин татахад (5 минут
  // тутам) хэрэглэгчийн байрлалыг хөндөхгүй.
  useEffect(() => {
    if (scrolled.current || todayIndex <= 0 || !todayRef.current) return;
    scrolled.current = true;
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    todayRef.current.scrollIntoView({ block: "start" });
  }, [todayIndex]);

  return (
    <div className="mt-8 flex flex-col gap-5 lg:hidden">
      {days.map((day, i) => {
        const state = stateOf(day.date);
        const isToday = state === "today";
        const isPast = state === "past";

        return (
          <section
            key={day.date}
            ref={isToday ? todayRef : undefined}
            aria-labelledby={`day-${day.date}`}
            className={`overflow-clip rounded-card ${
              isToday ? "bg-brand-100" : "bg-paper"
            }`}
          >
            {/* overflow-clip: hidden биш — sticky гарчиг ажиллах ёстой */}
            <h2
              id={`day-${day.date}`}
              className={`sticky top-0 z-10 flex items-baseline justify-between gap-3 px-4 py-3 ${
                isToday
                  ? "bg-brand text-white"
                  : `border-b border-rule bg-paper ${isPast ? "text-ink-2" : "text-ink"}`
              }`}
            >
              <span className="type-h4 font-semibold">{WEEKDAY_NAMES[i]}</span>
              <span className="flex items-baseline gap-2.5">
                {isToday && <TodayTag onBlue />}
                <span
                  className={`text-sm font-normal tabular-nums ${
                    isToday ? "text-night-text" : "text-ink-3"
                  }`}
                >
                  {formatMonthDay(day.date)}
                </span>
              </span>
            </h2>
            <dl
              className={`divide-y divide-rule ${isPast ? "text-ink-2" : ""}`}
            >
              {WEEK_CATEGORIES.map((cat) => (
                <div
                  key={cat.key}
                  className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 px-4 py-3.5"
                >
                  <dt className="pt-0.5 text-[13px] font-medium text-ink-3">
                    {cat.label}
                  </dt>
                  <dd className="text-[17px] font-medium leading-snug">
                    <Dish value={day[cat.key]} />
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        );
      })}
    </div>
  );
}

// ─── Компьютер: ангилал × өдөр хүснэгт ───────────────────────────────

const HEAD_STATE: Record<DayState, string> = {
  today: "bg-brand text-white",
  past: "bg-paper text-ink-2",
  upcoming: "bg-paper text-ink",
};

const CELL_STATE: Record<DayState, string> = {
  today: "bg-brand-100 text-ink",
  past: "bg-paper text-ink-2",
  upcoming: "bg-white text-ink",
};

function DesktopWeek({
  days,
  stateOf,
}: {
  days: WeekMenuDay[];
  stateOf: (date: string) => DayState;
}) {
  return (
    <div className="mt-10 hidden lg:block">
      <div className="overflow-hidden rounded-card border border-rule">
      <table className="w-full table-fixed border-collapse border-hidden">
        <caption className="sr-only">
          7 хоногийн хоолны цэс: мөрөнд ангилал, баганад өдөр
        </caption>
        <colgroup>
          <col className="w-[168px]" />
          {days.map((d) => (
            <col key={d.date} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th
              scope="col"
              className="border border-rule bg-paper px-5 py-5 text-left align-bottom font-display text-[13px] font-semibold uppercase tracking-[0.08em] text-ink-3"
            >
              Ангилал
            </th>
            {days.map((day, i) => {
              const state = stateOf(day.date);
              return (
                <th
                  key={day.date}
                  scope="col"
                  className={`border border-rule px-5 py-[18px] text-left align-top font-normal ${HEAD_STATE[state]}`}
                >
                  <span className="type-h4 block font-semibold">
                    {WEEKDAY_NAMES[i]}
                  </span>
                  <span className="mt-1.5 flex items-baseline gap-2.5">
                    <span
                      className={`text-sm tabular-nums ${
                        state === "today"
                          ? "text-night-text"
                          : "text-ink-3"
                      }`}
                    >
                      {formatMonthDay(day.date)}
                    </span>
                    {state === "today" && <TodayTag onBlue />}
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {WEEK_CATEGORIES.map((cat) => (
            <tr key={cat.key}>
              <th
                scope="row"
                className="border border-rule bg-paper px-5 py-[22px] text-left align-top font-display text-[15px] font-semibold"
              >
                {cat.label}
              </th>
              {days.map((day) => (
                <td
                  key={day.date}
                  className={`border border-rule p-5 align-top text-lg font-medium leading-[1.35] ${
                    CELL_STATE[stateOf(day.date)]
                  }`}
                >
                  <Dish value={day[cat.key]} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}

// ─── Төлөвүүд ────────────────────────────────────────────────────────

function EmptyWeek() {
  return (
    <div className="mt-8 rounded-card bg-paper px-5 py-8 lg:mt-10 lg:px-8 lg:py-12">
      <h2 className="type-h3 font-semibold">
        Цэс хараахан ороогүй байна
      </h2>
      <p className="mt-2 max-w-[60ch] text-base leading-relaxed text-ink-2 lg:text-lg">
        Админ энэ 7 хоногийн цэсийг оруулмагц энд гарна.
      </p>
    </div>
  );
}

function LoadingWeek() {
  return (
    <div aria-busy="true">
      <span className="sr-only" role="status">
        Цэсийг ачаалж байна
      </span>
      <div className="h-10 w-64 rounded-control bg-ink/[0.06] lg:h-14 lg:w-[440px]" />
      <div className="mt-4 h-5 w-48 rounded-control bg-ink/[0.06]" />
      <div className="mt-10 grid gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-16 rounded-control bg-paper lg:h-20" />
        ))}
      </div>
    </div>
  );
}

function LoadError({
  message,
  retrying,
  onRetry,
}: {
  message: string;
  retrying: boolean;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="max-w-xl rounded-card bg-paper px-5 py-8 lg:px-8"
    >
      <h1 className="type-h3 font-semibold">
        Цэсийг ачаалж чадсангүй
      </h1>
      <p className="mt-2 text-base leading-relaxed text-ink-2">
        {message}. Интернэт холболтоо шалгаад дахин оролдоно уу.
      </p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="mt-6 h-[52px] rounded-control bg-brand px-6 text-base font-semibold text-white transition-colors hover:bg-brand-600 disabled:cursor-wait disabled:opacity-60"
      >
        {retrying ? "Ачаалж байна…" : "Дахин оролдох"}
      </button>
    </div>
  );
}
