/**
 * Grouped by where the work sits in a system, lowest layer first — the order
 * an engineer reads, and the order that matches what I want to be hired for.
 */
export const STACK: { label: string; items: string[]; dots?: boolean }[] = [
  {
    label: 'Languages',
    items: ['Python', 'C++', 'C', 'Java', 'TypeScript', 'SQL'],
    dots: true,
  },
  {
    label: 'Backend & data',
    items: ['FastAPI', 'PostgreSQL', 'NumPy', 'SciPy', 'SQLite', 'AWS'],
  },
  {
    label: 'Frontend',
    items: ['React', 'Next.js', 'Tailwind CSS'],
  },
];

/** Availability is the one field that changes; it lives beside the rest. */
export const STATUS = 'Available for hire';

/** Current role. Point `href` at /work/<slug> once the HamSCI write-up lands. */
export const NOW = {
  role: 'Post-baccalaureate Research Assistant',
  org: 'HamSCI',
  href: 'https://hamsci.org',
};

/** The facts row in the /about header. */
export const CREDENTIALS = [
  'BS Computer Science & Mathematical Sciences',
  'University of Scranton',
  'Pennsylvania, USA',
];

/** One constant — hero, contact section, and footer all point at the same inbox. */
export const EMAIL = 'sergeykuzmin495@gmail.com';

/** Kept for the About page, where the maths background is the point. */
export const MATH_TOPICS = [
  'Numerical Analysis',
  'Linear Algebra',
  'Probability Theory',
  'Statistics',
  'Cryptography',
  'Coding Theory',
  'Calculus',
];

export const FOCUS_AREAS = [
  'Quantum Computing',
  'Quantitative Development',
  'Quantitative Research',
  'Artificial Intelligence',
  'Systems Engineering',
  'Computer Architecture',
  'Networking and Data Communication',
];

/**
 * Coverage of one story — arriving from Ukraine to study at Scranton, Aug 2022.
 * The Citizen's Voice and Times-Tribune run the same syndicated piece.
 */
export const PRESS = [
  {
    // Syndicated; the Citizen's Voice copy: https://www.citizensvoice.com/2022/08/24/from-fear-to-future-student-from-ukraine-enrolls-in-university-of-scranton/
    outlets: ['The Times-Tribune', "The Citizen's Voice"],
    headline:
      'From fear to future: Student from Ukraine enrolls in University of Scranton',
    date: '2022-08-24',
    href: 'https://www.thetimes-tribune.com/2022/08/24/from-fear-to-future-student-from-ukraine-enrolls-in-university-of-scranton/',
  },
  {
    outlets: ['FOX56 WOLF'],
    headline: 'University of Scranton Welcomes First-Year Student from Ukraine',
    date: '2022-08-24',
    href: 'https://fox56.com/news/local/university-of-scranton-welcomes-student-from-ukraine',
  },
  {
    outlets: ['WVIA News'],
    headline:
      'Area college student escapes war in Ukraine on path to study in Scranton',
    date: '2022-08-26',
    href: 'https://www.wvia.org/local/2022-08-26/area-college-student-escapes-war-in-ukraine-on-path-to-study-in-scranton',
  },
];
