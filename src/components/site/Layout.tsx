import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import { useScrollReveal } from "./useScrollReveal";
import CommandPalette from "./CommandPalette";
import KeyboardShortcuts from "./KeyboardShortcuts";
import NextPageLink from "./NextPageLink";
import CookieNotice from "./CookieNotice";
import { initAnalytics, isOwnerBrowser, stopAnalytics, trackPageView } from "@/lib/analytics";
import { captureAttribution } from "@/lib/attribution";
import { readCookieChoice } from "@/lib/cookieChoice";

const Layout = () => {
  const { pathname, hash, key } = useLocation();
  useScrollReveal();

  useEffect(() => {
    // Record where this visit came from before anything else reads it.
    captureAttribution();
    const choice = readCookieChoice();
    // No answer yet means no: Google Analytics isn't loaded at all.
    if (choice === "off" || isOwnerBrowser()) stopAnalytics();
    else if (choice === "on") initAnalytics();
  }, []);

  // One GA page_view per route. Deferred a tick so <Seo> has set the title.
  // The private inbox is left out, so the owner's own visits don't count.
  useEffect(() => {
    if (pathname === "/inbox") return;
    const t = window.setTimeout(() => trackPageView(pathname, document.title), 0);
    return () => window.clearTimeout(t);
  }, [pathname]);

  // Start each new page at the top, or at the anchor it links to. `key` changes on
  // every click, so picking the same menu link again scrolls back to its section.
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash, key]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="flex-1">
        <Outlet />
        <NextPageLink />
      </main>
      <SiteFooter />
      <CommandPalette />
      <KeyboardShortcuts />
      <CookieNotice />
    </div>
  );
};

export default Layout;
