import Link from "next/link";

import { BrandMark } from "@/components/brand-mark";

type LegalShellProps = {
  title: string;
  description: string;
  sections: Array<{
    title: string;
    body: string;
  }>;
};

export function LegalShell({ title, description, sections }: LegalShellProps) {
  return (
    <div className="min-h-screen py-6">
      <div className="page-shell">
        <div className="glass-panel mb-8 flex items-center justify-between rounded-3xl border border-white/40 px-5 py-4">
          <BrandMark />
          <Link className="text-sm font-medium text-muted-foreground" href="/">
            На главную
          </Link>
        </div>

        <div className="soft-card max-w-4xl p-8 sm:p-10">
          <div className="space-y-4 border-b border-black/5 pb-8">
            <p className="text-sm font-medium text-primary">Юридична інформація</p>
            <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
            <p className="max-w-2xl text-base leading-8 text-muted-foreground">
              {description}
            </p>
          </div>

          <div className="space-y-8 pt-8">
            {sections.map((section) => (
              <section key={section.title} className="space-y-3">
                <h2 className="text-xl font-semibold tracking-tight">{section.title}</h2>
                <p className="text-sm leading-7 text-muted-foreground">{section.body}</p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
