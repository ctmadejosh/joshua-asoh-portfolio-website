import { useId, useState } from "react";
import WordingToggle from "@/components/site/WordingToggle";
import type { Architecture, Journey, Layout } from "@/data/architecture";
import type { Cut } from "@/data/explainers";
import { trackEvent } from "@/lib/analytics";

/** One drawing of the system. Unrelated parts fade while a journey is picked. */
const Drawing = ({
  diagram,
  layout,
  view,
  journey,
  className,
}: {
  diagram: Architecture;
  layout: Layout;
  view: Cut;
  journey?: Journey;
  className: string;
}) => {
  const markerId = useId();
  const { width, height, nodeWidth, nodeHeight } = diagram.size[layout];
  // Lit arrows are drawn last, so a faded one never crosses over them.
  const lit = (id: string) => !!journey?.edges.includes(id);
  const edges = [...diagram.edges].sort((a, b) => Number(lit(a.id)) - Number(lit(b.id)));

  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={diagram.alt} className={`h-auto w-full font-sans ${className}`}>
      <defs>
        {(["idle", "lit"] as const).map((state) => (
          <marker key={state} id={`${markerId}-${state}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
            <path d="M0 0.5 7.5 4 0 7.5Z" className={state === "lit" ? "fill-primary" : "fill-subtle"} />
          </marker>
        ))}
      </defs>

      {diagram.zones.map((zone) => {
        const [x, y, w, h] = zone.box[layout];
        return (
          <g key={zone.id}>
            <rect x={x} y={y} width={w} height={h} rx={14} className="fill-secondary/60 stroke-border-strong" strokeDasharray="4 4" />
            <text x={zone.labelX[layout]} y={y + 21} className="fill-muted-foreground text-[12px] font-semibold">
              {zone[view]}
            </text>
          </g>
        );
      })}

      {edges.map((edge) => (
        <path
          key={edge.id}
          d={edge.path[layout]}
          fill="none"
          strokeLinejoin="round"
          strokeWidth={lit(edge.id) ? 2.5 : 1.5}
          markerEnd={`url(#${markerId}-${lit(edge.id) ? "lit" : "idle"})`}
          className={`transition-opacity ${lit(edge.id) ? "stroke-primary" : "stroke-subtle"} ${journey && !lit(edge.id) ? "opacity-25" : ""}`}
        />
      ))}

      {diagram.nodes.map((node) => {
        const [x, y] = node.at[layout];
        const step = journey ? journey.nodes.indexOf(node.id) + 1 : 0;
        return (
          <g key={node.id} data-node={node.id} data-active={step > 0 || undefined} className={`transition-opacity ${journey && !step ? "opacity-30" : ""}`}>
            <rect
              x={x}
              y={y}
              width={nodeWidth}
              height={nodeHeight}
              rx={10}
              strokeWidth={step ? 2 : 1}
              className={step ? "fill-primary-surface stroke-primary" : "fill-card stroke-border-strong"}
            />
            <text x={x + 11} y={y + 27} className={`text-[14.5px] font-semibold ${step ? "fill-primary-ink" : "fill-foreground"}`}>
              {node[view].label}
            </text>
            <text x={x + 11} y={y + 46} className="fill-muted-foreground text-[11.5px]">
              {node[view].detail}
            </text>
            {step > 0 && (
              <>
                <circle cx={x + nodeWidth - 6} cy={y + 2} r={10} className="fill-primary" />
                <text x={x + nodeWidth - 6} y={y + 6} textAnchor="middle" className="fill-primary-foreground text-[11.5px] font-bold">
                  {step}
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
};

/**
 * A system's parts and how they connect, from src/data/architecture.ts. The
 * visitor can switch between everyday and technical names, and pick something
 * that happens in the system to light up the parts it uses. Every description
 * is also on the page as text, so nothing depends on the drawing or on scripts.
 */
const ArchitectureDiagram = ({ id, diagram }: { id: string; diagram: Architecture }) => {
  const [view, setView] = useState<Cut>("plain");
  const [picked, setPicked] = useState<string | null>(null);
  const journey = diagram.journeys.find((j) => j.id === picked);

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <p className="min-w-0 flex-1 basis-72 text-lg leading-relaxed text-muted-foreground">{diagram.intro[view]}</p>
        <WordingToggle
          label="Diagram wording"
          value={view}
          onChange={(next) => {
            setView(next);
            trackEvent("architecture_view", { diagram: id, version: next });
          }}
        />
      </div>

      <div role="group" aria-label="Trace what happens when" className="mt-6 flex flex-wrap gap-2">
        {diagram.journeys.map((j) => {
          const on = j.id === picked;
          return (
            <button
              key={j.id}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setPicked(on ? null : j.id);
                if (!on) trackEvent("architecture_trace", { diagram: id, journey: j.id });
              }}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                on ? "border-primary bg-primary text-primary-foreground" : "border-border-strong bg-card hover:border-primary hover:text-primary-ink"
              }`}
            >
              {j[view].title}
            </button>
          );
        })}
      </div>

      {/* Tall enough for the longest text, so the drawing doesn't jump. */}
      <p aria-live="polite" className="mt-4 min-h-[6.5rem] leading-relaxed text-muted-foreground sm:min-h-[3.5rem]">
        {journey ? journey[view].text : "The whole system is showing. Pick one above to follow it, step by step."}
      </p>

      <div className="surface-card mt-2 p-2 sm:p-4">
        <Drawing diagram={diagram} layout="narrow" view={view} journey={journey} className="mx-auto max-w-md md:hidden" />
        <Drawing diagram={diagram} layout="wide" view={view} journey={journey} className="hidden md:block" />
      </div>

      <details className="mt-3 text-sm text-muted-foreground">
        <summary className="cursor-pointer font-medium hover:text-foreground">Read every path as text</summary>
        <dl className="mt-3 max-w-2xl space-y-3 leading-relaxed">
          {diagram.journeys.map((j) => (
            <div key={j.id}>
              <dt className="font-semibold text-foreground">{j[view].title}</dt>
              <dd>
                {j[view].text} <span className="text-subtle">({j.nodes.map((n) => diagram.nodes.find((node) => node.id === n)?.[view].label).join(", ")})</span>
              </dd>
            </div>
          ))}
        </dl>
      </details>

      {diagram.driftwoodAlt && (
        <figure className="surface-card mt-6 p-4 sm:p-5">
          <a href={`/architecture/${id}/`} className="block" onClick={() => trackEvent("driftwood_open", { diagram: id })}>
            {(["light", "dark"] as const).map((theme) => (
              <img
                key={theme}
                src={`/architecture/${id}/${theme}.svg`}
                alt={diagram.driftwoodAlt}
                loading="lazy"
                className={`h-auto w-full ${theme === "light" ? "dark:hidden" : "hidden dark:block"}`}
              />
            ))}
            <span className="mt-4 inline-block font-semibold text-primary-ink">Explore the interactive map</span>
          </a>
          <figcaption className="mt-1 text-sm leading-relaxed text-muted-foreground">
            The same system, drawn automatically by{" "}
            <a href="https://www.npmjs.com/package/@brignano/driftwood" target="_blank" rel="noopener noreferrer" className="text-link">
              Driftwood
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            , a free tool, from a short description I keep with the code. Zoom in, click any part to see what depends on it, or follow a request step by step.
          </figcaption>
        </figure>
      )}

      {diagram.links?.map((link) => (
        <p key={link.url} className="mt-4 text-sm">
          <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-link">
            {link.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      ))}
    </div>
  );
};

export default ArchitectureDiagram;
