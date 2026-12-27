import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Keyboard, Lock, ShieldCheck } from "lucide-react";
import { ADMIN_PATH, FOOTER_PAGES, NAV_PAGES, SITE_NAME } from "@/data/site";
import { getToken } from "@/lib/inboxAuth";
import SocialLinks from "./SocialLinks";
import Logo from "./Logo";
import { OPEN_SHORTCUTS_EVENT } from "./KeyboardShortcuts";

const footerLink = "text-muted-foreground transition-colors hover:text-foreground";

const SiteFooter = () => {
  const { pathname } = useLocation();
  // Whether the owner is signed in to the admin page. Read after mount (the
  // token lives in sessionStorage), so the pre-rendered HTML is the same for
  // everyone and hydration never disagrees.
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    setSignedIn(Boolean(getToken()));
  }, [pathname]);
  const AdminIcon = signedIn ? ShieldCheck : Lock;

  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto flex max-w-site flex-col gap-8 px-6 py-12 md:flex-row md:items-start md:justify-between md:px-10 2xl:px-12">
        <div>
          <p className="flex items-center gap-2.5 font-display font-semibold tracking-tight">
            <Logo className="h-7 w-7" />
            {SITE_NAME}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Platform engineering, CI/CD, and developer experience. Connecticut.
          </p>
          <p className="mt-6 text-sm text-subtle">
            Built with React, TypeScript and Tailwind on Cloudflare, with a serverless contact API on AWS.{" "}
            <Link to="/work/this-website" className="underline decoration-border-strong underline-offset-4 hover:text-foreground">
              How it's built
            </Link>
          </p>
          <p className="mt-2 text-sm text-subtle">© {new Date().getFullYear()} {SITE_NAME}</p>
        </div>
        <div className="flex flex-col gap-5 md:items-end">
          <nav aria-label="Footer" className="flex flex-col gap-3 md:items-end">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {NAV_PAGES.map((page) => (
                <li key={page.to}>
                  <Link to={page.to} className={footerLink}>
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul aria-label="More" className="flex flex-wrap gap-x-6 gap-y-2 text-sm md:justify-end">
              {FOOTER_PAGES.map((page) => (
                <li key={page.to}>
                  <Link to={page.to} className={footerLink}>
                    {page.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to={ADMIN_PATH}
                  rel="nofollow"
                  className={`inline-flex items-center gap-1.5 ${signedIn ? "text-primary-ink" : footerLink}`}
                >
                  <AdminIcon aria-hidden="true" className="h-3.5 w-3.5" />
                  {signedIn ? "Admin" : "Admin sign-in"}
                </Link>
              </li>
            </ul>
          </nav>
          <SocialLinks labels={false} />
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_SHORTCUTS_EVENT))}
            className="inline-flex items-center gap-2 text-sm text-subtle transition-colors hover:text-foreground"
          >
            <Keyboard aria-hidden="true" className="h-4 w-4" />
            Keyboard shortcuts
            <span className="kbd" aria-hidden="true">?</span>
          </button>
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
