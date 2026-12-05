"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useUserContext } from "@/lib/userProvider";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Wordmark } from "@/components/brand/Wordmark";
import { enrollmentAPI } from "@/lib/enrollment";
import { ArrowRight, LogOut, BookOpen } from "lucide-react";
import {
  GraduationIcon,
  SoupIcon,
  ThermometerIcon,
  WarehouseIcon,
  DashboardIcon,
  MonitorIcon,
} from "@/components/brand/BrandIcons";

const ROLE_LABEL: Record<string, string> = {
  user: "Хэрэглэгч",
  admin: "Админ",
  chief: "Менежер",
  supervisor: "Хянагч",
  accountant: "Нягтлан",
};

function formatDate(): string {
  const now = new Date();
  const days = ["Ням", "Даваа", "Мягмар", "Лхагва", "Пүрэв", "Баасан", "Бямба"];
  const months = [
    "1-р сар",
    "2-р сар",
    "3-р сар",
    "4-р сар",
    "5-р сар",
    "6-р сар",
    "7-р сар",
    "8-р сар",
    "9-р сар",
    "10-р сар",
    "11-р сар",
    "12-р сар",
  ];
  return `${now.getFullYear()} оны ${months[now.getMonth()]}ын ${now.getDate()}, ${days[now.getDay()]} гараг`;
}

