import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { AUTH_CHANGE_EVENT, getToken } from "./inboxAuth";

/**
 * Whether the owner is signed in to the admin page. Read after mount (the
 * token lives in sessionStorage), so the pre-rendered HTML is the same for
 * everyone and hydration never disagrees.
 */
export function useSignedIn() {
  const { pathname } = useLocation();
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    const read = () => setSignedIn(Boolean(getToken()));
    read();
    window.addEventListener(AUTH_CHANGE_EVENT, read);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, read);
  }, [pathname]);
  return signedIn;
}
