import Link from "next/link";
import { MailCheck, Shield } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/lib/button-styles";
import { cn } from "@/lib/utils";

type OnboardingPageProps = {
  searchParams?: Promise<{
    email?: string;
  }>;
};

export default async function OnboardingPage({
  searchParams,
}: OnboardingPageProps) {
  const params = (await searchParams) ?? {};

  return (
    <Card className="soft-card border-none bg-white/80">
      <CardHeader className="space-y-4 px-6 pt-6 sm:px-8 sm:pt-8">
        <p className="text-sm font-medium text-primary">Початкове налаштування</p>
        <CardTitle className="text-3xl font-semibold tracking-tight">
          Аккаунт создан
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 px-6 pb-6 sm:px-8 sm:pb-8">
        <div className="rounded-[28px] bg-[#101114] p-6 text-white">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-white/10">
              <MailCheck className="size-5" />
            </span>
            <div>
              <p className="text-sm text-white/70">Наступний крок</p>
              <p className="text-lg font-semibold tracking-tight">
                Аккаунт створено і він готовий до входу.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 text-sm leading-7 text-muted-foreground">
          <p>
            Реєстрацію для <span className="font-semibold text-foreground">{params.email ?? "вашого email"}</span>{" "}
            завершено. Профіль користувача та його роль уже зберігаються у власній базі даних.
          </p>
          <div className="rounded-[28px] bg-accent/60 p-5">
            <div className="flex items-start gap-3">
              <Shield className="mt-1 size-5 text-primary" />
              <p>
                Базовий сценарій уже передбачає юридичні згоди та KYC-поля.
                Далі додамо збереження профілю, `verification_status` і рольове
                перенаправлення після входу.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            className={cn(buttonVariants({ variant: "default" }), "h-12 rounded-2xl px-6")}
            href="/login"
          >
            Перейти ко входу
          </Link>
          <Link
            className={cn(buttonVariants({ variant: "outline" }), "h-12 rounded-2xl px-6")}
            href="/"
          >
            Вернуться на главную
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
