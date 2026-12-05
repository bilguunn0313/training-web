"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { WeekMenuEditor } from "@/components/menu/WeekMenuEditor";

// Админ, тогооч 7 хоног бүрийн цэсийг оруулна.
export default function ManageMenuPage() {
  return (
    <ProtectedRoute requiredRole={["admin", "chief"]}>
      <WeekMenuEditor />
    </ProtectedRoute>
  );
}
