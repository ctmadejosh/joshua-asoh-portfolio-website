import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { tours } from "@/data/tours";
import { startTour } from "@/lib/tour";
import { trackEvent } from "@/lib/analytics";

/** "What brings you here?": pick one, and get a short route through the site. */
const TourPicker = () => {
  const [id, setId] = useState(tours[0].id);
  const tour = tours.find((t) => t.id === id)!;

  return (
    <section aria-labelledby="tour-heading" className="border-b border-border bg-card/60 py-10 md:py-14">
      <div className="mx-auto max-w-site px-6 md:px-10 2xl:px-12">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <h2 id="tour-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            What brings you here?
          </h2>
          <div role="group" aria-labelledby="tour-heading" className="flex flex-wrap gap-2">
            {tours.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={t.id === id}
                onClick={() => {
                  setId(t.id);
                  trackEvent("tour_pick", { tour: t.id });
                }}
                className={`min-h-11 rounded-full border-2 px-4 font-medium transition-colors ${
                  t.id === id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border-strong hover:border-primary hover:text-primary-ink"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <p aria-live="polite" className="mt-4 text-lg text-muted-foreground">
          {tour.intro}
        </p>

        {/* A numbered route: down the page on a phone, across it on a wide screen. */}
        <ol key={tour.id} className="mt-7 grid motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300 lg:grid-cols-4">
          {tour.stops.map((stop, i) => (
            <li key={stop.to} className="relative">
              {i < tour.stops.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-[1.1875rem] top-10 w-0.5 bg-border-strong lg:bottom-auto lg:left-10 lg:right-0 lg:top-[1.1875rem] lg:h-0.5 lg:w-auto"
                />
              )}
              <Link
                to={stop.to}
                onClick={() => {
                  startTour(tour);
                  trackEvent("tour_start", { tour: tour.id, stop: i + 1 });
                }}
                className="group flex gap-4 pb-6 lg:block lg:pb-0 lg:pr-8"
              >
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-background font-display font-bold text-primary-ink transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  {i + 1}
                </span>
                <span className="block pt-1.5 lg:pt-4">
                  <span className="block font-display text-lg font-semibold leading-snug transition-colors group-hover:text-primary-ink">
                    {stop.title}
                    <ArrowRight aria-hidden="true" className="ml-1.5 inline h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                  <span className="mt-1 block leading-snug text-muted-foreground">{stop.why}</span>
                  {stop.minutes && <span className="mt-1.5 block text-sm text-subtle">{stop.minutes} min read</span>}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default TourPicker;
