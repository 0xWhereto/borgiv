import Link from "next/link";

import { AuthStatus } from "@/components/auth-status";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buttonVariants } from "@/lib/button-styles";
import { isAuthConfigured } from "@/lib/env";
import { cn } from "@/lib/utils";

import { signUpAction } from "../actions";

type RegisterPageProps = {
  searchParams?: Promise<{
    error?: string;
  }>;
};

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const params = (await searchParams) ?? {};
  const isConfigured = isAuthConfigured();

  return (
    <Card className="soft-card border-none bg-white/80">
      <CardHeader className="space-y-4 px-6 pt-6 sm:px-8 sm:pt-8">
        <div className="space-y-2">
          <p className="text-sm font-medium text-primary">Створення акаунта</p>
          <CardTitle className="text-3xl font-semibold tracking-tight">
            Регистрация пользователя
          </CardTitle>
        </div>
        <p className="max-w-xl text-sm leading-7 text-muted-foreground">
          На першому кроці ми збираємо email, пароль, роль користувача, базові KYC
          поля та обов&apos;язкові згоди з юридичними документами.
        </p>
      </CardHeader>
      <CardContent className="space-y-6 px-6 pb-6 sm:px-8 sm:pb-8">
        <AuthStatus
          error={params.error}
          notice={
            isConfigured
              ? undefined
              : "Сценарій авторизації підготовлено, але для реєстрації потрібно заповнити DATABASE_URL і SESSION_SECRET."
          }
        />

        <form action={signUpAction} className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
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
                placeholder="Минимум 8 символов"
                className="h-12 rounded-2xl border-none bg-white"
              />
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="role">Роль</Label>
              <select
                required
                id="role"
                name="role"
                className="flex h-12 w-full rounded-2xl border-none bg-white px-4 text-sm text-foreground shadow-sm outline-none ring-0"
                defaultValue="creditor"
              >
                <option value="creditor">Кредитор</option>
                <option value="buyer">Покупець</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edrpou">ЕГРПОУ</Label>
              <Input
                id="edrpou"
                name="edrpou"
                placeholder="12345678"
                className="h-12 rounded-2xl border-none bg-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="full_name_or_company">ПІБ або назва компанії</Label>
            <Input
              required
              id="full_name_or_company"
              name="full_name_or_company"
              placeholder="ООО Финанс Групп"
              className="h-12 rounded-2xl border-none bg-white"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact">Контактные данные</Label>
            <Input
              required
              id="contact"
              name="contact"
              placeholder="+380..., Telegram или email"
              className="h-12 rounded-2xl border-none bg-white"
            />
          </div>

          <div className="space-y-3 rounded-[28px] bg-accent/60 p-5 text-sm text-muted-foreground">
            <label className="flex items-start gap-3">
              <input
                required
                name="accepted_terms"
                type="checkbox"
                className="mt-1 size-4 rounded border-white/40 accent-[#007aff]"
              />
              <span>
                Я приймаю <Link className="text-primary" href="/terms">Умови сервісу</Link>.
              </span>
            </label>
            <label className="flex items-start gap-3">
              <input
                required
                name="accepted_privacy"
                type="checkbox"
                className="mt-1 size-4 rounded border-white/40 accent-[#007aff]"
              />
              <span>
                Я приймаю <Link className="text-primary" href="/privacy">Політику конфіденційності</Link>.
              </span>
            </label>
          </div>

          <Button disabled={!isConfigured} type="submit" className="h-12 w-full rounded-2xl">
            Зарегистрироваться
          </Button>
        </form>

        <div className="flex flex-col gap-3 border-t border-black/5 pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>Уже есть аккаунт?</span>
          <Link className={cn(buttonVariants({ variant: "outline" }), "rounded-2xl")} href="/login">
            Войти
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
