import { Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Container } from "./Cards";
import { NEXT_PAGES } from "@/data/nextPages";


const NextPageLink = () => {
  const { pathname } = useLocation();
  const next = NEXT_PAGES[pathname.replace(/\/$/, "") || "/"];
  if (!next) return null;

  return (
    <Container>
      <Link
        to={next.to}
        className="surface-card group mt-20 flex items-center justify-between gap-6 px-6 py-5 hover:border-border-strong"
      >
        <span>
          <span className="eyebrow block">Next: {next.label}</span>
          <span className="mt-1 block font-display text-lg font-semibold group-hover:text-primary-ink">{next.blurb}</span>
        </span>
        <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </Container>
  );
};

export default NextPageLink;
