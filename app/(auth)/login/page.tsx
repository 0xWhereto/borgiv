import Link from "next/link";

import { AuthStatus } from "@/components/auth-status";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buttonVariants } from "@/lib/button-styles";
import { isAuthConfigured } from "@/lib/env";
import { cn } from "@/lib/utils";

import { signInAction } from "../actions";

type LoginPageProps = {
  searchParams?: Promise<{
    error?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = (await searchParams) ?? {};
  const isConfigured = isAuthConfigured();

  return (
    <Card className="soft-card border-none bg-white/80">
      <CardHeader className="space-y-4 px-6 pt-6 sm:px-8 sm:pt-8">
        <div className="space-y-2">
          <p className="text-sm font-medium text-primary">Вхід</p>
          <CardTitle className="text-3xl font-semibold tracking-tight">
            Войти в кабинет
          </CardTitle>
        </div>
        <p className="max-w-md text-sm leading-7 text-muted-foreground">
          Для MVP використовуємо `email/password` через власний credentials auth. Після входу
          користувач потрапляє до рольового кабінету.
        </p>
      </CardHeader>
      <CardContent className="space-y-6 px-6 pb-6 sm:px-8 sm:pb-8">
        <AuthStatus
          error={params.error}
          notice={
            isConfigured
              ? undefined
              : "Додайте DATABASE_URL і SESSION_SECRET, щоб увімкнути робочий сценарій авторизації."
          }
        />

        <form action={signInAction} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              required
              id="email"
              name="email"
              type="email"
              placeholder="name@company.ua"
              className="h-12 rounded-2xl border-none bg-white"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Пароль</Label>
            <Input
              required
              id="password"
              name="password"
              type="password"
              placeholder="Введите пароль"
              className="h-12 rounded-2xl border-none bg-white"
            />
          </div>

          <Button disabled={!isConfigured} type="submit" className="h-12 w-full rounded-2xl">
            Войти
          </Button>
        </form>

        <div className="flex flex-col gap-3 border-t border-black/5 pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>Еще нет аккаунта?</span>
          <Link className={cn(buttonVariants({ variant: "outline" }), "rounded-2xl")} href="/register">
            Создать аккаунт
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
