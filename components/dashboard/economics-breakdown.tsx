import { formatCurrency, getSellerEconomics } from "@/lib/mock-marketplace";

type EconomicsBreakdownProps = {
  amount: number;
  compact?: boolean;
  dark?: boolean;
};

export function EconomicsBreakdown({
  amount,
  compact = false,
  dark = false,
}: EconomicsBreakdownProps) {
  const economics = getSellerEconomics(amount);
  const rowClass = compact ? "text-xs" : "text-sm";
  const mutedClass = dark ? "text-white/70" : "text-muted-foreground";
  const valueClass = compact ? "text-base font-semibold" : "text-lg font-semibold";

  return (
    <div className="space-y-3">
      <div className={`flex items-center justify-between ${rowClass}`}>
        <span className={mutedClass}>Цена продажи</span>
        <span className={valueClass}>{formatCurrency(economics.grossSaleAmount)}</span>
      </div>
      <div className={`flex items-center justify-between ${rowClass}`}>
        <span className={mutedClass}>Комиссия платформы 10%</span>
        <span className={`${valueClass} ${dark ? "text-sky-300" : "text-primary"}`}>
          {formatCurrency(economics.platformFeeAmount)}
        </span>
      </div>
      <div className={`h-px ${dark ? "bg-white/10" : "bg-black/5"}`} />
      <div className="flex items-center justify-between">
        <span className={mutedClass}>К выплате продавцу</span>
        <span className={compact ? "text-lg font-semibold" : "text-2xl font-semibold"}>
          {formatCurrency(economics.sellerNetAmount)}
        </span>
      </div>
    </div>
  );
}
