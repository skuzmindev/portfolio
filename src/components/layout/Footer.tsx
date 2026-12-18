import Link from 'next/link';
import { Github, Linkedin } from '@/components/icons/brand-icons';
import { EMAIL } from '@/lib/profile';
import { linkVariants } from '@/components/ui/link-variants';
import { cn } from '@/lib/utils';

const pages = [
  { href: '/', label: 'Home' },
  { href: '/#work', label: 'Work' },
];

const externals = [
  { href: 'https://github.com/skuzmindev', label: 'GitHub', Icon: Github },
  {
    href: 'https://www.linkedin.com/in/skuzmin-dev',
    label: 'LinkedIn',
    Icon: Linkedin,
  },
];

/**
 * Opaque background on purpose: the sheet ends where the drawing ends. Letting
 * the grid run on through the footer left the page with no bottom edge.
 */
export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-background py-8">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 px-6 text-sm text-muted-foreground lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-8">
        <span className="lg:justify-self-start">
          © {new Date().getFullYear()} Serhii Kuzmin
        </span>

        <nav aria-label="Footer" className="lg:justify-self-center">
          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {pages.map(page => {
              // Hash links stay plain <a>: Next ignores a click to the hash already in the URL.
              const Anchor = page.href.includes('#') ? 'a' : Link;
              return (
                <li key={page.href}>
                  <Anchor href={page.href} className={linkVariants()}>
                    {page.label}
                  </Anchor>
                </li>
              );
            })}
          </ul>
        </nav>

        <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 lg:justify-self-end">
          {externals.map(({ href, label, Icon }) => (
            <li key={href}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  linkVariants(),
                  'inline-flex items-center gap-1.5'
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
          <li>
            <a href={`mailto:${EMAIL}`} className={linkVariants()}>
              Email
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
