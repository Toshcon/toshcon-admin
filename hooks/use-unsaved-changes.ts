"use client";

import { useEffect } from "react";

export function useUnsavedChanges(dirty: boolean, busy: boolean, onNavigate: (href: string) => void) {
  useEffect(() => {
    if (!dirty && !busy) return;
    function beforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    function navigate(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
      if (!link || link.hasAttribute("download") || link.target === "_blank" || link.origin !== window.location.origin || link.href === window.location.href) return;
      event.preventDefault();
      event.stopPropagation();
      if (!busy) onNavigate(link.pathname + link.search + link.hash);
    }
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", navigate, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", navigate, true);
    };
  }, [dirty, busy, onNavigate]);
}
