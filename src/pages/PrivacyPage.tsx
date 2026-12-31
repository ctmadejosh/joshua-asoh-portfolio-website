import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/site/Seo";
import { Container, PageIntro } from "@/components/site/Cards";
import { EMAIL } from "@/data/site";
import { setCookieChoice, useCookieChoice } from "@/lib/cookieChoice";

/**
 * What juasoh.com collects and why, in plain English. Every line here
 * describes something the code does, so change this page (and UPDATED) in the
 * same pull request as the code:
 *   - analytics: src/lib/analytics.ts, and turning it off: src/lib/cookieChoice.ts
 *   - messages, and how long they're kept: services/contact/handler.py
 *   - public visitor totals: publish_stats() in services/contact/sites.py
 *   - server logs: log_retention_days in infra/contact/variables.tf
 *   - browser storage: src/lib/theme.ts, src/lib/attribution.ts, SeasonalNote.tsx
 */
const UPDATED = "December 31, 2026";

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="border-t border-border py-8">
    <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
    <div className="mt-3 space-y-3 text-muted-foreground">{children}</div>
  </section>
);

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-link">
    {children}
    <span className="sr-only"> (opens in a new tab)</span>
  </a>
);

/** The same switch as the first-visit notice, so the answer can be changed later. */
const CookieSwitch = () => {
  const off = useCookieChoice() !== "on";
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <p role="status">
        Analytics cookies are <strong className="text-foreground">{off ? "off" : "on"}</strong> in this browser.
      </p>
      <button
        type="button"
        onClick={() => setCookieChoice(off ? "on" : "off")}
        className="btn-secondary h-11 px-4"
      >
        {off ? "Turn them on" : "Turn them off"}
      </button>
    </div>
  );
};

const PrivacyPage = () => (
  <Container>
    <Seo
      title="Privacy"
      description="What juasoh.com collects when you visit or send a message, why, how long it's kept, and how to have it deleted."
      breadcrumbs={[["Privacy", "/privacy"]]}
    />
    <PageIntro eyebrow="Privacy" title="What this site collects">
      I count visits if you let me, and I keep the messages people send me. I don't sell your information or show ads.
    </PageIntro>

    <div className="max-w-3xl">
      <Section title="When you visit">
        <p>
          If you allow it, I use Google Analytics to see which pages people read, roughly where they are, what kind of device they use, and
          which site sent them. It sets cookies, whose names start with <code>_ga</code>, so it can tell a new visitor
          from a returning one.
        </p>
        <p>
          Google explains{" "}
          <Out href="https://policies.google.com/technologies/partner-sites">how it uses this data</Out>. Until you say yes, this
          site doesn't load Google Analytics. If you turn the cookies off later, it stops and deletes the ones it set.
          Everything works without them.
        </p>
        <p>
          Some pages show how many people visited in the last 28 days. That's one total per site from Google Analytics,
          with nothing about any one person, and it's hidden when fewer than 10 people visited.
        </p>
        <CookieSwitch />
      </Section>

      <Section title="When you send a message">
        <p>
          The contact and quote forms save what you type: your name, email address, subject and message, plus your
          business details if you ask for a quote. They also save the time, which site you came from, your IP address and
          your browser type, which help me spot spam and abuse. To stop floods of messages, a scrambled version of your IP
          address is counted and kept for up to a few days.
        </p>
        <p>
          I use it to reply to you. A copy is also emailed to me. The contents of your message are never sent to Google
          Analytics.
        </p>
      </Section>

      <Section title="How long I keep it">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong className="text-foreground">Messages</strong> are deleted from the site's database automatically
            after 12 months, and from its backups about five weeks later. Messages sent before January 2027 stay until I
            delete them.
          </li>
          <li>
            <strong className="text-foreground">The emailed copy</strong> stays in my inbox until I delete it.
          </li>
          <li>
            <strong className="text-foreground">Server logs</strong> for the forms and the status page, which include IP
            addresses, are deleted after 30 days.
          </li>
        </ul>
      </Section>

      <Section title="What's saved in your browser">
        <p>
          Your light or dark theme, your answer about cookies, whether you closed a seasonal note, and the site that sent you here. The last one is
          cleared when you close the tab.
        </p>
      </Section>

      <Section title="Who else handles it">
        <p>
          Cloudflare delivers the site, Amazon Web Services stores and emails the messages, and Google runs the analytics
          and my email. They see your IP address when your browser connects to them. The{" "}
          <Link to="/status" className="text-link">
            status page
          </Link>{" "}
          also loads its list of recent updates from GitHub.
        </p>
      </Section>

      <Section title="See it or delete it">
        <p>
          Email me at{" "}
          <a href={`mailto:${EMAIL}?subject=Privacy`} className="text-link">
            {EMAIL}
          </a>{" "}
          and I'll send you what I have from you, or delete it.
        </p>
        <p>This page covers juasoh.com. My other projects may work differently.</p>
        <p className="text-sm text-subtle">Last updated {UPDATED}.</p>
      </Section>
    </div>
  </Container>
);

export default PrivacyPage;
