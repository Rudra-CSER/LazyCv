import { useEffect, useRef, useState } from "react";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/** Counts smoothly from the last shown value up (or down) to `value`. */
export function useCountUp(value, duration = 1000) {
  const target = Number(value) || 0;
  const skip = prefersReducedMotion();
  const [shown, setShown] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    if (skip) return undefined;
    const start = performance.now();
    const a = from.current;
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const v = Math.round(a + (target - a) * (1 - Math.pow(1 - t, 4)));
      from.current = v;
      setShown(v);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, skip]);

  return skip ? target : shown;
}

/** [ref, inView]: inView turns true once the element scrolls into view, and stays true. */
export function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inView, threshold]);
  return [ref, inView];
}

/** True once the page has scrolled past `offset` pixels. */
export function useScrolled(offset = 4) {
  const [scrolled, setScrolled] = useState(() => typeof window !== "undefined" && window.scrollY > offset);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > offset);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [offset]);
  return scrolled;
}

/** [sentinelRef, stuck]: put the sentinel right above a sticky element; stuck is true while it is pinned. */
export function useStuck(topOffset = 60) {
  const ref = useRef(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting), { rootMargin: `-${topOffset + 1}px 0px 0px 0px`, threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [topOffset]);
  return [ref, stuck];
}
