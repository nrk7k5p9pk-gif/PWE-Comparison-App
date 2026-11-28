/** Platzhalter beim Laden: Flächen mit warmem Schimmer statt Spinner (CLAUDE.md 5.2). */
export function SkeletonRows({ rows = 3, label }: { rows?: number; label: string }) {
  return (
    <div
      role="status"
      aria-label={label}
      className="bg-surface divide-line divide-y overflow-hidden rounded-[22px] shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06]"
    >
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 px-5 py-5">
          <div className="flex-1 space-y-2">
            <div className="shimmer h-4 w-2/5 rounded-full" />
            <div className="shimmer h-3 w-3/5 rounded-full" />
          </div>
          <div className="shimmer h-6 w-24 rounded-full" />
        </div>
      ))}
    </div>
  );
}
