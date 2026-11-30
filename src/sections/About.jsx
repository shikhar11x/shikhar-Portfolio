import { useRef } from "react";
import { useGSAP, gsap } from "../animations/gsapConfig";
import { revealOnScroll } from "../animations/animationHelpers";
import useReducedMotion from "../hooks/useReducedMotion";
import { personalInfo } from "../data/personalInfo";
import SectionHeading from "../components/common/SectionHeading";

export default function About() {
  const root = useRef(null);
  const reduced = useReducedMotion();
  const words = personalInfo.about.statement.split(" ");

  useGSAP(
    () => {
      if (reduced) return;
      // statement lights up word by word as you scroll through it (no pinning)
      gsap.fromTo(
        "[data-scrub]",
        { opacity: 0.18 },
        {
          opacity: 1,
          stagger: 0.12,
          ease: "none",
          scrollTrigger: { trigger: "[data-statement]", start: "top 82%", end: "bottom 50%", scrub: true },
        }
      );
      revealOnScroll("[data-reveal]", { scope: root.current });
    },
    { scope: root, dependencies: [reduced] }
  );

  return (
    <section id="about" ref={root} className="section border-t border-line">
      <div className="container-x">
        <SectionHeading title="About" className="mb-12" />
        <div className="grid gap-12 lg:grid-cols-[1.7fr_1fr]">
          <p data-statement className="display m-0 text-[clamp(2rem,4.6vw,4rem)] leading-[1.02]">
            {words.map((w, i) => (
              <span key={i} data-scrub className="inline-block">{w}{"\u00a0"}</span>
            ))}
          </p>
          <div className="space-y-4 text-mute">
            {personalInfo.about.paragraphs.map((p) => (
              <p key={p} data-reveal className="m-0">{p}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
