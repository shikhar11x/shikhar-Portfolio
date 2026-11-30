import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useGSAP, gsap } from "../../animations/gsapConfig";
import useReducedMotion from "../../hooks/useReducedMotion";
import { personalInfo } from "../../data/personalInfo";
import ProjectCard from "./ProjectCard";

/**
 * Horizontal strip of project panels. Native scroll + snap (no pinning, no scroll hijack),
 * mouse drag on desktop, and prev/next buttons for keyboard users.
 */
export default function ProjectShowcase({ projects }) {
  const wrap = useRef(null);
  const strip = useRef(null);
  const frame = useRef(0);
  const drag = useRef({ down: false, moved: false, x: 0, left: 0 });
  const reduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const element = strip.current;
    if (!element) return undefined;
    const updateProgress = () => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const cards = [...element.querySelectorAll("[data-project-card]")];
        if (!cards.length) return;
        const contentStart = element.getBoundingClientRect().left + Number.parseFloat(getComputedStyle(element).paddingLeft);
        const closest = cards.reduce((best, card, index) => {
          const distance = Math.abs(card.getBoundingClientRect().left - contentStart);
          return distance < best.distance ? { index, distance } : best;
        }, { index: 0, distance: Number.POSITIVE_INFINITY });
        setActiveIndex((current) => current === closest.index ? current : closest.index);
        element.style.setProperty("--scroll-progress", `${(closest.index + 1) / cards.length * 100}%`);
      });
    };
    updateProgress();
    element.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      cancelAnimationFrame(frame.current);
      element.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [projects.length]);

  useGSAP(
    () => {
      if (reduced) return;
      gsap.from("[data-panel]", {
        x: 140,
        autoAlpha: 0,
        duration: 1,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: { trigger: strip.current, start: "top 85%", once: true },
      });
    },
    { scope: wrap, dependencies: [reduced] }
  );

  const nudge = (dir) => {
    const cards = strip.current.querySelectorAll("[data-project-card]");
    const nextIndex = Math.max(0, Math.min(cards.length - 1, activeIndex + dir));
    const targetLeft = cards[nextIndex].getBoundingClientRect().left
      - strip.current.getBoundingClientRect().left
      + strip.current.scrollLeft
      - Number.parseFloat(getComputedStyle(strip.current).paddingLeft);
    strip.current.scrollTo({
      left: targetLeft,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  const onDown = (e) => {
    if (e.pointerType !== "mouse" || e.target.closest("a")) return;
    const s = strip.current;
    drag.current = { down: true, moved: false, x: e.clientX, left: s.scrollLeft };
    s.classList.remove("snap-x");
    s.classList.add("cursor-grabbing");
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d.down) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 4) d.moved = true;
    strip.current.scrollLeft = d.left - dx;
  };
  const onUp = () => {
    if (!drag.current.down) return;
    drag.current.down = false;
    strip.current.classList.add("snap-x");
    strip.current.classList.remove("cursor-grabbing");
  };

  return (
    <div ref={wrap}>
      <div
        ref={strip}
        tabIndex={0}
        role="region"
        aria-label="Projects, scroll sideways"
        className="h-scroll snap-x snap-mandatory flex cursor-grab select-none gap-5 overflow-x-auto pb-4"
        style={{ paddingInline: "var(--gutter)", scrollPaddingInline: "var(--gutter)" }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={onUp}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = false;
          }
        }}
      >
        {projects.map((p, index) => (
          <ProjectCard key={p.id} project={p} active={index === activeIndex} />
        ))}
        {personalInfo.github && (
          <a
            data-panel
            href={personalInfo.github}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex h-[min(78vh,560px)] w-[min(70vw,380px)] shrink-0 snap-start flex-col justify-end border border-line p-8 no-underline transition-colors hover:border-lime hover:bg-lime hover:text-bg"
          >
            <span className="display text-[clamp(2.4rem,5vw,3.6rem)]">More on GitHub</span>
            <span className="mt-2 text-mute group-hover:text-bg">More projects and experiments.</span>
          </a>
        )}
      </div>

      <div className="container-x projects-controls">
        <div className="projects-progress-wrap">
          <div
            className="projects-progress"
            role="progressbar"
            aria-label="Project carousel position"
            aria-valuemin={1}
            aria-valuemax={projects.length}
            aria-valuenow={activeIndex + 1}
          >
            <span />
          </div>
          <span className="projects-count"><strong>{String(activeIndex + 1).padStart(2, "0")}</strong> / {String(projects.length).padStart(2, "0")}</span>
          <span className="projects-hint">Drag, swipe or use the arrows</span>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => nudge(-1)} disabled={activeIndex === 0} aria-label="Previous project" className="projects-arrow">
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => nudge(1)} disabled={activeIndex === projects.length - 1} aria-label="Next project" className="projects-arrow">
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
