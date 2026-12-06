"use client";

import { useEffect } from "react";

/**
 * Streamed content arrives after the browser tried to jump to `#anchor`.
 * Mount this next to the content to scroll to it once it exists.
 */
export function ScrollToHash() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView({ block: "start" });
  }, []);
  return null;
}
