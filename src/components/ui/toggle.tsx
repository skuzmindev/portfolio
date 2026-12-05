'use client';

import { Toggle as TogglePrimitive } from '@base-ui/react/toggle';

import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * One pill of the /work filter. Unpressed pills keep a hairline border and the
 * page fill so they still read as pills (and cover the sheet's dots); the
 * pressed one takes the primary fill, so the selection is the strongest mark
 * in the row. Overrides come after the button classes so tailwind-merge drops
 * `rounded-lg` and the ghost's transparency.
 */
export function ToggleGroupItem({
  className,
  pressed,
  ...props
}: React.ComponentProps<typeof TogglePrimitive> & { pressed?: boolean }) {
  return (
    <TogglePrimitive
      className={cn(
        buttonVariants({ variant: pressed ? 'primary' : 'ghost' }),
        'rounded-full',
        !pressed && 'border-border bg-background',
        className
      )}
      {...props}
    />
  );
}
