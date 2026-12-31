import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { MenuLink, MenuPanel } from "@/data/menu";

const OPEN_DELAY_MS = 120;
const CLOSE_DELAY_MS = 250;

/**
 * One item of the desktop header that drops a panel down.
 *
 * - Mouse: opens on hover after a short pause, and waits before closing so
 *   the pointer can cross to the panel.
 * - Keyboard and touch: the arrow button opens and closes it. The label stays
 *   an ordinary link to the page. Escape closes; so does tabbing past the end.
 */
export const HeaderMenu = ({
  id,
  name,
  trigger,
  open,
  onOpenChange,
  className = "",
  as: Tag = "li",
  children,
}: {
  id: string;
  /** What the arrow button opens, for screen readers: "Work" becomes "Work menu". */
  name: string;
  trigger: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  className?: string;
  as?: "li" | "div";
  children: React.ReactNode;
}) => {
  const button = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLElement | null>(null);
  const timer = useRef<number>();
  const later = (next: boolean, ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => onOpenChange(next), ms);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Don't strand the keyboard inside a panel that's about to vanish.
      if (root.current?.contains(document.activeElement)) button.current?.focus();
      onOpenChange(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) onOpenChange(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, onOpenChange]);

  return (
    <Tag
      ref={(el: HTMLElement | null) => {
        root.current = el;
      }}
      className={`flex h-16 items-center ${className}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && later(true, OPEN_DELAY_MS)}
      onPointerLeave={(e) => e.pointerType === "mouse" && later(false, CLOSE_DELAY_MS)}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) onOpenChange(false);
      }}
      // Any link followed closes the panel, including links to the page you're on.
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest("a")) return;
        window.clearTimeout(timer.current);
        onOpenChange(false);
      }}
    >
      {trigger}
      <button
        ref={button}
        type="button"
        aria-label={`${name} menu`}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={(e) => {
          window.clearTimeout(timer.current);
          // Hovering already opened it, so a mouse click shouldn't slam it shut.
          const mouse = e.detail > 0 && window.matchMedia("(hover: hover)").matches;
          onOpenChange(mouse || !open);
        }}
        className="inline-flex h-8 w-6 items-center justify-center rounded text-subtle transition-colors hover:text-foreground"
      >
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && children}
    </Tag>
  );
};

const PanelLink = ({ link }: { link: MenuLink }) => (
  <Link to={link.to} className="group flex gap-3 rounded-lg p-2.5 transition-colors hover:bg-primary-surface">
    <link.icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary-ink" />
    <span className="min-w-0">
      <span className="block font-medium leading-snug group-hover:text-primary-ink">{link.label}</span>
      <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{link.detail}</span>
    </span>
  </Link>
);

/** The full-width panel: what the section is, its links in groups, and sometimes a picture. */
export const MegaPanel = ({ id, to, panel }: { id: string; to: string; panel: MenuPanel }) => (
  <div
    id={id}
    className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-border bg-popover shadow-[0_24px_48px_-24px_hsl(var(--foreground)/0.35)] animate-in fade-in-0 duration-150"
  >
    <div className="mx-auto flex max-w-site gap-8 px-10 py-8 2xl:px-12">
      <div className="w-56 shrink-0 border-r border-border pr-8 xl:w-64">
        <p className="font-display text-xl font-semibold leading-tight tracking-tight">{panel.title}</p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{panel.intro}</p>
        <Link to={to} className="group mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary-ink">
          {panel.all}
          <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
      <div className="grid flex-1 auto-cols-fr grid-flow-col gap-6">
        {panel.groups.map((group) => (
          <div key={group.heading}>
            <p className="eyebrow mb-2 px-2.5">{group.heading}</p>
            <ul aria-label={group.heading}>
              {group.links.map((link) => (
                <li key={link.label}>
                  <PanelLink link={link} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {panel.feature && (
        <Link
          to={panel.feature.to}
          className="group hidden w-60 shrink-0 self-start overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-border-strong xl:block"
        >
          <img src={panel.feature.image} alt="" className="aspect-video w-full object-cover object-[50%_25%]" />
          <span className="block px-4 py-3">
            <span className="block font-medium leading-snug group-hover:text-primary-ink">{panel.feature.label}</span>
            <span className="mt-0.5 block text-sm text-muted-foreground">{panel.feature.detail}</span>
          </span>
        </Link>
      )}
    </div>
  </div>
);
