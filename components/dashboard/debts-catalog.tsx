"use client";

import { useMemo, useState } from "react";
import { ArrowDownWideNarrow, CalendarRange, Filter, RotateCcw } from "lucide-react";

import { DebtLotCard } from "@/components/dashboard/debt-lot-card";
import { Input } from "@/components/ui/input";
import { debtLots, formatCurrency, getDiscountPercent } from "@/lib/mock-marketplace";

type SortKey =
  | "newest-maturity"
  | "latest-maturity"
  | "debt-desc"
  | "debt-asc"
  | "discount-desc"
  | "sale-asc"
  | "sale-desc";

export function DebtsCatalog() {
  const [minDebtAmount, setMinDebtAmount] = useState("");
  const [maxDebtAmount, setMaxDebtAmount] = useState("");
  const [minDiscount, setMinDiscount] = useState("");
  const [maxDiscount, setMaxDiscount] = useState("");
  const [maturityFrom, setMaturityFrom] = useState("");
  const [maturityTo, setMaturityTo] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("newest-maturity");

  const filteredLots = useMemo(() => {
    const minDebt = Number(minDebtAmount) || 0;
    const maxDebt = Number(maxDebtAmount) || Number.POSITIVE_INFINITY;
    const minDiscountValue = Number(minDiscount) || 0;
    const maxDiscountValue = Number(maxDiscount) || Number.POSITIVE_INFINITY;
    const fromDate = maturityFrom ? new Date(maturityFrom) : null;
    const toDate = maturityTo ? new Date(maturityTo) : null;

    const filtered = debtLots.filter((lot) => {
      const discountPercent = getDiscountPercent(lot.totalDebtAmount, lot.discountPrice);
      const maturityDate = new Date(lot.maturityDate);

      const matchesDebt =
        lot.totalDebtAmount >= minDebt && lot.totalDebtAmount <= maxDebt;
      const matchesDiscount =
        discountPercent >= minDiscountValue && discountPercent <= maxDiscountValue;
      const matchesFrom = !fromDate || maturityDate >= fromDate;
      const matchesTo = !toDate || maturityDate <= toDate;

      return matchesDebt && matchesDiscount && matchesFrom && matchesTo;
    });

    filtered.sort((left, right) => {
      switch (sortBy) {
        case "latest-maturity":
          return (
            new Date(right.maturityDate).getTime() - new Date(left.maturityDate).getTime()
          );
        case "debt-desc":
          return right.totalDebtAmount - left.totalDebtAmount;
        case "debt-asc":
          return left.totalDebtAmount - right.totalDebtAmount;
        case "discount-desc":
          return (
            getDiscountPercent(right.totalDebtAmount, right.discountPrice) -
            getDiscountPercent(left.totalDebtAmount, left.discountPrice)
          );
        case "sale-asc":
          return left.discountPrice - right.discountPrice;
        case "sale-desc":
          return right.discountPrice - left.discountPrice;
        case "newest-maturity":
        default:
          return (
            new Date(left.maturityDate).getTime() - new Date(right.maturityDate).getTime()
          );
      }
    });

    return filtered;
  }, [
    maturityFrom,
    maturityTo,
    maxDebtAmount,
    maxDiscount,
    minDebtAmount,
    minDiscount,
    sortBy,
  ]);

  const resetFilters = () => {
    setMinDebtAmount("");
    setMaxDebtAmount("");
    setMinDiscount("");
    setMaxDiscount("");
    setMaturityFrom("");
    setMaturityTo("");
    setSortBy("newest-maturity");
  };

  return (
    <div className="space-y-5">
      <div className="rounded-[30px] bg-white/88 p-5 shadow-[0_18px_50px_-34px_rgba(15,23,42,0.18)]">
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <p className="text-sm font-medium text-primary">Фільтри каталогу</p>
              <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                Покупець бачить лише ключові параметри лота: суму боргу, ціну продажу,
                дисконт, короткий опис, тег і дату погашення.
              </p>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 rounded-2xl bg-muted px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
            >
              <RotateCcw className="size-4 text-primary" />
              Скинути
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-[24px] bg-muted/50 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-foreground">
                <Filter className="size-4 text-primary" />
                Сума боргу
              </div>
              <div className="grid gap-2">
                <Input
                  type="number"
                  value={minDebtAmount}
                  onChange={(event) => setMinDebtAmount(event.target.value)}
                  placeholder="Від"
                  className="h-11 rounded-2xl border-none bg-white"
                />
                <Input
                  type="number"
                  value={maxDebtAmount}
                  onChange={(event) => setMaxDebtAmount(event.target.value)}
                  placeholder="До"
                  className="h-11 rounded-2xl border-none bg-white"
                />
              </div>
            </div>

            <div className="rounded-[24px] bg-muted/50 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-foreground">
                <Filter className="size-4 text-primary" />
                Дисконт
              </div>
              <div className="grid gap-2">
                <Input
                  type="number"
                  value={minDiscount}
                  onChange={(event) => setMinDiscount(event.target.value)}
                  placeholder="Від %"
                  className="h-11 rounded-2xl border-none bg-white"
                />
                <Input
                  type="number"
                  value={maxDiscount}
                  onChange={(event) => setMaxDiscount(event.target.value)}
                  placeholder="До %"
                  className="h-11 rounded-2xl border-none bg-white"
                />
              </div>
            </div>

            <div className="rounded-[24px] bg-muted/50 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-foreground">
                <CalendarRange className="size-4 text-primary" />
                Дата погашення
              </div>
              <div className="grid gap-2">
                <Input
                  type="date"
                  value={maturityFrom}
                  onChange={(event) => setMaturityFrom(event.target.value)}
                  className="h-11 rounded-2xl border-none bg-white"
                />
                <Input
                  type="date"
                  value={maturityTo}
                  onChange={(event) => setMaturityTo(event.target.value)}
                  className="h-11 rounded-2xl border-none bg-white"
                />
              </div>
            </div>

            <div className="rounded-[24px] bg-muted/50 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-foreground">
                <ArrowDownWideNarrow className="size-4 text-primary" />
                Сортування
              </div>
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as SortKey)}
                className="h-11 w-full rounded-2xl border-none bg-white px-4 text-sm text-foreground shadow-sm outline-none"
              >
                <option value="newest-maturity">Найближче погашення</option>
                <option value="latest-maturity">Найпізніше погашення</option>
                <option value="debt-desc">Найбільша сума боргу</option>
                <option value="debt-asc">Найменша сума боргу</option>
                <option value="discount-desc">Найбільший дисконт</option>
                <option value="sale-asc">Найнижча ціна продажу</option>
                <option value="sale-desc">Найвища ціна продажу</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="rounded-full bg-accent/70 px-3 py-1.5 text-foreground">
              Знайдено лотів: {filteredLots.length}
            </span>
            {filteredLots[0] ? (
              <span className="rounded-full bg-accent/70 px-3 py-1.5 text-foreground">
                Від {formatCurrency(filteredLots[0].discountPrice)} у поточному порядку
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {filteredLots.length > 0 ? (
          filteredLots.map((lot) => <DebtLotCard key={lot.id} lot={lot} />)
        ) : (
          <div className="rounded-[28px] bg-white/88 p-8 text-center text-sm leading-7 text-muted-foreground shadow-[0_18px_50px_-34px_rgba(15,23,42,0.18)]">
            За вибраними параметрами лоти не знайдено. Змініть фільтри або скиньте їх.
          </div>
        )}
      </div>
    </div>
  );
}
