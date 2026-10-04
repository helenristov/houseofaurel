import { cn } from "@/lib/utils";

export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-9 shrink-0", className)}>
      <rect width="32" height="32" fill="var(--color-accent)" />
      <g
        fill="none"
        stroke="var(--color-accent-fg)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M7.6 26.4C6.4 19.2 9.2 11.2 16 5.6" />
        <path d="M16 5.6c6.8 5.6 9.6 13.6 8.4 20.8" />
        <path d="M7.6 26.4c-1.7.7-2.8-.6-2.1-1.8" />
        <path d="M24.4 26.4c1.7.7 2.8-.6 2.1-1.8" />
        <path d="M11 17.7c3.3-1.5 6.7-1.5 10 .2" />
      </g>
      <path fill="var(--color-accent-fg)" d="M20.4 17.2c3.2-2 5.4.4 3.6 2.8-1.6-.8-3-1.6-3.6-2.8z" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-display text-lg font-medium uppercase tracking-[0.22em]", className)}>
      Aurel
    </span>
  );
}
