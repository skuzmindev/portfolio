/** Mono label on a hairline rule — an annotation on a drawing. */
export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-8 flex items-center gap-4">
      <h2 className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
        {children}
      </h2>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
