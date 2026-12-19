import { ArrowUp, ArrowUpRight } from "lucide-react";
import { navigation } from "../../data/navigation";
import { personalInfo } from "../../data/personalInfo";
import { scrollToTarget } from "../../animations/smoothScroll";

const socialLinks = [
  { label: "Website", href: personalInfo.website },
  { label: "LinkedIn", href: personalInfo.linkedin },
  { label: "GitHub", href: personalInfo.github },
].filter((link) => link.href);

function scrollLink(event, href) {
  event.preventDefault();
  scrollToTarget(href);
}

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container-x">
        <div className="site-footer-main">
          <a
            className="site-footer-brand"
            href="#hero"
            onClick={(event) => scrollLink(event, "#hero")}
          >
            <strong>{personalInfo.name}</strong>
            <span>Flutter developer · {personalInfo.location}</span>
          </a>

          <nav className="site-footer-nav" aria-label="Footer navigation">
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(event) => scrollLink(event, item.href)}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="site-footer-bottom">
          <span className="site-footer-copyright">
            © {new Date().getFullYear()} {personalInfo.name}
          </span>
          <nav className="site-footer-socials" aria-label="Social profiles">
            {socialLinks.map(({ label, href }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer">
                {label} <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            ))}
          </nav>
          <a
            className="site-footer-top"
            href="#hero"
            onClick={(event) => scrollLink(event, "#hero")}
          >
            <ArrowUp size={14} aria-hidden="true" />
            <span>Back to top</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
