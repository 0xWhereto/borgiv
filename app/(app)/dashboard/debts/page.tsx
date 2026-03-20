import { DebtsCatalog } from "@/components/dashboard/debts-catalog";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

export default function DebtsPage() {
  return (
    <div className="space-y-6">
      <Card className="soft-card border-none bg-white/80">
        <CardHeader className="space-y-3">
          <p className="text-sm font-medium text-primary">Маркетплейс боргів</p>
          <CardTitle className="text-3xl font-semibold tracking-tight">
            Легкий каталог для покупця боргу
          </CardTitle>
          <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
            У картці залишаємо лише головне: суму боргу, ціну продажу, дисконт, тег,
            дату погашення, назву та короткий опис. Усі деталі, документи й дії
            відкриваються вже всередині лота.
          </p>
        </CardHeader>
      </Card>

      <DebtsCatalog />
    </div>
  );
}
