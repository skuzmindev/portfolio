import { getCollection, type CollectionEntry } from 'astro:content';
import {
  STATUS_BY_KIND,
  type WorkKind,
  type WorkStatus,
} from '@/lib/work-status';

/**
 * What a card renders. Kind-specific fields are optional rather than a
 * discriminated union — consumers branch on `kind` in a handful of places, and
 * a union would only buy casts at every call site.
 */
export interface WorkSummary {
  kind: WorkKind;
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  status: WorkStatus;
  url: string;
  youtubeUrl?: string;
  // project
  github?: string;
  demo?: string;
  // research
  authors?: string[];
  conference?: string;
}

/**
 * A full document. `getAllWork` deliberately drops these fields, so only
 * `getWorkBySlug` returns this type — the extra shape is what stops a card from
 * reading a `content` the list never needed.
 */
export interface WorkItem extends WorkSummary {
  content: string;
  abstract?: string;
  pdf?: string;
  poster?: string;
}

/** Frontmatter is untyped YAML — nothing validates it before it reaches here. */
type Frontmatter = Record<string, unknown>;

const str = (v: unknown): string | undefined =>
  typeof v === 'string' && v.trim() !== '' ? v.trim() : undefined;

const strArray = (v: unknown): string[] | undefined =>
  Array.isArray(v)
    ? v.filter((x): x is string => typeof x === 'string')
    : undefined;

/**
 * Dates are written quoted in the frontmatter so YAML keeps them as strings.
 * If one is ever left unquoted, js-yaml parses it to a Date and shifts it by the
 * local offset — normalise back to the `YYYY-MM-DD` that `formatDate` expects.
 */
function toDate(v: unknown): string {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return str(v) ?? '';
}

/**
 * Falls back when a document has no `status`, or carries one that isn't legal
 * for its kind — either way the card still renders.
 */
function toStatus(value: unknown, kind: WorkKind): WorkStatus {
  const allowed: readonly string[] = STATUS_BY_KIND[kind];
  const v = str(value);
  if (v && allowed.includes(v)) return v as WorkStatus;
  return kind === 'research' ? 'draft' : 'completed';
}

function toSummary(slug: string, fm: Frontmatter): WorkSummary {
  const kind: WorkKind = fm.kind === 'research' ? 'research' : 'project';
  const title = str(fm.title);
  const date = toDate(fm.date);
  // Without these a card renders an empty link and "Invalid Date": stop the build
  // instead. YYYY-MM-DD only: the sort and the card's year both read it as text.
  if (
    !title ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(Date.parse(date))
  ) {
    throw new Error(
      `content/work/${slug}.md: needs a \`title\` and a quoted \`date\` like '2026-09-12'`
    );
  }

  return {
    kind,
    slug,
    title,
    description: str(fm.description) ?? '',
    date,
    tags: strArray(fm.tags) ?? [],
    status: toStatus(fm.status, kind),
    url: `/work/${slug}`,
    youtubeUrl: str(fm.youtubeUrl),
    github: str(fm.github),
    demo: str(fm.demo),
    authors: strArray(fm.authors),
    conference: str(fm.conference),
  };
}

type WorkEntry = CollectionEntry<'work'>;

/** Every entry, newest first. The filename is the slug (`entry.id`). */
export async function getAllWork(): Promise<WorkSummary[]> {
  const entries = await getCollection('work');
  return entries
    .map(e => toSummary(e.id, e.data))
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** The full document for a detail page; pass the entry to `render()` for the body. */
export function toWorkItem(entry: WorkEntry): WorkItem {
  const data = entry.data as Frontmatter;
  return {
    ...toSummary(entry.id, data),
    content: entry.body?.trim() ?? '',
    abstract: str(data.abstract),
    pdf: str(data.pdf),
    poster: str(data.poster),
  };
}
