"use client";

import { useEffect, useState } from "react";

/* True once the page has fully loaded and the browser is idle. Used to start
   heavy below-the-fold work (map, widgets, Firebase) without competing with
   the first render, and without depending on scroll position. */
export function useAfterLoad() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let idleId: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const schedule = () => {
      if ("requestIdleCallback" in window) {
        idleId = window.requestIdleCallback(() => setReady(true), {
          timeout: 2000,
        });
      } else {
        timer = setTimeout(() => setReady(true), 200);
      }
    };

    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    return () => {
      window.removeEventListener("load", schedule);
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timer) clearTimeout(timer);
    };
  }, []);

  return ready;
}
