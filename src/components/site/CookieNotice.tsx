import { Cookie } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { setCookieChoice, useCookieChoice } from "@/lib/cookieChoice";

/**
 * The small notice on a first visit: what the cookies are for, a link to the
 * privacy page, and a way to allow or refuse them. It doesn't block the page, and
 * stays until it's answered. The privacy page has its own switch, and the
 * private inbox isn't counted, so it's left off both.
 */
const CookieNotice = () => {
  const { pathname } = useLocation();
  const choice = useCookieChoice();
  if (choice !== "" || pathname === "/privacy" || pathname === "/inbox") return null;

  return (
    <section
      aria-label="Cookies"
      className="cookie-notice fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-md flex-col gap-3 rounded-xl border border-border bg-card p-3 text-sm shadow-lg md:bottom-5 md:w-fit md:max-w-none md:flex-row md:items-center md:gap-6 md:py-2 md:pl-3 md:pr-2 print:hidden"
    >
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-signal/15 text-foreground">
          <Cookie aria-hidden="true" className="h-[1.125rem] w-[1.125rem]" />
        </span>
        <p className="leading-snug">
          May I use cookies to count visits? Not for ads.{" "}
          <Link to="/privacy" className="text-link whitespace-nowrap">
            How privacy works here
          </Link>
        </p>
      </div>
      <div className="flex justify-end gap-1">
        <button
          type="button"
          onClick={() => setCookieChoice("off")}
          className="h-11 rounded-lg px-4 font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:h-10"
        >
          No thanks
        </button>
        <button
          type="button"
          onClick={() => setCookieChoice("on")}
          className="h-11 rounded-lg bg-primary px-5 font-semibold text-primary-foreground transition-colors hover:bg-primary-hover md:h-10"
        >
          Allow
        </button>
      </div>
    </section>
  );
};

export default CookieNotice;
