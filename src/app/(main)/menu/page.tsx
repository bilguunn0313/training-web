import type { Metadata } from "next";
import { PublicWeekMenu } from "@/components/menu/PublicWeekMenu";

// Нийтийн хоолны цэс — НЭВТРЭЛТГҮЙ (ProtectedRoute байхгүй).
// Интернэтэд нээлттэй боловч хайлтын системд гаргахгүй.
// menu.* subdomain-ийн бүх зам энэ хуудас руу rewrite хийгддэг (middleware.ts).

export const metadata: Metadata = {
  title: "Хоолны цэс — Космо",
  description: "Энэ 7 хоногийн хоолны цэс",
  robots: { index: false, follow: false },
};

export default function MenuPage() {
  return <PublicWeekMenu />;
}
