import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";

export type DeckCard = {
  key: string;
  /** `active` is true for the card on top. `near` turns true once the card is next in line, so pictures load only then. */
  render: (state: { active: boolean; near: boolean }) => ReactNode;
};

/** How far a drag must go before the card changes, unless it's a quick flick. */
const DRAG_SHARE = 0.22;
const FLICK_PX_PER_MS = 0.45;

/**
 * Cards stacked on top of each other, one readable at a time. Swipe or drag
 * the top one away, or use the buttons. Cards behind the top one are `inert`,
 * so the keyboard and screen readers only meet the one on show.
 */
const CardDeck = ({
  title,
  description,
  action,
  cards,
}: {
  title: string;
  description: string;
  action: { label: string; to: string };
  cards: DeckCard[];
}) => {
  const [index, setIndex] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [drag, setDrag] = useState<number | null>(null);
  const press = useRef<{ x: number; at: number; dragging: boolean } | null>(null);
  const swallowClick = useRef(false);
  const last = cards.length - 1;

  const go = (to: number) => {
    const next = Math.min(last, Math.max(0, to));
    setIndex(next);
    setFurthest((f) => Math.max(f, next));
  };

  const onPointerDown = (e: PointerEvent) => {
    swallowClick.current = false;
    if (e.isPrimary && e.button === 0) press.current = { x: e.clientX, at: e.timeStamp, dragging: false };
  };
  const onPointerMove = (e: PointerEvent) => {
    const p = press.current;
    if (!p) return;
    const dx = e.clientX - p.x;
    if (!p.dragging) {
      if (Math.abs(dx) < 8) return;
      p.dragging = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    // Pulling past either end gives a little, then holds.
    setDrag((dx > 0 && index === 0) || (dx < 0 && index === last) ? dx / 5 : dx);
  };
  const onPointerUp = (e: PointerEvent) => {
    const p = press.current;
    press.current = null;
    if (!p?.dragging) return;
    swallowClick.current = true;
    setDrag(null);
    const dx = e.clientX - p.x;
    const flicked = Math.abs(dx) > 24 && Math.abs(dx) / Math.max(1, e.timeStamp - p.at) > FLICK_PX_PER_MS;
    if (flicked || Math.abs(dx) > e.currentTarget.clientWidth * DRAG_SHARE) go(index + (dx < 0 ? 1 : -1));
  };
  const onPointerCancel = () => {
    press.current = null;
    setDrag(null);
  };

  /** Where a card sits: gone to the left, on top, or waiting behind. */
  const place = (i: number) => {
    const offset = i - index;
    const x = drag ?? 0;
    if (offset < 0) {
      const back = offset === -1 && x > 0;
      return { transform: back ? `translateX(calc(-105% + ${x * 1.4}px)) rotate(-2deg)` : "translateX(-105%) rotate(-4deg)", opacity: back ? 1 : 0 };
    }
    if (offset === 0) return { transform: x < 0 || index === 0 ? `translateX(${x}px) rotate(${x / 90}deg)` : "none" };
    const depth = Math.min(offset, 3);
    return { transform: `translateY(${Math.min(depth, 2) * 0.8}rem) scale(${1 - depth * 0.045})`, opacity: depth > 2 ? 0 : 1 };
  };

  const button =
    "flex h-11 w-11 items-center justify-center rounded-full border border-border-strong transition-colors hover:border-primary hover:text-primary-ink aria-disabled:cursor-default aria-disabled:border-border aria-disabled:text-subtle aria-disabled:opacity-50";

  return (
    <section aria-label={title} className="flex min-w-0 flex-col" data-reveal>
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      <p className="mt-2 text-muted-foreground">{description}</p>
      {/* Clipped at the screen edge on a phone, so a card can slide away without widening the page. */}
      <div className="-mx-6 mt-1 flex flex-1 overflow-hidden px-6 pb-8 pt-5 md:-mx-3 md:px-3">
        <ul
          className="grid flex-1 cursor-grab touch-pan-y select-none active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          onDragStart={(e) => e.preventDefault()}
          onClickCapture={(e) => {
            if (!swallowClick.current) return;
            swallowClick.current = false;
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          {cards.map((card, i) => (
            <li
              key={card.key}
              // React 18 has no `inert` prop type, but passes the attribute through.
              {...(i === index ? {} : ({ inert: "" } as object))}
              className={`col-start-1 row-start-1 min-w-0 origin-bottom ${drag === null ? "transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none" : ""}`}
              style={{ zIndex: cards.length - i, ...place(i) }}
            >
              {card.render({ active: i === index, near: i <= furthest + 1 })}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex items-center gap-2">
          <button type="button" className={button} aria-label={`Previous card in ${title}`} aria-disabled={index === 0} onClick={() => go(index - 1)}>
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          </button>
          <p aria-live="polite" className="min-w-[4rem] text-center text-sm font-medium tabular-nums">
            {index + 1} of {cards.length}
          </p>
          <button type="button" className={button} aria-label={`Next card in ${title}`} aria-disabled={index === last} onClick={() => go(index + 1)}>
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
        <Link to={action.to} className="group inline-flex items-center gap-1.5 font-medium text-primary-ink">
          {action.label}
          <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
};

export default CardDeck;
