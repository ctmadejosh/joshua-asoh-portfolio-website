import { useEffect, useState, type ComponentType } from "react";
import { motionWelcome, useStory } from "./useStory";

export type Scene = ComponentType<{ t: number }>;

/**
 * The picture on top of a card. It's an ordinary image first; when it gets
 * near the screen, its animated version (scenes.tsx, downloaded then) is laid
 * over it. Decorative: the card's own text says what it is. While `active` is
 * false (a card waiting in a stack) it holds still, then plays when its turn comes.
 */
const Tile = ({ name, className = "", active = true }: { name: string; className?: string; active?: boolean }) => {
  const [Scene, setScene] = useState<Scene | null>(null);
  const { picture, t } = useStory<HTMLDivElement>(Boolean(Scene) && active);

  useEffect(() => {
    const el = picture.current;
    if (!el || !motionWelcome() || !("IntersectionObserver" in window)) return;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        import("./scenes")
          .then(({ scenes }) => scenes[name] && setScene(() => scenes[name]))
          .catch(() => {
            // The still picture is already there.
          });
      },
      { rootMargin: "500px" },
    );
    near.observe(el);
    return () => near.disconnect();
  }, [name, picture]);

  return (
    <div ref={picture} data-scene={Scene ? name : undefined} className={`relative aspect-video overflow-hidden border-b border-border ${className}`}>
      <img src={`/thumbs/${name}.jpg`} alt="" width={960} height={540} loading="lazy" decoding="async" className="h-full w-full object-cover" />
      {Scene && (
        <svg viewBox="0 0 1200 675" aria-hidden="true" className="tile-scene absolute inset-0 h-full w-full" data-t={t.toFixed(3)}>
          <Scene t={t} />
        </svg>
      )}
    </div>
  );
};

/** The small moving drawing above a headline figure. With reduced motion it shows the finished drawing. */
export const StatPicture = ({ name }: { name: string }) => {
  const [Scene, setScene] = useState<Scene | null>(null);
  const [still, setStill] = useState(false);
  const { picture, t } = useStory<HTMLDivElement>(Boolean(Scene) && !still);

  useEffect(() => {
    let gone = false;
    import("./scenes")
      .then(({ stats }) => {
        if (gone) return;
        setStill(!motionWelcome());
        setScene(() => stats[name] ?? null);
      })
      .catch(() => {
        // The figure stands on its own.
      });
    return () => {
      gone = true;
    };
  }, [name]);

  return (
    <div ref={picture} className="mb-4 h-10 w-[9.375rem] max-w-full sm:h-12 sm:w-[11.25rem]">
      {Scene && (
        <svg viewBox="0 0 240 64" aria-hidden="true" className="h-full w-full overflow-visible">
          <Scene t={still ? 1 : t} />
        </svg>
      )}
    </div>
  );
};

export default Tile;
