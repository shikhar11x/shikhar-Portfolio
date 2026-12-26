import { BriefcaseBusiness, Code2, ExternalLink } from "lucide-react";
import Card from "../components/common/Card";
import Reveal from "../components/common/Reveal";
import Section from "../components/common/Section";
import SectionHeading from "../components/common/SectionHeading";
import { personalInfo } from "../data/personalInfo";

const quickLinks = [
  {
    title: "Coinly",
    detail: "AI-powered finance app",
    href: personalInfo.landingPages.coinly,
    icon: ExternalLink,
  },
  {
    title: "BookMyGroom",
    detail: "Salon discovery and booking",
    href: personalInfo.landingPages.bookMyGroom,
    icon: ExternalLink,
  },
];

const profileLinks = [
  {
    title: "GitHub",
    detail: "Code and open-source work",
    href: personalInfo.github,
    icon: Code2,
  },
  {
    title: "LinkedIn",
    detail: "Experience and professional profile",
    href: personalInfo.linkedin,
    icon: BriefcaseBusiness,
  },
].filter((link) => link.href);

export default function QuickLinks() {
  return (
    <Section id="quick-links" className="quick-links-section">
      <Reveal className="quick-links-heading">
        <p className="quick-links-eyebrow">Find everything quickly</p>
        <SectionHeading title="Quick Links" />
      </Reveal>

      <div className="quick-link-previews">
        {quickLinks.map(({ title, detail, href }, index) => (
          <Reveal key={title} staggerIndex={index + 1}>
            <Card
              element="article"
              interactive
              className="quick-link-preview-card"
            >
              <div className="quick-link-preview-bar">
                <span className="quick-link-preview-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="quick-link-preview-address">{new URL(href).host}</span>
                <span className="quick-link-live"><i /> Live</span>
              </div>
              <iframe
                className="quick-link-preview-frame"
                src={href}
                title={`${title} live landing page preview`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <a
                className="quick-link-preview-footer"
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${title} live landing page`}
              >
                <span>
                  <strong>{title}</strong>
                  <small>{detail}</small>
                </span>
                <ExternalLink size={17} aria-hidden="true" />
              </a>
            </Card>
          </Reveal>
        ))}
      </div>

      <div className="quick-link-profiles">
        {profileLinks.map(({ title, detail, href, icon: Icon }, index) => (
          <Reveal key={title} staggerIndex={index + 3}>
            <Card
              element="a"
              interactive
              className="quick-link-card"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${title}`}
            >
              <span className="quick-link-icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <span className="quick-link-copy">
                <strong>{title}</strong>
                <small>{detail}</small>
              </span>
              <ExternalLink className="quick-link-arrow" size={17} aria-hidden="true" />
            </Card>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
