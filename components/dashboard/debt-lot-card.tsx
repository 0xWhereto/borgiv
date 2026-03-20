import Link from "next/link";
import { ArrowRight, CalendarDays, Tag } from "lucide-react";

import { StatusPill } from "@/components/dashboard/status-pill";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/lib/button-styles";
import {
  type DebtLot,
  formatDate,
  formatCurrency,
  getDiscountPercent,
  getStatusLabel,
} from "@/lib/mock-marketplace";
import { cn } from "@/lib/utils";

type DebtLotCardProps = {
  lot: DebtLot;
};

function getTone(status: DebtLot["status"]) {
  if (status === "active") return "active";
  if (status === "negotiation") return "negotiation";
  return "closed";
}

export function DebtLotCard({ lot }: DebtLotCardProps) {
  const discountPercent = getDiscountPercent(lot.totalDebtAmount, lot.discountPrice);

  return (
    <Card className="rounded-[28px] border-none bg-white/88 shadow-[0_14px_40px_-28px_rgba(15,23,42,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-32px_rgba(15,23,42,0.2)]">
      <CardContent className="space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill tone={getTone(lot.status)} label={getStatusLabel(lot.status)} />
              <span className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-medium text-primary">
                <Tag className="size-3.5" />
                {lot.tag}
              </span>
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                {lot.category}
              </span>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{lot.title}</h2>
              <p className="max-w-3xl text-sm leading-6 text-muted-foreground">{lot.teaser}</p>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-2 text-xs font-medium text-muted-foreground">
            <CalendarDays className="size-3.5" />
            Погашення до {formatDate(lot.maturityDate)}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-[24px] bg-[#101114] px-4 py-4 text-white">
            <p className="text-[11px] uppercase tracking-[0.16em] text-white/50">Сума боргу</p>
            <p className="mt-2 text-xl font-semibold">{formatCurrency(lot.totalDebtAmount)}</p>
          </div>
          <div className="rounded-[24px] bg-muted/55 px-4 py-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              Ціна продажу
            </p>
            <p className="mt-2 text-xl font-semibold">{formatCurrency(lot.discountPrice)}</p>
          </div>
          <div className="rounded-[24px] bg-muted/55 px-4 py-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              Дисконт
            </p>
            <p className="mt-2 text-xl font-semibold">{discountPercent}%</p>
          </div>
          <div className="rounded-[24px] bg-muted/55 px-4 py-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              Публічний опис
            </p>
            <p className="mt-2 text-sm font-medium text-foreground">{lot.debtorMask}</p>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-black/5 pt-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="rounded-full bg-accent/70 px-3 py-1.5">
              {lot.documentsCount} документів
            </span>
            <span className="rounded-full bg-accent/70 px-3 py-1.5">
              {lot.accessLevel === "public" ? "Публічний перегляд" : "Кімната даних за запитом"}
            </span>
            <span className="rounded-full bg-accent/70 px-3 py-1.5">{lot.stage}</span>
          </div>
          <Link
            href={`/dashboard/debts/${lot.slug}`}
            className={cn(buttonVariants({ variant: "outline" }), "h-10 rounded-2xl px-4")}
          >
            Відкрити деталі
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
