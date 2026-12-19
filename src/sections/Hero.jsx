import { useRef, useState, useEffect } from "react";
import { ArrowDown, MapPin, Sparkles } from "lucide-react";
import { useGSAP, gsap } from "../animations/gsapConfig";
import useReducedMotion from "../hooks/useReducedMotion";
import { personalInfo } from "../data/personalInfo";
import Button from "../components/common/Button";
import InteractivePhone from "../components/projects/InteractivePhone";
import ScrollIndicator from "../components/ui/ScrollIndicator";
import { scrollToTarget } from "../animations/smoothScroll";

function RoleTicker({ roles, ready, reduced }) {
  const inner = useRef(null);
  const list = [...roles, roles[0]];
  const step = 100 / list.length;

  useGSAP(
    () => {
      if (!ready || reduced) return;
      const tl = gsap.timeline({ repeat: -1, delay: 1.2 });
      roles.forEach((_, i) => {
        tl.to(inner.current, { yPercent: -(i + 1) * step, duration: 0.8, ease: "power4.inOut" }, i === 0 ? 0 : "+=1.6");
      });
      tl.set(inner.current, { yPercent: 0 }, "+=1.6");
    },
    { scope: inner, dependencies: [ready, reduced] }
  );

  return (
    <span className="block h-[1.15em] overflow-hidden text-lime" aria-hidden="true">
      <span ref={inner} className="block will-change-transform">
        {list.map((r, i) => (
          <span key={i} className="block h-[1.15em] whitespace-nowrap leading-[1.15]">{r}</span>
        ))}
      </span>
    </span>
  );
}

export default function Hero({ ready, onSelectProject }) {
  const root = useRef(null);
  const reduced = useReducedMotion();
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () =>
      setTime(
        new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: personalInfo.timeZone }).format(new Date())
      );
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  useGSAP(
    () => {
      if (!ready || reduced) return;
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.from("[data-hero-line]", {
        yPercent: 105,
        z: -45,
        rotationX: -16,
        transformPerspective: 1000,
        transformOrigin: "50% 100%",
        duration: 1.3,
        stagger: 0.14,
      })
        .from("[data-hero-bar]", { scaleX: 0, duration: 1.2, ease: "power3.inOut" }, "-=0.9")
        .from("[data-hero-fade]", { autoAlpha: 0, y: 24, duration: 0.9, stagger: 0.1 }, "-=0.8");
      gsap.to("[data-hero-name]", {
        xPercent: -6,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
    },
    { scope: root, dependencies: [ready, reduced] }
  );

  const lineCls = "block overflow-hidden pb-[0.06em]";

  return (
    <section id="hero" ref={root} className="hero-section flex min-h-svh flex-col justify-center pb-12 pt-28">
      <div className="container-x">
        <div className="hero-grid">
          <div className="hero-copy">
            <div data-hero-fade className="hero-meta">
              <span className="hero-status"><i aria-hidden="true" />{personalInfo.status}</span>
              <span className="hero-location"><MapPin size={14} aria-hidden="true" />{personalInfo.location} <span aria-hidden="true">· {time}</span></span>
            </div>

            <p data-hero-fade className="hero-eyebrow"><Sparkles size={14} aria-hidden="true" /> Mobile experiences, thoughtfully built</p>
            <h1 data-hero-name className="display hero-name">
              <span className="sr-only">{personalInfo.name}</span>
              <span aria-hidden="true" className={lineCls}>
                <span data-hero-line className="block">{personalInfo.firstName}</span>
              </span>
              <span aria-hidden="true" className={`${lineCls} outline-text`}>
                <span data-hero-line className="block">{personalInfo.lastName}</span>
              </span>
            </h1>

            <div data-hero-bar className="hero-rule" aria-hidden="true" />

            <div className="hero-summary">
              <div data-hero-fade className="hero-role font-display uppercase">
                <span className="sr-only">{personalInfo.roles.join(", ")}. </span>
                <RoleTicker roles={personalInfo.roles} ready={ready} reduced={reduced} />
              </div>
              <p data-hero-fade className="m-0 max-w-md text-base leading-relaxed text-mute sm:text-lg">{personalInfo.intro}</p>
            </div>
            <div data-hero-fade className="hero-actions">
              <Button href="#work" variant="lime" onClick={(e) => { e.preventDefault(); scrollToTarget("#work"); }}>
                Explore my work <ArrowDown size={16} aria-hidden="true" />
              </Button>
              <Button href="#contact" onClick={(e) => { e.preventDefault(); scrollToTarget("#contact"); }}>
                Let&apos;s connect
              </Button>
              <span className="hero-stack">Flutter <span>·</span> Dart <span>·</span> Firebase</span>
            </div>
          </div>

          <div data-hero-fade className="hero-art">
            <div className="hero-orbit hero-orbit--one" aria-hidden="true" />
            <div className="hero-orbit hero-orbit--two" aria-hidden="true" />
            <div className="hero-float hero-float--top"><span className="hero-float-icon">✦</span><span><strong>Built for real life</strong><small>From idea to app</small></span></div>
            <InteractivePhone onSelectProject={onSelectProject} />
            <div className="hero-float hero-float--bottom"><span className="hero-live-dot" /><span><strong>Crafted with care</strong><small>Flutter · Dart · Firebase</small></span></div>
          </div>
        </div>

        <div data-hero-fade className="hero-bottomline">
          <ScrollIndicator className="hero-scroll" />
          <span>DESIGN · BUILD · SHIP</span>
          <span>01 / 07</span>
        </div>
      </div>
    </section>
  );
}
