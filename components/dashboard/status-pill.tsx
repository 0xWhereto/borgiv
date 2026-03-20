import { cn } from "@/lib/utils";

type StatusPillProps = {
  tone: "active" | "negotiation" | "closed" | "pending" | "accepted" | "rejected";
  label: string;
  className?: string;
};

const toneClasses: Record<StatusPillProps["tone"], string> = {
  active: "bg-emerald-500/12 text-emerald-700 ring-emerald-500/15",
  negotiation: "bg-amber-500/12 text-amber-700 ring-amber-500/15",
  closed: "bg-slate-900/8 text-slate-700 ring-slate-900/8",
  pending: "bg-sky-500/12 text-sky-700 ring-sky-500/15",
  accepted: "bg-emerald-500/12 text-emerald-700 ring-emerald-500/15",
  rejected: "bg-rose-500/12 text-rose-700 ring-rose-500/15",
};

export function StatusPill({ tone, label, className }: StatusPillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ring-1",
        toneClasses[tone],
        className,
      )}
    >
      {label}
    </span>
  );
}
