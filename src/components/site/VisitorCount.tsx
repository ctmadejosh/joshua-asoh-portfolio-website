import { useRef } from "react";
import { Users } from "lucide-react";
import { useSiteStats } from "@/lib/publicStats";

/** "193 visitors in the last 28 days", or nothing when there's no number to show. */
const VisitorCount = ({ host, className = "" }: { host: string | undefined; className?: string }) => {
  const near = useRef<HTMLSpanElement>(null);
  const stats = useSiteStats(host, near);
  if (!host) return null;
  if (!stats) return <span ref={near} aria-hidden="true" />;
  const updated = new Date(stats.updated_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  return (
    <p className={`inline-flex items-center gap-1.5 text-sm text-muted-foreground ${className}`} title={`Updated ${updated}`}>
      <Users aria-hidden="true" className="h-4 w-4 shrink-0" />
      <span>
        <strong className="font-semibold tabular-nums text-foreground">{stats.visitors.toLocaleString()}</strong> visitors in
        the last {stats.days} days
      </span>
    </p>
  );
};

export default VisitorCount;
