import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { LogoMark } from "@/components/brand/LogoMark";
import { Wordmark } from "@/components/brand/Wordmark";
import {
  TodayMenuCard,
  TodayMenuPanel,
} from "@/components/menu/LoginTodayMenu";
import { usePublicTodayMenu } from "@/hooks/useMenu";
import { UseFormReturn } from "react-hook-form";

interface LoginFormProps {
  form: UseFormReturn<{ email: string; password: string }>;
  onSubmit: (data: { email: string; password: string }) => Promise<void>;
  className?: string;
}

export function LoginForm({ form, onSubmit, className }: LoginFormProps) {
  // Цэсгүй, ачаалж байгаа эсвэл алдаатай бол null — ердийн лого гарна.
  const { data: todayMenu } = usePublicTodayMenu();

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <Card className="overflow-hidden p-0 ">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 md:p-8">
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-semibold">Нэвтрэх</h1>
                <p className="text-muted-foreground text-balance">
                  odooERP-ын эрхээр нэвтэрнэ үү!
                </p>
              </div>

              {form.formState.errors.root && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {form.formState.errors.root.message}
                </div>
              )}

              <Field>
                <FieldLabel htmlFor="email">Имэйл</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="email@cosmo.mn"
                  autoComplete="email"
                  {...form.register("email")}
                />
                <FieldError errors={[form.formState.errors.email]} />
              </Field>

              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Нууц үг</FieldLabel>
                </div>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  {...form.register("password")}
                />
                <FieldError errors={[form.formState.errors.password]} />
              </Field>

              <Field>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Нэвтэрч байна...
                    </>
                  ) : (
                    "Нэвтрэх"
                  )}
                </Button>
              </Field>
              <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
                Хэрэв
              </FieldSeparator>
              <Field>
                <div className="items-center text-center">
                  <p className="text-sm text-muted-foreground">
                    Нэвтрэх нэр, нууц үгээ мэдэхгүй байгаа бол хүний нөөц-д
                    хандана уу.
                  </p>
                </div>
              </Field>
            </FieldGroup>
          </form>
          {todayMenu ? (
            <TodayMenuPanel menu={todayMenu} />
          ) : (
            <div className="relative hidden md:flex items-center justify-center overflow-hidden p-10 bg-brand-500">
              <LogoMark className="pointer-events-none absolute -right-16 -bottom-14 w-72 text-white/[0.06]" />
              <Wordmark className="relative text-[44px] text-white" />
            </div>
          )}
        </CardContent>
      </Card>
      {/* Формын ДООР: fetch дууссаны дараа гарч ирэхэд оролтын талбарууд хөдлөхгүй. */}
      {todayMenu && <TodayMenuCard menu={todayMenu} />}
    </div>
  );
}
