import type { ReactNode } from "react";
import Link from "next/link";

import { BrandMark } from "@/components/brand-mark";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen py-6">
      <div className="page-shell">
        <div className="glass-panel mb-8 flex items-center justify-between rounded-3xl border border-white/40 px-5 py-4">
          <BrandMark />
          <Link className="text-sm font-medium text-muted-foreground" href="/">
            На главную
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="soft-card hidden p-8 lg:block">
            <div className="flex h-full flex-col justify-between">
              <div className="space-y-4">
                <p className="text-sm font-medium text-primary">Сценарій акаунта</p>
                <h1 className="text-4xl font-semibold tracking-tight">
                  Чистый onboarding для кредиторов и покупателей.
                </h1>
                <p className="max-w-lg text-base leading-8 text-muted-foreground">
                  Спочатку авторизація та базовий KYC, далі рольовий кабінет,
                  публікація карток і подальший сценарій угоди.
                </p>
              </div>

              <div className="rounded-[28px] bg-[#101114] p-6 text-white">
                <p className="text-sm text-white/70">Принцип MVP</p>
                <p className="mt-3 text-2xl font-semibold tracking-tight">
                  Одна дія = один екран
                </p>
                <p className="mt-3 text-sm leading-7 text-white/70">
                  Каждая форма собрана так, чтобы пользователь решал одну задачу за раз
                  и понимал, что будет происходить дальше.
                </p>
              </div>
            </div>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
