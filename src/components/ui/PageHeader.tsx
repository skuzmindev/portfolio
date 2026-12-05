/**
 * The masthead for a top-level page. Same type scale as a work detail page, so
 * /work reads as a sibling of the pages they lead into rather than as
 * a different kind of document.
 */
export function PageHeader({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="pt-12 pb-2 md:pt-16">
      <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">
        {title}
      </h1>

      {lead && (
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground md:text-xl">
          {lead}
        </p>
      )}

      {children}
    </header>
  );
}
