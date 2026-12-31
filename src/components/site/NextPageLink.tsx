import { Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Container } from "./Cards";
import { NEXT_PAGES } from "@/data/nextPages";
import { useTourStop } from "@/lib/tour";

/** The link at the end of a page: the next stop on the visitor's route, or else the page that follows this one. */
const NextPageLink = () => {
  const { pathname } = useLocation();
  const stop = useTourStop();
  const page = NEXT_PAGES[pathname.replace(/\/$/, "") || "/"];
  const next = stop?.next
    ? { to: stop.next.to, eyebrow: `Next stop, ${stop.index + 2} of ${stop.tour.stops.length}`, text: `${stop.next.title}. ${stop.next.why}` }
    : page && { to: page.to, eyebrow: `Next: ${page.label}`, text: page.blurb };
  if (!next) return null;

  return (
    <Container>
      <Link
        to={next.to}
        className="surface-card group mt-20 flex items-center justify-between gap-6 px-6 py-5 hover:border-border-strong"
      >
        <span>
          <span className="eyebrow block">{next.eyebrow}</span>
          <span className="mt-1 block font-display text-lg font-semibold group-hover:text-primary-ink">{next.text}</span>
        </span>
        <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </Container>
  );
};

export default NextPageLink;
