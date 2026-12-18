import { notFound } from 'next/navigation';

// An unmatched URL never enters (site)/layout, so Next shows its bare default
// 404. Catching it here renders (site)/not-found.tsx inside the site's shell.
export default function Missing() {
  notFound();
}
