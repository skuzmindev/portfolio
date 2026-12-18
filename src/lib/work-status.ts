/** The statuses a work item may carry, split by kind, plus their display labels. */
export type WorkKind = 'project' | 'research';

export const STATUS_BY_KIND = {
  project: ['completed', 'in-progress', 'archived'],
  research: ['published', 'presented', 'preprint', 'in-review', 'draft'],
} as const;

/** Every legal status, across both kinds. */
export type WorkStatus = (typeof STATUS_BY_KIND)[WorkKind][number];

/** Badge colour per status: done, under way, or neutral. */
export const STATUS_BADGE: Record<WorkStatus, 'done' | 'active' | 'ghost'> = {
  completed: 'done',
  published: 'done',
  presented: 'done',
  'in-progress': 'active',
  'in-review': 'active',
  preprint: 'active',
  draft: 'active',
  archived: 'ghost',
};

/** `in-progress` -> `In progress`. */
export function statusLabel(status: string): string {
  return status[0].toUpperCase() + status.slice(1).replace('-', ' ');
}
