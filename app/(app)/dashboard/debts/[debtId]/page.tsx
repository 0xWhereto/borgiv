import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgePercent,
  CalendarDays,
  Download,
  FileLock2,
  Globe2,
  ShieldCheck,
  WalletCards,
} from "lucide-react";

import { StatusPill } from "@/components/dashboard/status-pill";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/lib/button-styles";
import {
  formatCurrency,
  formatDate,
  getDebtLotById,
  getDiscountPercent,
  getStatusLabel,
} from "@/lib/mock-marketplace";
import { cn } from "@/lib/utils";

type DebtDetailPageProps = {
  params: Promise<{
    debtId: string;
  }>;
};

export default async function DebtDetailPage({ params }: DebtDetailPageProps) {
  const { debtId } = await params;
  const lot = getDebtLotById(debtId);

  if (!lot) {
    notFound();
  }

  const statusTone =
    lot.status === "active"
      ? "active"
      : lot.status === "negotiation"
        ? "negotiation"
        : "closed";
  const discountPercent = getDiscountPercent(lot.totalDebtAmount, lot.discountPrice);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/dashboard/debts"
          className={cn(buttonVariants({ variant: "ghost" }), "h-11 rounded-2xl px-4")}
        >
          <ArrowLeft className="size-4" />
          Назад к каталогу
        </Link>
        <StatusPill tone={statusTone} label={getStatusLabel(lot.status)} />
      </div>

      <Card className="soft-card border-none bg-white/80">
        <CardHeader className="space-y-3">
          <p className="text-sm font-medium text-primary">Сторінка лота</p>
          <CardTitle className="text-3xl font-semibold tracking-tight">{lot.title}</CardTitle>
          <p className="max-w-3xl text-sm leading-7 text-muted-foreground">{lot.summary}</p>
        </CardHeader>
        <CardContent className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <div className="rounded-[28px] bg-[#101114] p-5 text-white">
                <p className="text-xs uppercase tracking-[0.18em] text-white/50">Country</p>
                <p className="mt-3 text-xl font-semibold">{lot.country}</p>
              </div>
              <div className="rounded-[28px] bg-card p-5">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  Category
                </p>
                <p className="mt-3 text-xl font-semibold">{lot.category}</p>
              </div>
              <div className="rounded-[28px] bg-card p-5">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  Кімната даних
                </p>
                <p className="mt-3 text-xl font-semibold">{lot.documentsCount} documents</p>
              </div>
            </div>

            <div className="rounded-[32px] bg-accent/70 p-6">
              <div className="flex items-center gap-2 text-sm font-medium text-primary">
                <ShieldCheck className="size-4" />
                Публічний опис
              </div>
              <div className="mt-4 space-y-4 text-sm leading-7 text-muted-foreground">
                <p>
                  В публичной зоне карточка показывает экономику сделки, категорию и
                  контекст возникновения долга, но не раскрывает чувствительные данные
                  должника.
                </p>
                <p>
                  Чувствительный блок сейчас скрыт как:{" "}
                  <span className="font-semibold text-foreground">{lot.debtorMask}</span>.
                </p>
              </div>
            </div>

            <div className="rounded-[32px] bg-card p-6">
              <div className="flex items-center gap-2 text-sm font-medium text-primary">
                <FileLock2 className="size-4" />
                Доступ до кімнати даних
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[24px] bg-accent/60 p-5">
                  <p className="text-sm font-semibold text-foreground">
                    Запит повного доступу до документів
                  </p>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    Покупець залишає запит на відкриття повної кімнати даних. До
                    підтвердження доступні лише безпечні превю та структура папок.
                  </p>
                </div>
                <div className="rounded-[24px] bg-accent/60 p-5">
                  <p className="text-sm font-semibold text-foreground">
                    Логування кожного перегляду та завантаження
                  </p>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    Кожне відкриття PDF/DOC і завантаження логуються для кредитора й
                    адміністратора. Це зона для аудиту та прозорості доступу.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[32px] bg-[#101114] p-6 text-white">
              <div className="flex items-center gap-2 text-sm font-medium text-white/80">
                <WalletCards className="size-4" />
                Параметри лота
              </div>
              <div className="mt-5 grid gap-3">
                <div className="flex items-center justify-between rounded-[24px] bg-white/6 px-4 py-4 text-sm">
                  <span className="text-white/70">Сума боргу</span>
                  <span className="text-lg font-semibold">
                    {formatCurrency(lot.totalDebtAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-[24px] bg-white/6 px-4 py-4 text-sm">
                  <span className="text-white/70">Ціна продажу</span>
                  <span className="text-lg font-semibold">
                    {formatCurrency(lot.discountPrice)}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-[24px] bg-white/6 px-4 py-4 text-sm">
                  <span className="inline-flex items-center gap-2 text-white/70">
                    <BadgePercent className="size-4" />
                    Дисконт
                  </span>
                  <span className="text-lg font-semibold">{discountPercent}%</span>
                </div>
                <div className="flex items-center justify-between rounded-[24px] bg-white/6 px-4 py-4 text-sm">
                  <span className="inline-flex items-center gap-2 text-white/70">
                    <CalendarDays className="size-4" />
                    Дата погашення
                  </span>
                  <span className="text-lg font-semibold">{formatDate(lot.maturityDate)}</span>
                </div>
              </div>
              <p className="mt-5 text-sm leading-7 text-white/70">
                Покупець бачить лише ринкові параметри лота. Розрахунки між сторонами
                відбуваються напряму поза платформою.
              </p>
            </div>

            <Card className="border-none bg-white/90 shadow-none">
              <CardContent className="space-y-4 p-6">
                <div className="flex items-center gap-2 text-sm font-medium text-primary">
                  <Globe2 className="size-4" />
                  Основні дії
                </div>
                <Link
                  href={`/dashboard/debts/${lot.slug}?action=request-access`}
                  className={cn(buttonVariants(), "h-11 w-full rounded-2xl px-5")}
                >
                  Запросить доступ к данным
                </Link>
                <Link
                  href={`/dashboard/debts/${lot.slug}?action=make-offer`}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-11 w-full rounded-2xl px-5",
                  )}
                >
                  Сделать предложение
                </Link>
                <Link
                  href={`/dashboard/proposals?source=${lot.slug}`}
                  className={cn(
                    buttonVariants({ variant: "ghost" }),
                    "h-11 w-full rounded-2xl px-5 text-foreground",
                  )}
                >
                  <Download className="size-4" />
                  Скачать шаблон договора
                </Link>
              </CardContent>
            </Card>

            <div className="rounded-[32px] bg-card p-6">
              <p className="text-sm font-medium text-primary">Юридичне повідомлення</p>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                Оплата за угодою здійснюється напряму між сторонами. Платформа лише
                фіксує активність, відкриття кімнати даних і запис у success fee ledger
                після завершення угоди.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
