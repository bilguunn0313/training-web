"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUserContext } from "../../../lib/userProvider";
import { authAPI } from "../../../lib/auth";
import { AxiosError } from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LoginForm } from "@/components/LoginForm";

const loginSchema = z.object({
  email: z.string().min(1, "Имэйл хаягаа оруулна уу"),
  password: z.string().min(1, "Нууц үгээ оруулна уу"),
});

type LoginFormData = z.infer<typeof loginSchema>;

const LOGIN_FAILED = "Нэвтэрч чадсангүй. Имэйл, нууц үгээ шалгана уу.";

export default function LoginPage() {
  const router = useRouter();
  const { setUser, loading, isAuthenticated } = useUserContext();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.replace("/home");
    }
  }, [loading, isAuthenticated, router]);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      // Clear any existing data first
      localStorage.removeItem("token");
      localStorage.removeItem("currentUser");

      const response = await authAPI.login(data.email, data.password);

      if (!response.success) {
        throw new Error(response.message || LOGIN_FAILED);
      }

      // Store token and user
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("currentUser", JSON.stringify(response.data.user));

      // Update context
      setUser(response.data.user);

      // Use replace to prevent back button issues
      router.replace("/home");
    } catch (err) {
      if (err instanceof AxiosError) {
        form.setError("root", {
          // Хариу огт ирээгүй = сүлжээ/сервер унасан, нууц үг буруу биш.
          message: err.response
            ? err.response.data?.message || LOGIN_FAILED
            : "Сервертэй холбогдож чадсангүй. Дахин оролдоно уу.",
        });
      } else if (err instanceof Error) {
        form.setError("root", { message: err.message });
      } else {
        form.setError("root", { message: "Алдаа гарлаа. Дахин оролдоно уу." });
      }
    }
  };

  return (
    // Утсан дээр дээрээс эхэлнэ: доор цэсний карт хожуу гарч ирэхэд (мөн
    // дэлгэцийн гар нээгдэхэд) голлуулсан форм үсрэхгүй.
    <div className="bg-muted flex min-h-svh flex-col items-center justify-start p-6 pt-12 md:justify-center md:p-10">
      <div className="w-full max-w-sm md:max-w-4xl">
        <LoginForm form={form} onSubmit={onSubmit} />
      </div>
    </div>
  );
}
