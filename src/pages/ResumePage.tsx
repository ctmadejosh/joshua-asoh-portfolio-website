import { Link } from "react-router-dom";
import { Download, Github, Globe, Linkedin, Mail, MapPin } from "lucide-react";
import Seo from "@/components/site/Seo";
import { Container } from "@/components/site/Cards";
import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_PATH, SITE_NAME, SITE_ROLE, certifications } from "@/data/site";
import {
  resumeEducation,
  resumeExperience,
  resumeLeadership,
  resumeLocation,
  resumeProjects,
  resumeSkills,
  type ResumeEntry,
} from "@/data/resume";
import { trackEvent } from "@/lib/analytics";

const Section = ({ id, title, children }: { id: string; title: string; children: React.ReactNode }) => (
  <section aria-labelledby={id} className="border-t border-border pt-8">
    <h2 id={id} className="eyebrow mb-6 text-primary-ink">
      {title}
    </h2>
    {children}
  </section>
);

/** One role, degree or project. Dates sit under the title on phones and to the right on wider screens. */
const Entry = ({ entry }: { entry: ResumeEntry }) => (
  <li className="break-inside-avoid">
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <h3 className="font-sans text-lg font-semibold leading-snug">{entry.title}</h3>
      {entry.dates && <p className="shrink-0 text-sm text-subtle">{entry.dates}</p>}
    </div>
    <p className="mt-0.5 text-muted-foreground">
      {entry.org}
      {entry.place && <span className="text-subtle"> · {entry.place}</span>}
      {entry.stack && <span className="text-subtle"> · {entry.stack}</span>}
    </p>
    <ul className="mt-3 space-y-2">
      {entry.bullets.map((bullet) => (
        <li
          key={bullet}
          className="relative pl-5 leading-relaxed text-muted-foreground before:absolute before:left-0 before:top-[0.7em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-border-strong"
        >
          {bullet}
        </li>
      ))}
    </ul>
  </li>
);

const EntryList = ({ entries }: { entries: ResumeEntry[] }) => (
  <ul className="space-y-8">
    {entries.map((entry) => (
      <Entry key={`${entry.title}-${entry.org}`} entry={entry} />
    ))}
  </ul>
);

const contactLink = "inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground";

/**
 * The resume as a web page: readable on a phone without pinching a PDF, and
 * prints cleanly. The PDF stays the download for applications.
 */
const ResumePage = () => (
  <Container>
    <Seo
      title="Resume"
      description={`${SITE_NAME}'s resume: platform and DevOps engineering at The Hartford, cloud and AWS, education at CCSU, projects, and leadership. Also available as a PDF.`}
      ogType="profile"
      breadcrumbs={[["Resume", "/resume"]]}
    />
    <div className="mx-auto max-w-3xl">
      <header className="pb-10 pt-16 md:pt-24">
        <p className="eyebrow mb-4">Resume</p>
        <h1 className="text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">{SITE_NAME}</h1>
        <p className="mt-3 text-xl text-muted-foreground">{SITE_ROLE}</p>
        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <li className="inline-flex items-center gap-1.5 text-muted-foreground">
            <MapPin aria-hidden="true" className="h-4 w-4" />
            {resumeLocation}
          </li>
          <li>
            <a href={`mailto:${EMAIL}`} className={contactLink}>
              <Mail aria-hidden="true" className="h-4 w-4" />
              {EMAIL}
            </a>
          </li>
          <li>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={contactLink}>
              <Linkedin aria-hidden="true" className="h-4 w-4" />
              LinkedIn<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={contactLink}>
              <Github aria-hidden="true" className="h-4 w-4" />
              GitHub<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <Link to="/" className={contactLink}>
              <Globe aria-hidden="true" className="h-4 w-4" />
              juasoh.com
            </Link>
          </li>
        </ul>
        <div className="mt-8 flex flex-wrap gap-3 print:hidden">
          <a
            href={RESUME_PATH}
            target="_blank"
            rel="noopener"
            onClick={() => trackEvent("resume_download", { location: "resume_page" })}
            className="btn-primary"
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            Download PDF
          </a>
          <Link to="/contact" className="btn-secondary">
            Get in touch
          </Link>
        </div>
      </header>

      <div className="space-y-12">
        <Section id="resume-experience" title="Experience">
          <EntryList entries={resumeExperience} />
        </Section>

        <Section id="resume-education" title="Education">
          <EntryList entries={resumeEducation} />
        </Section>

        <Section id="resume-skills" title="Skills">
          <dl className="space-y-4">
            {resumeSkills.map((group) => (
              <div key={group.name} className="grid gap-1 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6">
                <dt className="font-semibold">{group.name}</dt>
                <dd className="leading-relaxed text-muted-foreground">{group.items}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="resume-certifications" title="Certifications">
          <ul className="space-y-3">
            {certifications.map((cert) => (
              <li key={cert.name} className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                <span className="font-semibold">{cert.name}</span>
                <span className="shrink-0 text-sm text-subtle">{cert.date}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="resume-projects" title="Projects">
          <EntryList entries={resumeProjects} />
          <p className="mt-6 text-muted-foreground print:hidden">
            More on the{" "}
            <Link to="/projects" className="text-link">
              Projects
            </Link>{" "}
            page.
          </p>
        </Section>

        <Section id="resume-leadership" title="Leadership, mentoring and community">
          <EntryList entries={resumeLeadership} />
        </Section>
      </div>
    </div>
  </Container>
);

export default ResumePage;
