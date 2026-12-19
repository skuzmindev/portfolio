import { linkVariants } from './link-variants.ts';

/** The slice of hast this plugin touches; no @types/hast dependency for it. */
interface Node {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
}

const SHIFT: Record<string, string> = { h1: 'h2', h2: 'h3', h3: 'h4' };

/**
 * Write-up markdown → site HTML. The look lives in `.prose` (globals.css); this
 * does what CSS can't:
 * - headings shift down one level: the page owns the h1, so markdown starts at h2
 * - external links open in a new tab; every link gets the link classes
 * - images load lazily
 * - tables sit in a scroll box so a wide one never widens the page
 */
export function rehypeWork() {
  return (tree: Node) => walk(tree);
}

function walk(node: Node) {
  const kids = node.children ?? [];
  kids.forEach((child, i) => {
    if (child.type !== 'element') return;
    const props = (child.properties ??= {});
    const tag = child.tagName ?? '';

    if (SHIFT[tag]) child.tagName = SHIFT[tag];
    if (tag === 'a') {
      props.className = linkVariants({ tone: 'primary' });
      const href = String(props.href ?? '');
      if (href && !href.startsWith('/') && !href.startsWith('#')) {
        props.target = '_blank';
        props.rel = 'noopener noreferrer';
      }
    }
    if (tag === 'img') {
      props.loading = 'lazy';
      props.decoding = 'async';
    }
    walk(child);
    if (tag === 'table') {
      kids[i] = {
        type: 'element',
        tagName: 'div',
        properties: { className: 'my-4 overflow-x-auto' },
        children: [child],
      };
    }
  });
}
