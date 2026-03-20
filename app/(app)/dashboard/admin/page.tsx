import { BellRing, FileCheck2, ShieldAlert, UserRoundCheck } from "lucide-react";

import { StatusPill } from "@/components/dashboard/status-pill";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminQueue } from "@/lib/mock-marketplace";

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <Card className="soft-card border-none bg-white/80">
        <CardHeader className="space-y-3">
          <p className="text-sm font-medium text-primary">Модерація адміністратора</p>
          <CardTitle className="text-3xl font-semibold tracking-tight">
            Черги верифікації, публікації та аудиту
          </CardTitle>
          <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
            Адмін-зона показує лише операційний контроль: модерацію користувачів,
            лотів, скарг і доступів. Платформа не бере участі в платежах і не
            підписує документи замість сторін.
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[28px] bg-accent/70 p-5">
            <UserRoundCheck className="size-5 text-primary" />
            <p className="mt-4 text-xl font-semibold tracking-tight">Перевірка KYC</p>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              Перевірка ролей, юридичних реквізитів і згод з умовами та політикою.
            </p>
          </div>
          <div className="rounded-[28px] bg-accent/70 p-5">
            <FileCheck2 className="size-5 text-primary" />
            <p className="mt-4 text-xl font-semibold tracking-tight">Перевірка лотів</p>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              Контроль публичной карточки, скрытия sensitive data и состава документов.
            </p>
          </div>
          <div className="rounded-[28px] bg-accent/70 p-5">
            <BellRing className="size-5 text-primary" />
            <p className="mt-4 text-xl font-semibold tracking-tight">Журнали аудиту</p>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              Доступы к Data Room, просмотры и скачивания документов.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {adminQueue.map((item) => (
          <Card key={item.id} className="soft-card border-none bg-white/80">
            <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-primary">
                  <ShieldAlert className="size-5" />
                </span>
                <div>
                  <p className="text-lg font-semibold tracking-tight">{item.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Тип черги: {item.type} • Вік: {item.age}
                  </p>
                </div>
              </div>
              <StatusPill
                tone={
                  item.status === "resolved"
                    ? "accepted"
                    : item.status === "in_review"
                      ? "pending"
                      : "active"
                }
                label={item.status.replace("_", " ")}
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
