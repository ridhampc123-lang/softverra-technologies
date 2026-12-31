import Image from "next/image";
import { cn } from "@/lib/utils";

interface TechnodictBadgeProps {
  className?: string;
  label?: string;
  compact?: boolean;
}

export function TechnodictBadge({
  className,
  label = "A Company Under",
  compact = false,
}: TechnodictBadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/80 backdrop-blur-md shadow-xs",
        compact ? "px-3 py-1.5" : "px-3.5 py-2",
        className
      )}
    >
      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400 whitespace-nowrap">
        {label}
      </span>
      <span className="h-4 w-px bg-slate-200 dark:bg-slate-700 shrink-0" aria-hidden="true" />
      <div className="rounded-lg bg-white px-2 py-0.5 flex items-center justify-center shrink-0">
        <Image
          src="/logos/technodict-logo.png"
          alt="TECHNODICT — The AI Company"
          width={160}
          height={38}
          className={cn("w-auto object-contain", compact ? "h-5" : "h-6")}
        />
      </div>
    </div>
  );
}
