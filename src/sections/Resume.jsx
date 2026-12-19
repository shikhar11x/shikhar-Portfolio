import { useRef } from "react";
import { useGSAP, gsap } from "../animations/gsapConfig";
import useReducedMotion from "../hooks/useReducedMotion";
import { Download, ExternalLink, FileText } from "lucide-react";

export default function Resume() {
  const root = useRef(null);
  const reduced = useReducedMotion();
  const resumeUrl = "/ShikharBajpai-Resume.pdf";

  useGSAP(
    () => {
      if (reduced) return;
      gsap.from("[data-resume-reveal]", {
        autoAlpha: 0,
        y: 28,
        z: -32,
        rotationX: -9,
        rotationY: 2,
        transformPerspective: 1000,
        transformOrigin: "50% 80%",
        duration: 0.85,
        stagger: 0.09,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 72%", once: true },
      });
    },
    { scope: root, dependencies: [reduced] }
  );

  return (
    <section id="resume" ref={root} className="resume-section section border-t border-line">
      <div className="container-x resume-grid">
        <div data-resume-reveal className="resume-heading">
          <p className="resume-eyebrow">My CV</p>
          <h2 className="display">My CV, right here<br />in the portfolio.</h2>
          <p className="resume-description">
            Read it here, open the full-screen version, or download the PDF to send with every application.
          </p>
        </div>

        <div data-resume-reveal className="resume-preview-wrap">
          <div className="resume-preview" aria-label="Resume preview">
            <div className="resume-paper-bar">
              <span><FileText size={15} /> ShikharBajpai-Resume.pdf</span>
              <small>PDF · PREVIEW</small>
            </div>
            <div
              className="resume-pdf-preview"
              role="region"
              aria-label="Scrollable resume preview"
              tabIndex={0}
            >
              <img src="/resume-preview.png" alt="Preview of Shikhar Bajpai's resume PDF" />
            </div>
          </div>
        </div>

        <div data-resume-reveal className="resume-copy">
          <h3>Flutter Developer — CV + Portfolio in one file</h3>
          <p>One focused document covering what I do, how I build, and the work that represents me.</p>
          <ul>
            <li><b>Highlight strip</b> · Mobile apps · Flutter · Firebase</li>
            <li><b>Professional summary</b> · Core development skills</li>
            <li><b>Work experience</b> · Academic and internship experience</li>
            <li><b>Portfolio</b> · Selected projects and live applications</li>
            <li><b>Education</b> · B.Tech, Computer Science, 2027</li>
          </ul>
          <div className="resume-actions">
            <a className="btn btn-lime" href={resumeUrl} download="ShikharBajpai-Resume.pdf">
              <Download size={17} /> Download CV
            </a>
            <a className="btn" href={resumeUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={17} /> Open full CV
            </a>
          </div>
          <small>Opens the actual PDF resume file.</small>
        </div>
      </div>
    </section>
  );
}
