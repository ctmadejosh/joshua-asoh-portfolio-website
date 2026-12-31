import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, Lock, LogOut, Menu, Moon, Search, ShieldCheck, Sun, X } from "lucide-react";
import { OPEN_PALETTE_EVENT } from "./CommandPalette";
import Logo from "./Logo";
import { HeaderMenu, MegaPanel } from "./HeaderMenu";
import { ADMIN_TABS, MENU_PANELS } from "@/data/menu";
import { ADMIN_PATH, FOOTER_PAGES, NAV_PAGES, SITE_NAME } from "@/data/site";
import { signOut } from "@/lib/inboxAuth";
import { setTheme, useIsDark } from "@/lib/theme";
import { useSignedIn } from "@/lib/useSignedIn";

const HIDE_AFTER_PX = 80;
const MIN_DELTA_PX = 6;

const iconButton =
  "inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground";

const ADMIN_MENU = "admin";
const panelId = (path: string) => `menu-${path.replace(/^\//, "")}`;

const SiteHeader = () => {
  const isDark = useIsDark();
  const { pathname } = useLocation();
  const [hidden, setHidden] = useState(false);
  // The path the menu was opened on; navigating elsewhere closes it.
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const menuOpen = menuOpenOn === pathname;
  // The section unfolded inside the phone menu, one at a time.
  const [section, setSection] = useState<string | null>(null);
  // The drop-down open in the desktop header, one at a time.
  const [dropdown, setDropdown] = useState<string | null>(null);
  const setDropdownOpen = useCallback(
    (name: string, open: boolean) => setDropdown((current) => (open ? name : current === name ? null : current)),
    [],
  );
  const signedIn = useSignedIn();
  const AdminIcon = signedIn ? ShieldCheck : Lock;
  const adminLabel = signedIn ? "Admin" : "Admin sign-in";
  const lastY = useRef(0);

  const closeMenu = () => {
    setMenuOpenOn(null);
    setSection(null);
  };

  // Tuck the header away while reading down the page; bring it back on scroll up.
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastY.current;
        if (Math.abs(delta) > MIN_DELTA_PX) {
          setHidden(delta > 0 && y > HIDE_AFTER_PX);
          lastY.current = y;
        }
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpenOn(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const inlineLinks = NAV_PAGES.map((page) => {
    const panel = MENU_PANELS[page.to];
    const link = (
      <NavLink
        to={page.to}
        className={({ isActive }) =>
          `border-b-2 py-1 text-[0.95rem] transition-colors ${
            isActive
              ? "border-primary font-medium text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`
        }
      >
        {page.label}
      </NavLink>
    );
    if (!panel) return <li key={page.to} className="flex h-16 items-center">{link}</li>;
    return (
      <HeaderMenu
        key={page.to}
        id={panelId(page.to)}
        name={page.label}
        trigger={link}
        open={dropdown === page.to}
        onOpenChange={(open) => setDropdownOpen(page.to, open)}
      >
        <MegaPanel id={panelId(page.to)} to={page.to} panel={panel} />
      </HeaderMenu>
    );
  });

  const phoneLinks = NAV_PAGES.map((page) => {
    const panel = MENU_PANELS[page.to];
    const open = section === page.to;
    const id = `phone-${panelId(page.to)}`;
    return (
      <li key={page.to} className="border-b border-border">
        <div className="flex items-center">
          <NavLink
            to={page.to}
            onClick={closeMenu}
            className={({ isActive }) =>
              `flex-1 border-l-2 py-3 pl-3 text-base transition-colors ${
                isActive
                  ? "border-primary font-medium text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`
            }
          >
            {page.label}
          </NavLink>
          {panel && (
            <button
              type="button"
              aria-label={`${page.label} menu`}
              aria-expanded={open}
              aria-controls={open ? id : undefined}
              onClick={() => setSection(open ? null : page.to)}
              className="inline-flex h-12 w-14 items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <ChevronDown
                aria-hidden="true"
                className={`h-5 w-5 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
              />
            </button>
          )}
        </div>
        {panel && open && (
          <div id={id} className="space-y-4 pb-4 pl-3.5">
            {panel.groups.map((group) => (
              <div key={group.heading}>
                <p className="eyebrow mb-1">{group.heading}</p>
                <ul aria-label={group.heading}>
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link to={link.to} onClick={closeMenu} className="flex gap-3 py-2">
                        <link.icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary-ink" />
                        <span>
                          <span className="block font-medium leading-snug">{link.label}</span>
                          <span className="block text-sm leading-snug text-muted-foreground">{link.detail}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </li>
    );
  });

  const adminLink = (
    <Link
      to={ADMIN_PATH}
      rel="nofollow"
      className={
        signedIn
          ? "inline-flex items-center gap-1.5 text-sm font-medium text-primary-ink"
          : "hidden h-10 items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-card px-3.5 text-sm text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground md:inline-flex"
      }
    >
      <AdminIcon aria-hidden="true" className="h-4 w-4" />
      {adminLabel}
    </Link>
  );

  return (
    <header
      className={`sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md transition-transform duration-300 ease-out motion-reduce:transition-none ${
        hidden && !menuOpen && !dropdown ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-md focus:bg-card focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-site items-center justify-between gap-4 px-6 md:px-10 2xl:px-12">
        <div className="flex items-center gap-6 xl:gap-10">
          <Link to="/" className="group flex shrink-0 items-center gap-2.5" aria-label={`${SITE_NAME}, home`}>
            <Logo className="h-8 w-8" />
            <span className="font-display font-semibold tracking-tight">{SITE_NAME}</span>
          </Link>
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-x-3 xl:gap-x-5">{inlineLinks}</ul>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}
            className="hidden h-10 items-center gap-2 rounded-full border border-border bg-card pl-3.5 pr-2 text-sm text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground sm:inline-flex lg:hidden xl:inline-flex"
          >
            <Search aria-hidden="true" className="h-4 w-4" />
            Search
            <span className="kbd ml-2" aria-hidden="true">⌘K</span>
          </button>
          <button
            type="button"
            aria-label="Search the site"
            onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}
            className={`${iconButton} sm:hidden lg:inline-flex xl:hidden`}
          >
            <Search className="h-[1.1rem] w-[1.1rem]" />
          </button>
          <button
            type="button"
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            onClick={() => setTheme(!isDark)}
            className={iconButton}
          >
            {isDark ? <Moon className="h-[1.1rem] w-[1.1rem]" /> : <Sun className="h-[1.1rem] w-[1.1rem]" />}
          </button>
          {signedIn ? (
            <HeaderMenu
              as="div"
              id={panelId(ADMIN_MENU)}
              name="Admin"
              className="relative ml-1 hidden md:flex"
              trigger={adminLink}
              open={dropdown === ADMIN_MENU}
              onOpenChange={(open) => setDropdownOpen(ADMIN_MENU, open)}
            >
              <div
                id={panelId(ADMIN_MENU)}
                className="absolute right-0 top-full w-52 rounded-b-xl border border-border bg-popover p-2 shadow-[0_24px_48px_-24px_hsl(var(--foreground)/0.35)] animate-in fade-in-0 duration-150"
              >
                <ul aria-label="Admin sections">
                  {ADMIN_TABS.map(({ id, label, icon: Icon }) => (
                    <li key={id}>
                      <Link
                        to={`${ADMIN_PATH}#${id}`}
                        rel="nofollow"
                        className="flex items-center gap-3 rounded-lg p-2.5 text-sm font-medium transition-colors hover:bg-primary-surface hover:text-primary-ink"
                      >
                        <Icon aria-hidden="true" className="h-4 w-4 text-primary-ink" />
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={signOut}
                  className="mt-1 flex w-full items-center gap-3 rounded-lg border-t border-border p-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  <LogOut aria-hidden="true" className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </HeaderMenu>
          ) : (
            adminLink
          )}
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => {
              setSection(null);
              setMenuOpenOn(menuOpen ? null : pathname);
            }}
            className={`${iconButton} lg:hidden`}
          >
            {menuOpen ? <X className="h-[1.1rem] w-[1.1rem]" /> : <Menu className="h-[1.1rem] w-[1.1rem]" />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav id="mobile-nav" aria-label="Main" className="mx-auto max-h-[calc(100dvh-4rem)] max-w-site overflow-y-auto overscroll-contain px-6 pb-4 lg:hidden">
          <ul className="flex flex-col">{phoneLinks}</ul>
          {/* The header bar has room for this from tablets up. */}
          <Link
            to={ADMIN_PATH}
            rel="nofollow"
            onClick={closeMenu}
            className="flex items-center gap-2 border-b border-border py-3 pl-3.5 font-medium text-primary-ink md:hidden"
          >
            <AdminIcon aria-hidden="true" className="h-4 w-4" />
            {adminLabel}
          </Link>
          {/* Secondary pages, smaller, so the phone menu still has them without
              competing with the main five. */}
          <ul aria-label="More" className="mt-2 flex flex-wrap gap-x-5 gap-y-2 pt-3 text-sm">
            {FOOTER_PAGES.map((page) => (
              <li key={page.to}>
                <Link
                  to={page.to}
                  onClick={closeMenu}
                  className="text-muted-foreground hover:text-foreground"
                >
                  {page.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
};

export default SiteHeader;
