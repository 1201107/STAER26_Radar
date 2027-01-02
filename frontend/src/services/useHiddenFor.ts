import { useEffect, useState } from "react";

// True once the tab has been hidden for `ms`, until it is visible again.
// The delay keeps the data flowing to sheet and airport tabs for a while.
export function useHiddenFor(ms: number) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let timer = 0;
    const check = () => {
      window.clearTimeout(timer);
      if (document.hidden) timer = window.setTimeout(() => setHidden(true), ms);
      else setHidden(false);
    };
    check();
    document.addEventListener("visibilitychange", check);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [ms]);

  return hidden;
}
