"use client";

import { useEffect } from "react";
import Lenis from "lenis";

export function SmoothScroll() {
  useEffect(() => {
    // Native momentum is better on touch screens and cheaper on low-end phones.
    if (window.matchMedia("(hover: none), (pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.09, anchors: true, autoRaf: true, autoToggle: true });
    return () => lenis.destroy();
  }, []);
  return null;
}
