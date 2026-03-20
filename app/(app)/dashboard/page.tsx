import Link from "next/link";
import {
  ArrowRight,
  BadgePercent,
  BriefcaseBusiness,
  CalendarDays,
  FileLock2,
  Wallet,
} from "lucide-react";

import { DebtLotCard } from "@/components/dashboard/debt-lot-card";
import { StatusPill } from "@/components/dashboard/status-pill";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/lib/button-styles";
import {
  debtLots,
  formatDate,
  formatCurrency,
  getDiscountPercent,
  getStatusLabel,
  proposalThreads,
} from "@/lib/mock-marketplace";
import { cn } from "@/lib/utils";

const metrics = [
  {
    label: "Активные карточки",
    value: debtLots.filter((item) => item.status === "active").length.toString(),
    icon: FileLock2,
  },
  {
    label: "Открытые предложения",
    value: proposalThreads.filter((item) => item.status === "pending").length.toString(),
    icon: ArrowRight,
  },
  {
    label: "Потенційний обсяг продажу",
    value: formatCurrency(
      debtLots
        .filter((item) => item.status !== "closed")
        .reduce((sum, item) => sum + item.discountPrice, 0),
    ),
    icon: Wallet,
  },
  {
    label: "Середній дисконт",
    value: `${Math.round(
      debtLots.reduce(
        (sum, item) => sum + getDiscountPercent(item.totalDebtAmount, item.discountPrice),
        0,
      ) / debtLots.length,
    )}%`,
    icon: BadgePercent,
  },
];

export default function DashboardPage() {
  const featuredLot = debtLots[0];
  const featuredDiscount = getDiscountPercent(
    featuredLot.totalDebtAmount,
    featuredLot.discountPrice,
  );

  return (
    <div className="space-y-6">
      <Card className="soft-card border-none bg-white/80">
        <CardHeader className="space-y-3">
          <p className="text-sm font-medium text-primary">Огляд робочого простору</p>
          <CardTitle className="text-3xl font-semibold tracking-tight">
            Операційний кабінет для кредитора, покупця та адміністратора
          </CardTitle>
          <p className="max-w-2xl text-sm leading-7 text-muted-foreground">
            Цей екран уже відображає продуктову логіку з ТЗ: каталог боргів,
            переговори щодо пропозицій, доступ до кімнати даних і ключові параметри
            лотів для швидкого перегляду покупцем.
          </p>
        </CardHeader>
      </Card>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="soft-card border-none bg-white/80">
            <CardContent className="space-y-5 p-6">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-primary">
                <Icon className="size-5" />
              </span>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="text-2xl font-semibold tracking-tight">{value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="soft-card border-none bg-white/80">
          <CardContent className="space-y-5 p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-primary">Головний лот</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                  {featuredLot.title}
                </h2>
              </div>
              <StatusPill
                tone="active"
                label={getStatusLabel(featuredLot.status)}
                className="shrink-0"
              />
            </div>
            <div className="rounded-[32px] bg-[#101114] p-6 text-white">
              <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
                <div className="space-y-4">
                  <p className="text-sm text-white/70">
                    Тут залишені тільки публічні параметри лота: сума боргу,
                    ціна продажу, дисконт і дата погашення.
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[24px] bg-white/6 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-white/45">
                        Загальна сума боргу
                      </p>
                      <p className="mt-3 text-xl font-semibold">
                        {formatCurrency(featuredLot.totalDebtAmount)}
                      </p>
                    </div>
                    <div className="rounded-[24px] bg-white/6 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-white/45">
                        Сума продажу
                      </p>
                      <p className="mt-3 text-xl font-semibold">
                        {formatCurrency(featuredLot.discountPrice)}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="grid gap-3">
                  <div className="rounded-[24px] bg-white/6 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-white/45">
                      Дисконт
                    </p>
                    <p className="mt-3 text-xl font-semibold">{featuredDiscount}%</p>
                  </div>
                  <div className="rounded-[24px] bg-white/6 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-white/45">
                      Дата погашення
                    </p>
                    <p className="mt-3 inline-flex items-center gap-2 text-xl font-semibold">
                      <CalendarDays className="size-4 text-sky-300" />
                      {formatDate(featuredLot.maturityDate)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="soft-card border-none bg-white/80">
          <CardContent className="space-y-4 p-6">
            <p className="text-sm font-medium text-primary">Пульс переговорів</p>
            <h2 className="text-2xl font-semibold tracking-tight">
              Що зараз потребує уваги команди.
            </h2>
            <div className="space-y-3">
              {proposalThreads.map((proposal) => (
                <div
                  key={proposal.id}
                  className="rounded-[24px] bg-accent/70 p-4 text-sm leading-7"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-foreground">{proposal.buyer}</span>
                    <StatusPill
                      tone={
                        proposal.status === "accepted"
                          ? "accepted"
                          : proposal.status === "rejected"
                            ? "rejected"
                            : "pending"
                      }
                      label={getStatusLabel(proposal.status)}
                    />
                  </div>
                  <p className="mt-2 text-muted-foreground">{proposal.comment}</p>
                  <p className="mt-3 font-medium text-foreground">
                    Пропозиція: {formatCurrency(proposal.offeredAmount)}
                  </p>
                </div>
              ))}
            </div>
            <Link
              href="/dashboard/proposals"
              className={cn(buttonVariants(), "h-11 rounded-2xl px-5")}
            >
              Відкрити вхідні пропозиції
              <ArrowRight className="size-4" />
            </Link>
          </CardContent>
        </Card>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-primary">Попередній вигляд маркетплейсу</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">
              Компактні картки для швидкого відбору
            </h2>
          </div>
          <Link
            href="/dashboard/debts"
            className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-2xl px-5")}
          >
            <BriefcaseBusiness className="size-4" />
            Відкрити весь каталог
          </Link>
        </div>

        <DebtLotCard lot={featuredLot} />
      </section>
    </div>
  );
}
