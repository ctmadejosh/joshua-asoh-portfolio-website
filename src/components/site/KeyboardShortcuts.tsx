import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { setTheme } from "@/lib/theme";
import { trackEvent } from "@/lib/analytics";

export const OPEN_SHORTCUTS_EVENT = "open-keyboard-shortcuts";

/** "g" then one of these letters goes to that page. */
const GO_TO: { key: string; to: string; label: string }[] = [
  { key: "h", to: "/", label: "Home" },
  { key: "w", to: "/work", label: "Work" },
  { key: "p", to: "/projects", label: "Projects" },
  { key: "n", to: "/notes", label: "Notes" },
  { key: "c", to: "/coding", label: "Coding" },
  { key: "e", to: "/experience", label: "Experience" },
];

const GROUPS: { title: string; rows: { keys: string[][]; label: string }[] }[] = [
  {
    title: "Anywhere",
    rows: [
      { keys: [["⌘", "K"], ["/"]], label: "Search the site" },
      { keys: [["?"]], label: "Show these shortcuts" },
      { keys: [["t"]], label: "Switch light and dark theme" },
      { keys: [["Esc"]], label: "Close a window" },
    ],
  },
  {
    title: "Go to a page",
    rows: GO_TO.map(({ key, label }) => ({ keys: [["g", key]], label })),
  },
];

// How long after "g" the second letter still counts.
const SEQUENCE_MS = 1200;

const isTyping = (target: EventTarget | null) =>
  !!(target as HTMLElement | null)?.closest?.("input, textarea, select, [contenteditable=true], [role=dialog]");

/**
 * Single-key shortcuts for people who browse with a keyboard, listed in a
 * window that "?" opens (or the footer's "Keyboard shortcuts" button). They
 * stay out of the way while someone is typing, or holding Ctrl, ⌘ or Alt.
 */
const KeyboardShortcuts = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const pendingG = useRef(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;

      if (pendingG.current && Date.now() - pendingG.current < SEQUENCE_MS) {
        pendingG.current = 0;
        const page = GO_TO.find((p) => p.key === e.key.toLowerCase());
        if (page) {
          e.preventDefault();
          trackEvent("keyboard_shortcut", { shortcut: `g ${page.key}` });
          navigate(page.to);
        }
        return;
      }

      if (e.key === "?") {
        e.preventDefault();
        setOpen(true);
      } else if (e.key === "g") {
        pendingG.current = Date.now();
      } else if (e.key === "t") {
        e.preventDefault();
        trackEvent("keyboard_shortcut", { shortcut: "t" });
        setTheme(!document.documentElement.classList.contains("dark"));
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SHORTCUTS_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_SHORTCUTS_EVENT, onOpen);
    };
  }, [navigate]);

  useEffect(() => {
    if (open) trackEvent("keyboard_shortcuts_open");
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>Press a key anywhere on the site, as long as you're not typing in a box.</DialogDescription>
        </DialogHeader>
        {GROUPS.map((group) => (
          <section key={group.title}>
            <h3 className="eyebrow mb-2">{group.title}</h3>
            <dl className="divide-y divide-border">
              {group.rows.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-4 py-2 text-sm">
                  <dt>{row.label}</dt>
                  <dd className="flex shrink-0 items-center gap-1.5 text-subtle">
                    {row.keys.map((combo, i) => (
                      <span key={combo.join("+")} className="flex items-center gap-1">
                        {i > 0 && <span className="mr-0.5 text-xs">or</span>}
                        {combo.map((k, j) => (
                          <span key={k} className="flex items-center gap-1">
                            {j > 0 && combo[0] === "g" && <span className="text-xs">then</span>}
                            <kbd className="kbd">{k}</kbd>
                          </span>
                        ))}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </DialogContent>
    </Dialog>
  );
};

export default KeyboardShortcuts;
