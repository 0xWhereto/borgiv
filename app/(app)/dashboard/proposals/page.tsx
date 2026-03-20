import Link from "next/link";
import { ArrowRightLeft, Download, MessageSquareMore } from "lucide-react";

import { EconomicsBreakdown } from "@/components/dashboard/economics-breakdown";
import { StatusPill } from "@/components/dashboard/status-pill";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/lib/button-styles";
import {
  formatCurrency,
  getDebtLotById,
  getStatusLabel,
  proposalThreads,
} from "@/lib/mock-marketplace";
import { cn } from "@/lib/utils";

export default function ProposalsPage() {
  return (
    <div className="space-y-6">
      <Card className="soft-card border-none bg-white/80">
        <CardHeader className="space-y-3">
          <p className="text-sm font-medium text-primary">Вхідні пропозиції</p>
          <CardTitle className="text-3xl font-semibold tracking-tight">
            Лінійний сценарій переговорів без складного CRM
          </CardTitle>
          <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
            На одному екрані кредитор бачить вхідні пропозиції, статус переговорів,
            економіку продавця та наступну дію: прийняти, відхилити або перейти до
            генерації документів після прямого погодження угоди.
          </p>
        </CardHeader>
      </Card>

      <div className="space-y-5">
        {proposalThreads.map((proposal) => {
          const lot = getDebtLotById(proposal.debtId);

          if (!lot) {
            return null;
          }

          const tone =
            proposal.status === "accepted"
              ? "accepted"
              : proposal.status === "rejected"
                ? "rejected"
                : "pending";

          return (
            <Card key={proposal.id} className="soft-card border-none bg-white/80">
              <CardContent className="grid gap-6 p-6 xl:grid-cols-[1fr_0.92fr]">
                <div className="space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-primary">{lot.title}</p>
                      <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                        {proposal.buyer}
                      </h2>
                    </div>
                    <StatusPill tone={tone} label={getStatusLabel(proposal.status)} />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-[24px] bg-accent/70 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                        Сума пропозиції
                      </p>
                      <p className="mt-3 text-xl font-semibold">
                        {formatCurrency(proposal.offeredAmount)}
                      </p>
                    </div>
                    <div className="rounded-[24px] bg-accent/70 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                        Подано
                      </p>
                      <p className="mt-3 text-xl font-semibold">{proposal.createdAt}</p>
                    </div>
                    <div className="rounded-[24px] bg-accent/70 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                        Наступний крок
                      </p>
                      <p className="mt-3 text-xl font-semibold">
                        {proposal.status === "accepted"
                          ? "Згенерувати документи"
                          : proposal.status === "pending"
                            ? "Відповісти або вирішити"
                            : "Архів"}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-[28px] bg-card p-5">
                    <div className="flex items-center gap-2 text-sm font-medium text-primary">
                      <MessageSquareMore className="size-4" />
                      Коментар від покупця
                    </div>
                    <p className="mt-3 text-sm leading-7 text-muted-foreground">
                      {proposal.comment}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 rounded-[32px] bg-[#101114] p-6 text-white">
                  <div className="flex items-center gap-2 text-sm font-medium text-white/80">
                    <ArrowRightLeft className="size-4" />
                    Економіка угоди після прийняття
                  </div>
                  <EconomicsBreakdown amount={proposal.offeredAmount} dark />
                  <p className="text-sm leading-7 text-white/70">
                    После принятия предложения стороны рассчитываются напрямую. Платформа
                    только генерирует договор и создает success fee запись в биллинге.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Link
                      href={`/dashboard/debts/${lot.slug}?proposal=${proposal.id}&decision=accept`}
                      className={cn(buttonVariants(), "h-11 rounded-2xl px-5")}
                    >
                      Принять предложение
                    </Link>
                    <Link
                      href={`/dashboard/debts/${lot.slug}?proposal=${proposal.id}&decision=reject`}
                      className={cn(
                        buttonVariants({ variant: "outline" }),
                        "h-11 rounded-2xl border-white/15 bg-white/8 px-5 text-white hover:bg-white/12",
                      )}
                    >
                      Отклонить
                    </Link>
                    <Link
                      href={`/dashboard/proposals?document=${proposal.id}`}
                      className={cn(
                        buttonVariants({ variant: "ghost" }),
                        "h-11 rounded-2xl px-5 text-white hover:bg-white/10 hover:text-white",
                      )}
                    >
                      <Download className="size-4" />
                      Скачать договор
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
