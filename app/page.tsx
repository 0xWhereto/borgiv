import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, WalletCards } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/lib/button-styles";
import { cn } from "@/lib/utils";

const featureCards = [
  {
    title: "Каталог долгов",
    description:
      "Премиальная витрина карточек долгов с фокусом на сумме сделки, дисконте и прозрачной структуре лота.",
    icon: Sparkles,
  },
  {
    title: "Безопасный доступ к документам",
    description:
      "Data Room с разграничением доступа, логированием просмотров и скачиваний, без раскрытия чувствительных данных в публичной зоне.",
    icon: ShieldCheck,
  },
  {
    title: "Прозрачная экономика сделки",
    description:
      "Продавец заранее видит, что комиссия платформы 10% удерживается из суммы сделки, а к получению остается 90%.",
    icon: WalletCards,
  },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <header className="page-shell sticky top-0 z-20 pt-5">
        <div className="glass-panel flex items-center justify-between rounded-3xl border border-white/40 px-5 py-4">
          <BrandMark />
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <Link href="/terms">Умови сервісу</Link>
            <Link href="/privacy">Політика конфіденційності</Link>
            <Link href="/rules">Правила публікації</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link className={cn(buttonVariants({ variant: "ghost" }), "rounded-2xl")} href="/login">
              Войти
            </Link>
            <Link className={cn(buttonVariants(), "rounded-2xl px-5")} href="/register">
              Начать
            </Link>
          </div>
        </div>
      </header>

      <main className="page-shell pb-16 pt-10 md:pb-24 md:pt-16">
        <section className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="soft-card overflow-hidden p-8 sm:p-10 lg:p-14">
            <div className="mb-10 inline-flex items-center rounded-full bg-accent px-4 py-2 text-sm font-medium text-primary">
              Маркетплейс боргових зобов&apos;язань для України
            </div>
            <div className="space-y-6">
              <h1 className="max-w-4xl text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Платформа для продажи долговых обязательств без перегруженного интерфейса.
              </h1>
              <p className="max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
                Кредитор публикует объект, покупатель получает доступ к Data Room и
                отправляет предложение, а платформа прозрачно показывает, что комиссия
                10% удерживается из суммы сделки.
              </p>
            </div>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "rounded-2xl px-6",
                )}
                href="/register"
              >
                Создать аккаунт
                <ArrowRight className="size-4" />
              </Link>
              <Link
                className={cn(
                  buttonVariants({ size: "lg", variant: "outline" }),
                  "rounded-2xl px-6",
                )}
                href="/dashboard"
              >
                Відкрити демо-кабінет
              </Link>
            </div>
          </div>

          <Card className="soft-card border-none bg-white/70 p-3">
            <CardContent className="space-y-6 p-5 sm:p-7">
              <div className="rounded-[28px] bg-[#101114] p-6 text-white shadow-[0_24px_70px_-45px_rgba(0,0,0,0.8)]">
                <p className="text-sm text-white/70">Економіка продавця</p>
                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/70">Цена продажи</span>
                    <span className="text-lg font-semibold">700 000 UAH</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/70">Комиссия платформы 10%</span>
                    <span className="text-lg font-semibold text-[#7dd3fc]">70 000 UAH</span>
                  </div>
                  <div className="h-px bg-white/10" />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-white/70">К выплате продавцу</span>
                    <span className="text-2xl font-semibold">630 000 UAH</span>
                  </div>
                </div>
              </div>
              <div className="rounded-[28px] bg-card p-6">
                <p className="text-sm text-muted-foreground">Одна дія - один екран</p>
                <p className="mt-3 text-lg font-semibold tracking-tight">
                  Минималистичные флоу для кредитора, покупателя и администратора.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="mt-10 grid gap-4 md:grid-cols-3">
          {featureCards.map(({ title, description, icon: Icon }) => (
            <Card key={title} className="soft-card border-none p-1">
              <CardContent className="space-y-5 p-6">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-primary">
                  <Icon className="size-5" />
                </span>
                <div className="space-y-2">
                  <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
                  <p className="text-sm leading-7 text-muted-foreground">{description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </section>
      </main>
    </div>
  );
}
