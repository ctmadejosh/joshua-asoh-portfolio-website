import { Link, useLocation } from "react-router-dom";
import { setCookieChoice, useCookieChoice } from "@/lib/cookieChoice";

/**
 * The small notice on a first visit: what the cookies are for, a link to the
 * privacy page, and a way to turn them off. It doesn't block the page, and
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
      className="fixed inset-x-4 bottom-4 z-40 rounded-xl border border-border bg-card p-4 text-sm shadow-lg sm:right-auto sm:w-96 print:hidden"
    >
      <h2 className="text-base font-semibold">This site uses cookies</h2>
      <p className="mt-1 text-muted-foreground">
        They help me count visits with Google Analytics. No ads.{" "}
        <Link to="/privacy" className="text-link">
          Read the privacy page
        </Link>
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCookieChoice("on")}
          className="btn-secondary h-11 px-4"
        >
          OK
        </button>
        <button
          type="button"
          onClick={() => setCookieChoice("off")}
          className="btn-secondary h-11 px-4"
        >
          Turn cookies off
        </button>
      </div>
    </section>
  );
};

export default CookieNotice;
