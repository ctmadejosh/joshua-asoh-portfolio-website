import { ArrowUpRight, Check, X } from "lucide-react";
import Seo from "@/components/site/Seo";
import QuoteForm from "@/components/QuoteForm";
import { Container, PageIntro, SectionHeading } from "@/components/site/Cards";
import { SITE_NAME, SITE_URL } from "@/data/site";
import { addOns, metroAfter, metroBefore, monthlyCovers, packages, steps, terms, vnsHighlights } from "@/data/webDesign";

const offerSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  serviceType: "Website design and development",
  provider: { "@type": "Person", name: SITE_NAME, url: SITE_URL },
  areaServed: "Connecticut",
  offers: packages.map((p) => ({
    "@type": "Offer",
    name: `${p.name} website`,
    description: p.bestFor,
    priceSpecification: [
      { "@type": "UnitPriceSpecification", name: "Setup fee", price: p.price.replace(/[^0-9]/g, ""), priceCurrency: "USD" },
      {
        "@type": "UnitPriceSpecification",
        name: "Monthly fee, 12-month minimum",
        price: p.monthly.replace(/[^0-9]/g, ""),
        priceCurrency: "USD",
        unitCode: "MON",
      },
    ],
  })),
};

const WebDesignPage = () => (
  <Container>
    <Seo
      title="Websites for small businesses"
      description="Website plans from Joshua Asoh for small businesses in Connecticut: fast, accessible sites on Cloudflare for a small setup fee, then a monthly fee that covers hosting, edits and upkeep."
      breadcrumbs={[["Web design", "/web-design"]]}
      jsonLd={[offerSchema]}
    />
    <PageIntro eyebrow="Web design" title="Websites for small businesses.">
      I build fast, accessible websites for local businesses, and I can run the parts behind them too: forms,
      company email, staff sign-in and paperwork. Every plan is a small setup fee, then a monthly fee that covers
      hosting, edits and upkeep, with a 12-month minimum. You get a written quote before any work begins.
    </PageIntro>
    <a href="#quote" className="btn-primary mb-16">
      Get a free quote
    </a>

    <section aria-labelledby="packages" className="pb-20">
      <h2 id="packages" className="sr-only">
        Packages
      </h2>
      <div className="grid gap-4 lg:grid-cols-3">
        {packages.map((p, i) => (
          <article
            key={p.name}
            data-reveal
            data-reveal-delay={i * 70}
            className={`surface-card flex h-full flex-col px-6 py-7 ${p.featured ? "border-primary ring-1 ring-primary/40" : ""}`}
          >
            <p className="eyebrow mb-3">{p.featured ? `${p.name} · Most popular` : p.name}</p>
            <p className="text-4xl font-bold tracking-tight">
              {p.price}
              <span className="text-base font-medium text-muted-foreground"> setup</span>
            </p>
            <p className="mt-1 font-medium">then {p.monthly} a month</p>
            {p.timeline && <p className="mt-1 text-sm text-subtle">Usually {p.timeline}</p>}
            <p className="mt-4 text-muted-foreground">{p.bestFor}</p>
            <ul className="mt-5 space-y-2.5">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary-ink" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>

    <section aria-labelledby="case" className="pb-20">
      <SectionHeading title="Recent work: VNS Caregivers" description="A home care agency in Woodbridge, CT, and my family's business." />
      <div className="surface-card grid gap-8 px-6 py-7 md:grid-cols-[1.2fr_1fr] md:px-8" data-reveal>
        <div>
          <h3 id="case" className="text-xl font-semibold tracking-tight">
            From an old Weebly site to a site that runs the office
          </h3>
          <p className="mt-3 text-muted-foreground">
            The agency's readers are mostly families of older adults, so the redesign puts clarity first. Behind it, the
            office now hires, onboards and signs paperwork online. It's a custom build with staff and admin portals,
            running on Cloudflare.
          </p>
          <a
            href="https://vnscaregivers.com"
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-5 inline-flex items-center gap-1 font-medium text-primary-ink"
          >
            Visit vnscaregivers.com
            <span className="sr-only"> (opens in a new tab)</span>
            <ArrowUpRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>
        <ul className="space-y-2.5">
          {vnsHighlights.map((h) => (
            <li key={h} className="flex gap-2.5">
              <Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary-ink" />
              <span>{h}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>

    <section aria-labelledby="metro" className="pb-20">
      <SectionHeading
        title="Before and after: Metro Testing Service"
        description="A proctored exam test center in Woodbridge, CT, also run by my family. The new site launches on metrotestingct.com soon."
      />
      <div className="grid gap-6 md:grid-cols-2" data-reveal>
        {(
          [
            ["Before", "The old Weebly home page", "/work/metro-testing-before.jpg", "The old Metro Testing Service home page: a collage of stock photos in the header and a stock photo of a living room", metroBefore],
            ["After", "The new home page", "/work/metro-testing-after.jpg", "The new Metro Testing Service home page: a clear headline, call and What to Expect buttons, and a photo of the real testing room", metroAfter],
          ] as const
        ).map(([label, caption, src, alt, points]) => (
          <figure key={label} className="surface-card overflow-hidden">
            <img
              src={src}
              alt={alt}
              width={1280}
              height={800}
              loading="lazy"
              decoding="async"
              className="aspect-[16/10] w-full border-b border-border object-cover object-top"
            />
            <figcaption className="px-6 py-5">
              <h3 id={label === "Before" ? "metro" : undefined} className="text-xl font-semibold tracking-tight">
                {label}
                <span className="ml-2 text-base font-normal text-muted-foreground">{caption}</span>
              </h3>
              <ul className="mt-4 space-y-2.5">
                {points.map((point) => (
                  <li key={point} className="flex gap-2.5">
                    {label === "Before" ? (
                      <X aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
                    ) : (
                      <Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary-ink" />
                    )}
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>

    <section className="grid gap-12 pb-20 lg:grid-cols-2">
      <div>
        <SectionHeading title="Add-ons" description="Add any of these to a package." />
        <ul className="divide-y divide-border border-y border-border">
          {addOns.map((a) => (
            <li key={a.name} className="flex items-baseline justify-between gap-4 py-3">
              <span className="font-medium">{a.name}</span>
              <span className="shrink-0 text-muted-foreground">{a.price}</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <SectionHeading title="What the monthly fee covers" description="Included in every plan." />
        <div className="surface-card px-5 py-4">
          <p className="text-muted-foreground">{monthlyCovers}</p>
        </div>
        <ul className="mt-5 space-y-2.5">
          {terms.map((t) => (
            <li key={t} className="flex gap-2.5">
              <Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary-ink" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm text-muted-foreground">
          You pay a few things directly, in your name: your domain (about $15–25 a year) and, if you want real mailboxes,
          an email service such as Google Workspace.
        </p>
      </div>
    </section>

    <section aria-labelledby="how" className="pb-20">
      <SectionHeading title="How it works" />
      <ol className="grid gap-4 md:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.title} className="surface-card px-5 py-5" data-reveal data-reveal-delay={i * 70}>
            <p className="eyebrow mb-2">Step {i + 1}</p>
            <p className="text-lg font-semibold">{s.title}</p>
            <p className="mt-1 text-muted-foreground">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>

    <section id="quote" aria-labelledby="quote-title" className="grid scroll-mt-24 gap-10 pb-24 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
      <div>
        <h2 id="quote-title" className="text-3xl font-bold tracking-tight sm:text-4xl">
          Get a free quote
        </h2>
        <p className="mt-3 text-lg text-muted-foreground">
          Tell me a little about your business. I'll reply within a business day to set up a short call, then send a
          written quote.
        </p>
      </div>
      <div className="surface-card self-start p-6 sm:p-8">
        <QuoteForm />
      </div>
    </section>
  </Container>
);

export default WebDesignPage;
