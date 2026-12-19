import { useRef, useState } from "react";
import { useGSAP, gsap } from "../../animations/gsapConfig";
import useReducedMotion from "../../hooks/useReducedMotion";
import { personalInfo } from "../../data/personalInfo";
import useTouchDevice from "../../hooks/useTouchDevice";
import { motionDurationMs, motionEase } from "../../animations/motionTokens";

/** Runs once on first load: counter, then the panel lifts away and the hero begins. */
export default function PageLoader({ onDone }) {
  const root = useRef(null);
  const countRef = useRef(null);
  const [gone, setGone] = useState(false);
  const reduced = useReducedMotion();
  const touchDevice = useTouchDevice();

  useGSAP(
    () => {
      const html = document.documentElement;
      const finish = () => {
        html.classList.remove("is-loading");
        setGone(true);
      };
      if (reduced || touchDevice) {
        finish();
        onDone();
        return undefined;
      }
      html.classList.add("is-loading");
      const n = { v: 0 };
      const ease = motionEase();
      const tl = gsap.timeline();
      tl.to(n, {
        v: 100,
        duration: motionDurationMs("--dur-loader") / 1000,
        ease,
        onUpdate: () => {
          if (countRef.current) countRef.current.textContent = Math.round(n.v);
        },
      })
        .add(() => onDone(), `+=${motionDurationMs("--dur-fast") / 1000}`)
        .to(root.current, { yPercent: -100, duration: motionDurationMs("--dur-loader-exit") / 1000, ease, onComplete: finish }, "<");
      return () => html.classList.remove("is-loading");
    },
    { scope: root, dependencies: [reduced, touchDevice] }
  );

  if (gone) return null;
  return (
    <div
      ref={root}
      data-page-loader
      aria-hidden="true"
      className="page-loader fixed inset-0 z-[100] flex items-end justify-between bg-bg px-5 pb-6 sm:px-10"
    >
      <span className="display page-loader-type">{personalInfo.name}</span>
      <span className="display page-loader-type text-accent tabular-nums">
        <span ref={countRef}>0</span>
      </span>
    </div>
  );
}
