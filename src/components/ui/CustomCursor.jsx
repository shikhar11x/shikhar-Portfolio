import { useEffect, useRef } from "react";
import { gsap } from "../../animations/gsapConfig";
import { motionDurationMs, motionEase } from "../../animations/motionTokens";

/** Small lime dot that grows over links and buttons. Only mounts on fine-pointer devices. */
export default function CustomCursor() {
  const dot = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce || !dot.current) return undefined;

    const el = dot.current;
    const duration = motionDurationMs("--dur-base") / 1000;
    const ease = motionEase();
    const x = gsap.quickTo(el, "x", { duration, ease });
    const y = gsap.quickTo(el, "y", { duration, ease });
    const move = (e) => {
      const inNavigation = e.target.closest?.(".nav-shell");
      el.style.opacity = inNavigation ? 0 : 1;
      x(e.clientX);
      y(e.clientY);
    };
    const over = (e) => {
      const inNavigation = e.target.closest(".nav-shell");
      const interactive = e.target.closest("a,button,[data-cursor]");
      if (inNavigation) el.style.opacity = 0;
      gsap.to(el, { scale: inNavigation ? 0 : interactive ? 3.2 : 1, duration, ease });
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      gsap.killTweensOf(el);
    };
  }, []);

  return (
    <div
      ref={dot}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[300] -ml-1.5 -mt-1.5 h-3 w-3 rounded-full bg-white opacity-0 mix-blend-difference"
    />
  );
}
