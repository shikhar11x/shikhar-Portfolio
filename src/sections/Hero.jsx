import { useRef, useState, useEffect } from "react";
import { ArrowDown, MapPin, Sparkles } from "lucide-react";
import useReducedMotion from "../hooks/useReducedMotion";
import useInViewport from "../hooks/useInViewport";
import { motionDurationMs } from "../animations/motionTokens";
import { personalInfo } from "../data/personalInfo";
import Button from "../components/common/Button";
import Section from "../components/common/Section";
import Reveal from "../components/common/Reveal";
import InteractivePhone from "../components/projects/InteractivePhone";
import ScrollIndicator from "../components/ui/ScrollIndicator";
import { scrollToTarget } from "../animations/smoothScroll";

function RoleTicker({ roles, ready, reduced, visible }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!ready || reduced || !visible || roles.length < 2) return undefined;
    const interval = motionDurationMs("--dur-ticker");
    if (!Number.isFinite(interval) || interval <= 0) {
      throw new Error("The --dur-ticker design token must be a positive CSS time.");
    }
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % roles.length);
    }, interval);
    return () => window.clearInterval(timer);
  }, [ready, reduced, visible, roles]);

  return (
    <span className="block h-[1.15em] overflow-hidden text-accent" aria-hidden="true">
      <span
        className="role-ticker-inner block"
        style={{ "--role-index": index, "--role-count": roles.length }}
      >
        {roles.map((r, i) => (
          <span key={i} className="block h-[1.15em] whitespace-nowrap leading-[1.15]">{r}</span>
        ))}
      </span>
    </span>
  );
}

export default function Hero({ ready, onSelectProject }) {
  const root = useRef(null);
  const reduced = useReducedMotion();
  const visible = useInViewport(root);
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

  return (
    <Section id="hero" ref={root} border={false} className="hero-section flex min-h-svh flex-col justify-center pb-12 pt-28">
        <div className="hero-grid">
          <Reveal className="hero-copy">
            <div className="hero-meta">
              <span className="hero-status"><i aria-hidden="true" />{personalInfo.status}</span>
              <span className="hero-location"><MapPin size={14} aria-hidden="true" />{personalInfo.location} <span aria-hidden="true">· {time}</span></span>
            </div>

            <p className="hero-eyebrow"><Sparkles size={14} aria-hidden="true" /> Mobile experiences, thoughtfully built</p>
            <h1 className="display hero-name">
              <span className="sr-only">{personalInfo.name}</span>
              <span aria-hidden="true" className="block">
                <span className="block">{personalInfo.firstName}</span>
              </span>
              <span aria-hidden="true" className="block">
                <span className="block">{personalInfo.lastName}</span>
              </span>
            </h1>

            <div className="hero-rule" aria-hidden="true" />

            <div className="hero-summary">
              <div className="hero-role font-display uppercase">
                <span className="sr-only">{personalInfo.roles.join(", ")}. </span>
                <RoleTicker roles={personalInfo.roles} ready={ready} reduced={reduced} visible={visible} />
              </div>
              <p className="m-0 max-w-md text-base leading-relaxed text-mute sm:text-lg">{personalInfo.intro}</p>
            </div>
            <div className="hero-actions">
              <Button href="#work" variant="primary" onClick={(e) => { e.preventDefault(); scrollToTarget("#work"); }}>
                Explore my work <ArrowDown size={16} aria-hidden="true" />
              </Button>
              <Button href="#contact" onClick={(e) => { e.preventDefault(); scrollToTarget("#contact"); }}>
                Let&apos;s connect
              </Button>
              <span className="hero-stack">Flutter <span>·</span> Dart <span>·</span> Firebase</span>
            </div>
          </Reveal>

          <Reveal className="hero-art">
            <div className="hero-orbit hero-orbit--one" aria-hidden="true" />
            <div className="hero-orbit hero-orbit--two" aria-hidden="true" />
            <div className="hero-float hero-float--top"><span className="hero-float-icon">✦</span><span><strong>Built for real life</strong><small>From idea to app</small></span></div>
            <InteractivePhone onSelectProject={onSelectProject} />
            <div className="hero-float hero-float--bottom"><span className="hero-live-dot" /><span><strong>Crafted with care</strong><small>Flutter · Dart · Firebase</small></span></div>
          </Reveal>
        </div>

        <Reveal className="hero-bottomline">
          <ScrollIndicator className="hero-scroll" />
          <span>DESIGN · BUILD · SHIP</span>
          <span>01 / 07</span>
        </Reveal>
    </Section>
  );
}
