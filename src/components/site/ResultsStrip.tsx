import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import CountUp from "@/components/site/CountUp";
import { StatPicture } from "@/components/tiles/Tile";
import { proofPoints } from "@/data/site";

/** My headline results, above the case studies that explain them. Every figure comes from proofPoints. */
const ResultsStrip = () => (
  <section aria-label="Results at a glance" className="mb-12 grid grid-cols-2 border-y border-border lg:grid-cols-4">
    {proofPoints.map((point, i) => (
      <Link
        key={point.label}
        to={`/work/${point.source}`}
        data-tile
        data-reveal
        data-reveal-delay={i * 60}
        className={`group py-6 pr-4 ${i % 2 === 1 ? "border-l pl-4 sm:pl-6" : ""} ${i > 0 ? "lg:border-l lg:pl-6" : ""} ${i < 2 ? "border-b lg:border-b-0" : ""} border-border`}
      >
        <StatPicture name={point.picture} />
        <p className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          <CountUp value={point.value} />
        </p>
        <p className="mt-1 font-medium">{point.label}</p>
        <p className="mt-1 text-sm text-subtle">{point.context}</p>
        <p className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary-ink">
          See how <ArrowRight aria-hidden="true" className="h-3 w-3" />
        </p>
      </Link>
    ))}
  </section>
);

export default ResultsStrip;
