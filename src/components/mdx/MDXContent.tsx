import type { ElementType } from 'react';
import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import { linkVariants } from '@/components/ui/link-variants';
import { cn } from '@/lib/utils';

/**
 * A renderer that styles one tag. It drops react-markdown's `node` prop, which
 * would otherwise land in the HTML as `node="[object Object]"`, and merges any
 * class the markdown sets (`language-ts` on a code block) instead of losing ours.
 */
function styled(Tag: ElementType, base: string) {
  return function Styled({
    node,
    className,
    ...props
  }: {
    node?: unknown;
    className?: string;
  }) {
    return <Tag className={cn(base, className)} {...props} />;
  };
}

// Headings shift down one level: the page owns the h1, so markdown starts at h2.
// Hairline rules under the top two levels, body at 16px.
const components: Components = {
  h1: styled(
    'h2',
    'mt-8 mb-4 border-b border-border pb-2 text-2xl font-semibold first:mt-0'
  ),
  h2: styled(
    'h3',
    'mt-8 mb-4 border-b border-border pb-2 text-xl font-semibold first:mt-0'
  ),
  h3: styled('h4', 'mt-6 mb-3 text-base font-semibold'),
  p: styled('p', 'mb-4 leading-relaxed'),
  ul: styled('ul', 'mb-4 ml-6 list-disc space-y-1.5'),
  ol: styled('ol', 'mb-4 ml-6 list-decimal space-y-1.5'),
  blockquote: styled(
    'blockquote',
    'my-4 border-l-4 border-border pl-4 text-subtle-foreground'
  ),
  code: styled(
    'code',
    'rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em]'
  ),
  pre: styled('pre', 'mb-4 overflow-x-auto rounded-lg bg-muted p-4 text-xs'),
  thead: styled('thead', 'bg-muted'),
  th: styled('th', 'border border-border px-3 py-1.5 text-left font-semibold'),
  td: styled('td', 'border border-border px-3 py-1.5'),
  hr: styled('hr', 'my-6 border-border'),
  a: ({ node, href, className, ...props }) => (
    <a
      href={href}
      className={cn(linkVariants({ tone: 'primary' }), className)}
      {...(href && !href.startsWith('/')
        ? { target: '_blank', rel: 'noopener noreferrer' }
        : {})}
      {...props}
    />
  ),
  img: ({ node, alt, className, ...props }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={alt ?? ''}
      loading="lazy"
      decoding="async"
      className={cn(
        'my-4 h-auto w-full rounded-lg border border-border',
        className
      )}
      {...props}
    />
  ),
  table: ({ node, className, ...props }) => (
    <div className="my-4 overflow-x-auto">
      <table className={cn('w-full border-collapse', className)} {...props} />
    </div>
  ),
};

export function MDXContent({ source }: { source: string }) {
  return (
    // Bare URLs in a references list are one unbreakable word; let them wrap.
    <div className="text-base wrap-break-word">
      <ReactMarkdown components={components}>{source}</ReactMarkdown>
    </div>
  );
}
