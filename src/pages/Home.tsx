import { Link } from "react-router-dom";
import { ArrowUpRight, Download, Linkedin, Mail } from "lucide-react";
import portraitClose from "@/assets/portrait-close.jpg";
import Seo from "@/components/site/Seo";
import ExplainerVideo from "@/components/site/ExplainerVideo";
import NewYear from "@/components/season/NewYear";
import SeasonalBackdrop from "@/components/season/SeasonalBackdrop";
import SeasonalNote from "@/components/season/SeasonalNote";
import HomeDecks from "@/components/site/HomeDecks";
import TourPicker from "@/components/site/TourPicker";
import WhatsNew from "@/components/site/WhatsNew";
import { Container } from "@/components/site/Cards";
import { caseStudies } from "@/data/work";
import { projects } from "@/data/projects";
import {
  GITHUB_URL,
  LINKEDIN_URL,
  RESUME_PATH,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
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

/** An introduction, a way in for each kind of visitor, and two stacks to browse. The detail lives on the other pages. */
const Home = () => {
  // Work for an employer. My own projects have their own stack.
  const forEmployers = caseStudies.filter((study) => !projects.some((p) => p.caseStudy === study.slug));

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
            <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
              Every app you use is made by software engineers. I build the tools and shortcuts they work with, so what
              they make reaches you faster and safely. At The Hartford, more than 4,000 engineers use the platform I
              help build (as of November 2026).
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link to="/contact" className="btn-primary">
                <Mail aria-hidden="true" className="h-4 w-4" />
                Get in touch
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
            </div>
          </div>
        </Container>
      </section>

      <WhatsNew />
      <TourPicker />

      <Container>
        <HomeDecks studies={forEmployers} />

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