export default function HomePage() {
  const { user, logout } = useUserContext();
  const [enrolledCount, setEnrolledCount] = useState<number | null>(null);

  useEffect(() => {
    enrollmentAPI
      .getMyCourses()
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          setEnrolledCount(res.data.length);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-page-bg flex flex-col">
        <header className="container mx-auto max-w-5xl px-6 pt-8">
          <Wordmark className="text-[26px]" />
        </header>

        {/* ── Main ─────────────────────────────────────────────────────── */}
        <main className="flex-1 container mx-auto px-6 pt-10 pb-10 max-w-5xl">
          {/* Greeting */}
          <div className="flex items-start justify-between mb-10 animate-fade-in">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <span className="text-[11px] font-medium text-brand-600 bg-brand-50 border border-brand-100 rounded-md px-2 py-0.5">
                  {user ? (ROLE_LABEL[user.role] ?? "Хэрэглэгч") : ""}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {formatDate()}
                </span>
              </div>
              <h1 className="type-h2">
                Сайн байна уу, {user?.name ?? "..."}
              </h1>
              {enrolledCount !== null && enrolledCount > 0 && (
                <p className="text-sm text-muted-foreground mt-1.5 flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-brand-500" />
                  {enrolledCount} сургалтанд бүртгэлтэй
                </p>
              )}
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer mt-1"
            >
              <LogOut className="h-3.5 w-3.5" />
              Гарах
            </button>
          </div>

          {/* ── Navigation Cards ───────────────────────────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
            <Link
              href="/course"
              className="group rounded-card border border-border bg-card p-9 hover:border-brand-200 hover:bg-brand-50 active:scale-[0.98] transition-[background-color,border-color,scale] duration-200 ease-out animate-slide-up delay-100"
            >
              <div className="flex items-start justify-between mb-5">
                <GraduationIcon className="size-12" />
                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
              </div>
              <h2 className="font-semibold text-lg">Сургалт</h2>
              <p className="text-sm text-muted-foreground leading-relaxed mt-1">
                Видео хичээл үзэх, мэдлэгээ дээшлүүлэх
              </p>
            </Link>

            <Link
              href="/menu"
              className="group rounded-card border border-border bg-card p-9 hover:border-brand-200 hover:bg-brand-50 active:scale-[0.98] transition-[background-color,border-color,scale] duration-200 ease-out animate-slide-up delay-200"
            >
              <div className="flex items-start justify-between mb-5">
                <SoupIcon className="size-12" />
                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
              </div>
              <h2 className="font-semibold text-lg">Хоолны цэс</h2>
              <p className="text-sm text-muted-foreground leading-relaxed mt-1">
                Өдрийн хоолны цэс харах
              </p>
            </Link>

            <Link
              href="/temperature"
              className="group rounded-card border border-border bg-card p-9 hover:border-brand-200 hover:bg-brand-50 active:scale-[0.98] transition-[background-color,border-color,scale] duration-200 ease-out animate-slide-up delay-300"
            >
              <div className="flex items-start justify-between mb-5">
                <ThermometerIcon className="size-12" />
                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
              </div>
              <h2 className="font-semibold text-lg">Температур</h2>
              <p className="text-sm text-muted-foreground leading-relaxed mt-1">
                Агуулахын температурын бүртгэл харах
              </p>
            </Link>

            {/* Машин — түр хаасан
            <Link
              href="/tire-condition"
              className="group rounded-card border border-border bg-card p-9 hover:border-brand-200 hover:bg-brand-50 active:scale-[0.98] transition-[background-color,border-color,scale] duration-200 ease-out animate-slide-up delay-400"
            >
              <div className="flex items-start justify-between mb-5">
                <div className="w-14 h-14 rounded-control bg-brand-100 flex items-center justify-center">
                  <CircleGauge className="h-7 w-7 text-brand" strokeWidth={1.5} />
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
              </div>
              <h2 className="font-semibold text-lg">Машин</h2>
              <p className="text-sm text-muted-foreground leading-relaxed mt-1">
                Машины дугуйн нөхцөл байдал
              </p>
            </Link>
            */}

            {(user?.role === "admin" ||
              user?.role === "accountant" ||
              user?.role === "chief") && (
              <Link
                href="/inventory"
                className="group rounded-card border border-border bg-card p-9 hover:border-brand-200 hover:bg-brand-50 active:scale-[0.98] transition-[background-color,border-color,scale] duration-200 ease-out animate-slide-up delay-500"
              >
                <div className="flex items-start justify-between mb-5">
                  <WarehouseIcon className="size-12" />
                  <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
                </div>
                <h2 className="font-semibold text-lg">Хүнсний нөөц</h2>
                <p className="text-sm text-muted-foreground leading-relaxed mt-1">
                  Материалын үлдэгдэл, орлого зарлага, тооллого
                </p>
              </Link>
            )}

            {user?.role === "admin" && (
              <Link
                href="/admin/dashboard"
                className="group rounded-card border border-border bg-card p-9 hover:border-brand-200 hover:bg-brand-50 active:scale-[0.98] transition-[background-color,border-color,scale] duration-200 ease-out animate-slide-up delay-500"
              >
                <div className="flex items-start justify-between mb-5">
                  <DashboardIcon className="size-12" />
                  <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
                </div>
                <h2 className="font-semibold text-lg">Админ хэсэг</h2>
                <p className="text-sm text-muted-foreground leading-relaxed mt-1">
                  Хэрэглэгч, сургалт, хичээл удирдах
                </p>
              </Link>
            )}

            {user?.role === "admin" && (
              <Link
                href="/computer-assets"
                className="group rounded-card border border-border bg-card p-9 hover:border-brand-200 hover:bg-brand-50 active:scale-[0.98] transition-[background-color,border-color,scale] duration-200 ease-out animate-slide-up delay-700"
              >
                <div className="flex items-start justify-between mb-5">
                  <MonitorIcon className="size-12" />
                  <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
                </div>
                <h2 className="font-semibold text-lg">МАБТТАX үзлэг</h2>
                <p className="text-sm text-muted-foreground leading-relaxed mt-1">
                  Техникийн мэдээлэл, QR код удирдах
                </p>
              </Link>
            )}
          </div>
        </main>

        {/* ── Footer ───────────────────────────────────────────────────── */}
        <footer className="py-4 px-6 flex items-center justify-center gap-1.5 text-xs text-muted-foreground border-t">
          © {new Date().getFullYear()}{" "}
          Cosmo
        </footer>
      </div>
    </ProtectedRoute>
  );
}
