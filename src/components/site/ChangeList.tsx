import type { Change, ChangeKind } from "@/data/changelogs";
import { formatChangeDate } from "@/data/changelogs";

const KIND_STYLES: Record<ChangeKind, string> = {
  New: "bg-primary-surface text-primary-ink",
  Improved: "border border-primary/40 text-primary-ink",
  Fixed: "border border-border-strong text-foreground",
  "Behind the scenes": "border border-border text-muted-foreground",
};

type Props = {
  changes: Change[];
  /** Turns pull request numbers into links. */
  repo?: string;
  heading?: "h3" | "h4";
  /** Start with every technical note open. */
  open?: boolean;
};

/** One project's changes, in the order given: plain English first, with the technical side one click away. */
const ChangeList = ({ changes, repo, heading: Heading = "h3", open = false }: Props) => (
  <ol className="divide-y divide-border border-y border-border">
    {changes.map((change) => (
      <li key={`${change.date} ${change.title}`} className="grid gap-2 py-5 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:flex-col sm:items-start">
          <time dateTime={change.date} className="text-sm text-subtle">
            {formatChangeDate(change.date)}
          </time>
          <span className={`status-badge ${KIND_STYLES[change.kind]}`}>{change.kind}</span>
        </div>
        <div className="min-w-0">
          <Heading className="text-lg font-semibold tracking-tight">{change.title}</Heading>
          <p className="mt-1 text-muted-foreground">{change.note}</p>
          {(change.tech || change.tradeoff) && (
            // The key makes "open all" win over notes a reader opened or closed by hand.
            <details key={String(open)} open={open} className="mt-1 text-sm">
              <summary className="w-fit cursor-pointer py-2 font-medium text-primary-ink">
                {!change.tradeoff ? "Technical notes" : change.tech ? "Technical notes and trade-off" : "Trade-off"}
                <span className="sr-only">: {change.title}</span>
              </summary>
              <dl className="mb-2 mt-1 space-y-3 border-l-2 border-border-strong pl-4 text-muted-foreground">
                {change.tech && (
                  <div>
                    <dt className="font-semibold text-foreground">How it works</dt>
                    <dd className="mt-0.5">{change.tech}</dd>
                  </div>
                )}
                {change.tradeoff && (
                  <div>
                    <dt className="font-semibold text-foreground">Trade-off</dt>
                    <dd className="mt-0.5">{change.tradeoff}</dd>
                  </div>
                )}
              </dl>
            </details>
          )}
          {repo && change.prs && (
            <p className="mt-2 flex flex-wrap gap-x-3 text-sm text-subtle">
              Pull requests:
              {change.prs.map((pr) => (
                <a key={pr} href={`https://github.com/${repo}/pull/${pr}`} target="_blank" rel="noopener noreferrer" className="text-link">
                  #{pr}
                  <span className="sr-only"> on GitHub (opens in a new tab)</span>
                </a>
              ))}
            </p>
          )}
        </div>
      </li>
    ))}
  </ol>
);

export default ChangeList;
