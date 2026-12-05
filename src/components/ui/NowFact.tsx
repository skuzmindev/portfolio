import { linkVariants } from '@/components/ui/link-variants';
import { NOW } from '@/lib/profile';

/** The current-role fact, shared by the home hero and the /about header. */
export function NowFact() {
  return (
    <>
      Now: {NOW.role}, writing software for{' '}
      <a
        href={NOW.href}
        target="_blank"
        rel="noopener noreferrer"
        className={linkVariants({ underline: 'always' })}
      >
        {NOW.org}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </>
  );
}
