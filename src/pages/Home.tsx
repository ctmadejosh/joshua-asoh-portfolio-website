import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Copy, Download, Linkedin, Mail } from "lucide-react";
import portraitMain from "@/assets/portrait-linkedin.jpg";
import portraitClose from "@/assets/portrait-close.jpg";
import CountUp from "@/components/site/CountUp";
import Seo from "@/components/site/Seo";
import TerminalCard from "@/components/site/TerminalCard";
import ExplainerVideo from "@/components/site/ExplainerVideo";
import WordingToggle from "@/components/site/WordingToggle";
import NewYear from "@/components/season/NewYear";
import SeasonalBackdrop from "@/components/season/SeasonalBackdrop";
import SeasonalNote from "@/components/season/SeasonalNote";
import HomeDecks from "@/components/site/HomeDecks";
import { StatPicture } from "@/components/tiles/Tile";
import WhatsNew from "@/components/site/WhatsNew";
import { copyEmail } from "@/components/site/CommandPalette";
import { Container } from "@/components/site/Cards";
import type { Cut } from "@/data/explainers";
import { caseStudies } from "@/data/work";
import { projects } from "@/data/projects";
import {
  GITHUB_URL,
  LINKEDIN_URL,
  RESUME_PATH,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  PLATFORM_FIGURES_AS_OF,
  atlasWork,
  platformFigures,
  proofPoints,
} from "@/data/site";
import { trackEvent } from "@/lib/analytics";
import { ogImage } from "@/data/og";
import { explainerJsonLd } from "@/data/explainerFiles";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: `${SITE_URL}/`,
  mainEntity: {
    "@type": "Person",
    name: SITE_NAME,
    alternateName: "Josh Asoh",
    givenName: "Joshua",
    familyName: "Asoh",
    description: SITE_DESCRIPTION,
    url: `${SITE_URL}/`,
    image: `${SITE_URL}${ogImage("home")}`,
    jobTitle: "Platform Engineer",
    worksFor: { "@type": "Organization", name: "The Hartford" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Central Connecticut State University" },
    address: { "@type": "PostalAddress", addressRegion: "CT", addressCountry: "US" },
    knowsAbout: ["Platform engineering", "CI/CD", "Harness", "Developer experience", "AWS", "Terraform", "Retrieval-augmented generation"],
    sameAs: [LINKEDIN_URL, GITHUB_URL],
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: `${SITE_URL}/`,
};

/** The plain-English counterpart of the terminal card: only what the hero and ATLAS section don't already say. */
const ABOUT_PLAIN: { question: string; answer: string }[] = [
  { question: "Where", answer: "The Hartford, an insurance company, in its leadership development program." },
  { question: "Also", answer: "I'm studying for a master's in Computer Information Technology at CCSU." },
  { question: "Based in", answer: "Connecticut" },
];

const Home = () => {
  // Everyone starts with plain English; the switch in the hero changes the wording below it.
  const [wording, setWording] = useState<Cut>("plain");
  const plain = wording === "plain";
  // Work for an employer or school. ATLAS, the first, has its own section; my own projects have their own stack.
  const [, ...rest] = caseStudies.filter((study) => !projects.some((p) => p.caseStudy === study.slug));

  return (
    // `isolate` keeps the seasonal backdrop above the page colour but behind everything else.
    <div className="relative isolate">
      <NewYear />
      <SeasonalBackdrop />
      <Seo description={SITE_DESCRIPTION} ogType="profile" jsonLd={[personJsonLd, websiteJsonLd, ...explainerJsonLd("home")]} />

      {/* Hero: who, then the video, then the detail. On a phone they stack in that order. */}
      <section aria-label="Introduction" className="relative overflow-hidden border-b border-border">
        <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0" />
        <Container className="relative grid gap-x-12 gap-y-6 py-8 md:py-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:grid-rows-[auto_1fr] xl:gap-x-16">
          <div>
            <div className="season-slot">
              <SeasonalNote />
            </div>
            <div className="mb-6 flex items-center gap-4">
              <img
                src={portraitClose}
                alt=""
                width={80}
                height={80}
                className="h-16 w-16 rounded-full border border-border object-cover sm:h-20 sm:w-20"
              />
              {/* The page's h1 is Joshua's name and role, the strongest signal to
                  search engines for a name search; the big tagline below is styled
                  text, not the heading. */}
              <h1 className="font-sans leading-tight">
                <span className="block text-lg font-semibold">{SITE_NAME}</span>
                <span className="text-sm font-normal text-subtle">Platform Engineer · The Hartford</span>
              </h1>
            </div>
            <p className="font-display text-4xl font-bold leading-[1.04] tracking-[-0.03em] [text-wrap:balance] sm:text-6xl lg:text-[3.5rem] xl:text-6xl">
              I build the tools{" "}
              <span className="text-primary-ink underline decoration-signal decoration-[0.09em] underline-offset-[0.14em] [text-decoration-skip-ink:none]">
                software engineers
              </span>{" "}
              rely on.
            </p>
          </div>

          <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
            <h2 className="mb-2 text-xl font-bold tracking-tight sm:text-2xl">What a platform engineer does</h2>
            <ExplainerVideo id="home" />
          </div>

          <div>
            <WordingToggle
              label="Page wording"
              value={wording}
              onChange={(cut) => {
                setWording(cut);
                trackEvent("home_wording", { version: cut });
              }}
            />
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              {plain
                ? "Every app you use is made by software engineers. I build the tools and shortcuts they work with, so what they make reaches you faster and safely. At The Hartford, more than 4,000 engineers use the platform I help build (as of November 2026)."
                : "I'm a platform engineer at The Hartford, building ATLAS, a developer platform used by 4,000+ engineers (as of November 2026): its CLI, desktop agent, VS Code extension, and self-service onboarding. Before that: a GenAI documentation chatbot on AWS Bedrock, digital manufacturing, and lab software."}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/work" className="btn-primary">
                Read the case studies
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <a
                href={RESUME_PATH}
                download
                onClick={() => trackEvent("resume_download", { location: "home_hero" })}
                className="btn-secondary"
              >
                <Download aria-hidden="true" className="h-4 w-4" />
                Resume
              </a>
              <button type="button" onClick={copyEmail} className="btn-secondary px-4" aria-label="Copy email address">
                <Copy aria-hidden="true" className="h-4 w-4" />
                <span className="hidden sm:inline">Copy email</span>
              </button>
            </div>
          </div>
        </Container>
      </section>

      <Container>
        <WhatsNew />

        {/* Proof strip: every figure comes from proofPoints and links to its evidence. */}
        <section aria-label="Results at a glance" className="grid grid-cols-2 border-b border-border lg:grid-cols-4">
          {proofPoints.map((point, i) => (
            <Link
              key={point.label}
              to={`/work/${point.source}`}
              data-tile
              data-reveal
              data-reveal-delay={i * 60}
              className={`group py-6 pr-4 ${i % 2 === 1 ? "pl-4 sm:pl-6" : ""} ${i > 0 ? "lg:border-l lg:pl-6" : ""} ${i % 2 === 1 ? "border-l" : ""} ${i < 2 ? "border-b lg:border-b-0" : ""} border-border`}
            >
              <StatPicture name={point.picture} />
              <p className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                <CountUp value={point.value} />
              </p>
              <p className="mt-1 font-medium">{plain ? point.plain.label : point.label}</p>
              <p className="mt-1 text-sm text-subtle">{plain ? point.plain.context : point.context}</p>
              <p className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary-ink opacity-70 transition-opacity group-hover:opacity-100">
                See the evidence <ArrowRight aria-hidden="true" className="h-3 w-3" />
              </p>
            </Link>
          ))}
        </section>

        {/* The portrait and the facts sit in separate grid cells, so neither can cover the other. */}
        <section
          aria-labelledby="about-heading"
          className={`grid items-center gap-x-5 gap-y-6 pt-14 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-x-12 md:pt-20 ${plain ? "grid-cols-[7.5rem_minmax(0,1fr)]" : ""}`}
        >
          <img
            src={portraitMain}
            alt="Portrait of Joshua Asoh smiling, in a white T-shirt"
            width={640}
            height={800}
            loading="lazy"
            className="aspect-[4/5] w-full max-w-[7.5rem] rounded-2xl md:max-w-none md:rounded-3xl border border-border object-cover shadow-[0_30px_60px_-30px_hsl(var(--foreground)/0.45)]"
          />
          <div className="min-w-0">
            <h2 id="about-heading" className="mb-4 text-2xl font-bold tracking-tight sm:text-4xl">
              A little about me
            </h2>
            {plain ? (
              <dl className="divide-y divide-border border-y border-border">
                {ABOUT_PLAIN.map(({ question, answer }) => (
                  <div key={question} className="grid py-2 sm:py-3 sm:grid-cols-[8rem_1fr] sm:gap-4">
                    <dt className="text-subtle">{question}</dt>
                    <dd className="leading-snug sm:text-lg">{answer}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <TerminalCard />
            )}
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-medium text-primary-ink">
              <Link to="/about" className="group inline-flex items-center gap-1.5">
                More about me
                <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link to="/experience" className="group inline-flex items-center gap-1.5">
                Where I've worked
                <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Current role: ATLAS. Team figures are labelled as such; "My part" is Joshua's own work. The case study has the detail. */}
        <section aria-labelledby="atlas-heading" className="pt-14 md:pt-20">
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14">
            <div data-reveal>
              <p className="eyebrow mb-3">Current role · The Hartford</p>
              <h2 id="atlas-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
                {plain ? "ATLAS: one place for 4,000+ engineers to work" : "Building ATLAS, the developer platform for 4,000+ engineers"}
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                {plain
                  ? "ATLAS brings setup, company rules, and everyday tools together, so engineers don't have to hunt for them. I'm one of the engineers building it, and I help deliver the"
                  : "ATLAS puts onboarding, builds, policy, telemetry, and AI tooling in one place: a CLI, a desktop agent, and IDE extensions. I'm one of the engineers on the platform team building it, and I help deliver the"}{" "}
                <span className="font-medium text-foreground">CEO-sponsored push</span> {plain ? "to let new engineers set themselves up." : "to make new-engineer onboarding self-service."}
              </p>
              <h3 className="mb-2.5 mt-6 font-sans text-sm font-semibold text-primary-ink">My part</h3>
              <ul className="flex flex-wrap gap-2">
                {atlasWork.map((item) => (
                  <li key={item.title}>
                    <Link
                      to={item.to}
                      className="inline-flex rounded-full border border-border-strong bg-card px-3.5 py-1.5 text-sm font-medium transition-colors hover:border-primary hover:text-primary-ink"
                    >
                      {plain ? item.plain : item.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link to="/work/atlas-developer-platform" className="btn-primary mt-6">
                The ATLAS case study
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
            <figure data-reveal data-reveal-delay={100} className="rounded-xl border border-dashed border-border-strong p-5 sm:p-6">
              <figcaption className="eyebrow mb-4">The platform · team figures, {PLATFORM_FIGURES_AS_OF}</figcaption>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-5">
                  {platformFigures.map((figure) => (
                  <li key={figure.label}>
                    <span className="block font-display text-2xl font-bold tracking-tight sm:text-3xl">
                      <CountUp value={figure.value} />
                    </span>
                    <span className="mt-0.5 block text-sm text-subtle">{plain && "plain" in figure ? figure.plain : figure.label}</span>
                  </li>
                  ))}
              </ul>
            </figure>
          </div>
        </section>

        <HomeDecks studies={rest} />

        {/* Contact */}
        <section
          className="mt-14 overflow-hidden rounded-2xl bg-foreground px-6 py-8 text-background sm:px-10 sm:py-10 md:mt-20"
          data-reveal
        >
          <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Have a platform problem worth solving?</h2>
              <p className="mt-3 max-w-xl leading-relaxed opacity-80">
                I'm open to new opportunities and glad to talk shop about CI/CD, developer experience,
                and internal tooling. I usually reply within a business day.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link
                to="/contact"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-background px-6 font-semibold text-foreground transition-opacity hover:opacity-90"
              >
                <Mail aria-hidden="true" className="h-4 w-4" />
                Send me a message
              </Link>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-background/30 px-6 font-semibold transition-colors hover:border-background"
              >
                <Linkedin aria-hidden="true" className="h-4 w-4" />
                Connect on LinkedIn
                <span className="sr-only"> (opens in a new tab)</span>
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>
      </Container>
    </div>
  );
};

export default Home;
