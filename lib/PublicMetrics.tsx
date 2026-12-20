"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { measure } from "./public-metrics";

export function PublicMetrics() {
  const pathname = usePathname();
  const seen = useRef<string | null>(null);
  useEffect(() => {
    if (seen.current !== pathname) {
      seen.current = pathname;
      measure("view");
    }
    const follow = (e: MouseEvent) => {
      if (e.target instanceof Element) {
        const action = e.target.closest<HTMLElement>("[data-growth]")?.dataset.growth;
        if (action) measure(action);
      }
    };
    const select = (e: SubmitEvent) => {
      if (e.target instanceof HTMLFormElement && e.target.getAttribute("action") === "/api/checkout") {
        measure("plan_selected");
      }
    };
    document.addEventListener("click", follow);
    document.addEventListener("submit", select);
    return () => {
      document.removeEventListener("click", follow);
      document.removeEventListener("submit", select);
    };
  }, [pathname]);
  return null;
}
