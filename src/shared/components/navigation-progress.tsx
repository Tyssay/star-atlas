"use client";

import { useEffect, useRef, useState } from "react";

const SAFETY_TIMEOUT_MS = 5000;

function isPlainLeftClick(event: MouseEvent) {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

function getNavigationTarget(event: MouseEvent) {
  const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!(anchor instanceof HTMLAnchorElement)) return null;
  if (anchor.hasAttribute("download")) return null;
  if (anchor.target && anchor.target !== "_self") return null;
  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin) return null;
  if (url.pathname === window.location.pathname && url.search === window.location.search) {
    return null;
  }
  return url;
}

export function NavigationProgress() {
  const [pending, setPending] = useState(false);
  const startedHrefRef = useRef("");
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!isPlainLeftClick(event)) return;
      if (getNavigationTarget(event) === null) return;
      startedHrefRef.current = window.location.href;
      setPending(true);
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
      timeoutRef.current = window.setTimeout(() => {
        timeoutRef.current = null;
        setPending(false);
      }, SAFETY_TIMEOUT_MS);
    };
    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (!pending) return;
    let frame = 0;
    const check = () => {
      if (window.location.href !== startedHrefRef.current) {
        setPending(false);
        return;
      }
      frame = requestAnimationFrame(check);
    };
    frame = requestAnimationFrame(check);
    return () => cancelAnimationFrame(frame);
  }, [pending]);

  if (!pending) return null;

  return (
    <div className="navigation-progress" aria-hidden="true">
      <div className="navigation-progress-bar" />
    </div>
  );
}
