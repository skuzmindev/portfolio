import Image from 'next/image';
import { badgeVariants } from '@/components/ui/badge';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { NowFact } from '@/components/ui/NowFact';
import { PageHeader } from '@/components/ui/PageHeader';
import { CREDENTIALS, FOCUS_AREAS, MATH_TOPICS } from '@/lib/profile';

export function About() {
  return (
    <div className="pb-8">
      <PageHeader
        title="About"
        lead="I grew up in Ukraine, started programming at 13, and now write backend and systems software. The short version is that maths came first and the code followed."
        facts={[...CREDENTIALS, <NowFact key="now" />]}
      />

      <Band
        label="Origin"
        image="/images/about-origin.webp"
        alt="Serhii Kuzmin on the University of Scranton campus"
      >
        <p>
          Since early childhood I’ve been interested in technology, taking
          computers apart to understand how they work. That turned into coding
          at 13, and from there into what I do today.
        </p>
        <p>
          Mathematics has been the interest that has empowered me to pursue my
          passions. I started to compete in olympiads and present my work at
          conferences from age 7. Fast forward to today, I graduated from the
          University of Scranton with a degree in Computer Science and
          Mathematical Sciences — the ultimate combination I’d been building
          toward the whole time.
        </p>
      </Band>

      {/* The pull-quote is this band's right column — it is what keeps the
          alternation running where there is no photograph. */}
      <Band
        label="Engineering"
        flip
        aside={
          <figure className="border-l-2 border-primary pl-5">
            <blockquote className="text-muted-foreground">
              Surface Evolver is the clearest example of my passion for
              modernizing legacy software. I took a powerful but inaccessible
              decades-old C engine and turned it into a desktop app with a
              simple, elegant UI: every bundled model loads and meshes, and the
              worker shrank from 58 MB to 345 KB.
            </blockquote>
          </figure>
        }
      >
        <p>
          Most of what I know I taught myself, then sharpened in college. I have
          worked on a variety of projects, from desktop applications to backend
          services to mobile apps to highly abstract quantum computing
          simulations. However, my primary focus is on backend development and
          low-latency systems programming. I have experience with a variety of
          programming languages, including C, C++, Python, TypeScript, and Java.
          I have also worked with different kinds of databases, such as
          PostgreSQL and SQLite. Additionally, I have exposure to a set of
          popular backend web frameworks, such as FastAPI. Despite the heavy
          backend and low level focus, I always make sure that the UI/UX is at
          the forefront of my work. That is why I build the frontend myself, in
          React and Next.js. Finally, I have deployed multiple projects on cloud
          platforms like AWS.
        </p>
      </Band>

      <Band label="Mathematics" aside={<TagList items={MATH_TOPICS} />}>
        <p>
          I’m well versed in applied mathematics — numerical analysis,
          information theory, and applied probability and statistics in
          particular. Throughout my studies I chased understanding of the
          concepts themselves rather than the mechanics, which is the skill that
          is directly applicable to engineering when tackling challenges.
        </p>
      </Band>

      <Band
        label="Research and interests"
        image="/images/about-research.webp"
        alt="Presenting research at a conference"
        flip
      >
        <p>
          In the summer of 2025 I decided I wanted to find out what doing
          research actually is. Back at college I found a quantum computing
          project that piqued my interest, and about eight months later I
          presented my first results at a conference.
        </p>
        <p>
          Quantum computing is just the starting point. My curiosity is wider
          than that — I’m drawn to where computer science and applied
          mathematics meet and have direct applications.
        </p>
        <TagList items={FOCUS_AREAS} />
      </Band>

      <Band
        label="Outside work"
        image="/images/about-travel.webp"
        alt="Hiking the dunes in Death Valley"
      >
        <p>
          I spend my time outdoors, travelling, and cooking. I’ve led outdoor
          retreats and organised trips for groups — Death Valley in California,
          and World’s End State Park in Pennsylvania, the latter of which I ran
          myself.
        </p>
        <p>
          I started travelling at 18 and have since spent time in the United
          States, Germany, Spain, France, Sweden, the Netherlands, and Austria.
        </p>
      </Band>

      <Band
        label="What drives it"
        image="/images/about-why.webp"
        alt="With my parents at a Christmas market in Hamburg"
        flip
      >
        <p>
          I’m driven by curiosity about how things work and by wanting to push
          on what’s possible. Every problem is a puzzle; every limitation is
          somewhere to look harder.
        </p>
        <p>
          My family is the foundation under all of it. Their support is why I
          hold myself to rigor, and why I believe the tools and systems I build
          and the research I chase are worth doing well.
        </p>
      </Band>

      <p className="mt-14 border-t border-border pt-6 text-muted-foreground">
        Anything not covered here — just ask.
      </p>
    </div>
  );
}

/**
 * One section: label on a rule, prose in a readable measure, and a right column
 * that alternates sides so the page reads as a spread, not a document. Every
 * band carries one — a photograph, a tag list, or a pull-quote — because a band
 * without it collapses full-width and breaks the alternation for the rest of
 * the page.
 */
function Band({
  label,
  image,
  alt,
  aside,
  flip = false,
  children,
}: {
  label: string;
  image?: string;
  alt?: string;
  aside?: React.ReactNode;
  flip?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="pt-16">
      <SectionLabel>{label}</SectionLabel>

      <div
        className={`grid gap-8 md:grid-cols-2 md:gap-12 ${
          // A photo balances centred; a quote or list should hang from the
          // first line of the prose it sits beside.
          image ? 'items-center' : 'items-start'
        }`}
      >
        <div
          className={`space-y-4 text-base leading-relaxed ${
            flip ? 'md:order-2' : ''
          }`}
        >
          {children}
        </div>

        {image && (
          <Image
            src={image}
            alt={alt ?? ''}
            width={640}
            height={640}
            sizes="(max-width: 768px) 100vw, 28rem"
            className={`aspect-[4/3] w-full rounded-lg object-cover ${
              flip ? 'md:order-1' : ''
            }`}
          />
        )}

        {!image && aside && (
          <div className={flip ? 'md:order-1' : ''}>{aside}</div>
        )}
      </div>
    </section>
  );
}

function TagList({ items }: { items: string[] }) {
  return (
    // Pills, not bullets: a round bullet is indistinguishable from the sheet's dots.
    <ul className="flex flex-wrap gap-1.5">
      {items.map(item => (
        <li key={item} className={badgeVariants({ variant: 'soft' })}>
          {item}
        </li>
      ))}
    </ul>
  );
}
