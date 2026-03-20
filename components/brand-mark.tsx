"use client";

import Link from "next/link";

import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
};

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-3 text-sm font-semibold", className)}
    >
      <span className="flex size-10 items-center justify-center rounded-2xl bg-foreground text-background shadow-[0_20px_40px_-28px_rgba(15,23,42,0.45)]">
        BM
      </span>
      <span className="flex flex-col">
        <span className="tracking-tight text-foreground">Borgiv Marketplace</span>
        <span className="text-xs font-medium text-muted-foreground">
          Платформа для продажу боргів
        </span>
      </span>
    </Link>
  );
}
