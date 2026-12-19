import { useEffect, useState } from "react";
import { Mail } from "lucide-react";
import { navigation } from "../../data/navigation";
import { personalInfo } from "../../data/personalInfo";
import { scrollToTarget, stopScroll, startScroll } from "../../animations/smoothScroll";
import profileImage from "../../../favicon.png";

export default function Navbar({ ready }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = navigation.map((n) => document.querySelector(n.href)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    stopScroll();
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      startScroll();
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    // let Lenis restart before scrolling
    requestAnimationFrame(() => scrollToTarget(href));
  };

  return (
    <header
      className={`site-header fixed inset-x-0 top-0 z-[60] ${ready ? "is-ready" : ""}`}
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
    >
      {/* blur lives on its own layer: backdrop-filter on the header would trap the fixed mobile menu */}
      <div
        aria-hidden="true"
        className={`site-header-backdrop absolute inset-0 -z-10 bg-bg/85 backdrop-blur-md ${scrolled || open ? "opacity-100" : "opacity-0"}`}
      />
      <nav
        aria-label="Primary"
        className={`nav-shell flex h-14 items-center justify-between ${open ? "menu-open" : ""}`}
        style={open ? { backdropFilter: "none", WebkitBackdropFilter: "none" } : undefined}
      >
        <a href="#hero" onClick={(e) => go(e, "#hero")} aria-label={`${personalInfo.name}, back to top`} className="nav-brand">
          <img src={profileImage} alt="" width="36" height="36" />
          <span>{personalInfo.name}</span>
        </a>

        <ul
          id="site-menu"
          className={`menu-panel fixed inset-x-0 top-16 bottom-0 flex flex-col justify-end gap-1 bg-bg px-5 pb-12 lg:static lg:flex lg:flex-row lg:gap-8 lg:bg-transparent lg:p-0 ${open ? "open" : ""}`}
          style={{ listStyle: "none", margin: 0 }}
        >
          {navigation.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={(e) => go(e, item.href)}
                aria-current={active === item.href ? "true" : undefined}
                className={`menu-link block whitespace-nowrap py-1 leading-[1.05] no-underline font-display uppercase lg:py-2 lg:font-body lg:text-base lg:normal-case lg:font-medium ${
                  active === item.href ? "text-white" : "text-ink lg:text-mute"
                } hover:text-ice`}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {personalInfo.email && (
          <a
            className="nav-email-action"
            href={`mailto:${personalInfo.email}`}
            aria-label={`Email ${personalInfo.name}`}
            title={`Email ${personalInfo.name}`}
          >
            <Mail size={18} aria-hidden="true" />
          </a>
        )}

        <button
          type="button"
          className="min-h-11 cursor-pointer border-0 bg-transparent px-1 font-bold text-ink lg:hidden"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>
    </header>
  );
}
