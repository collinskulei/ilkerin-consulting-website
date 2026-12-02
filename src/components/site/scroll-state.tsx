"use client";

import { useEffect } from "react";

/**
 * Sets `data-scrolled` on <html> once the page has scrolled a little, so CSS can turn the
 * transparent header solid. Renders nothing.
 */
export function ScrollState() {
  useEffect(() => {
    const root = document.documentElement;
    let scrolled: boolean | null = null;
    const update = () => {
      const now = window.scrollY > 8;
      if (now === scrolled) return;
      scrolled = now;
      if (now) root.dataset.scrolled = "";
      else delete root.dataset.scrolled;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return null;
}
