import { Download, ExternalLink, FileText } from "lucide-react";
import Section from "../components/common/Section";
import Reveal from "../components/common/Reveal";
import Button from "../components/common/Button";
import Card from "../components/common/Card";

export default function Resume() {
  const resumeUrl = "/ShikharBajpai-Resume.pdf";

  return (
    <Section id="resume" className="resume-section" contentClassName="resume-grid">
        <Reveal className="resume-heading">
          <p className="resume-eyebrow">My CV</p>
          <h2 className="display">My CV, at a glance.</h2>
          <p className="resume-description">
            Preview, open, or download my CV.
          </p>
        </Reveal>

        <Reveal className="resume-preview-wrap" staggerIndex={1}>
          <Card className="resume-preview" interactive aria-label="Resume preview">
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
          </Card>
        </Reveal>

        <Reveal className="resume-copy" staggerIndex={2}>
          <h3>Flutter Developer CV</h3>
          <p>Skills, projects, experience, and education in one concise document.</p>
          <div className="resume-actions">
            <Button variant="primary" href={resumeUrl} download="ShikharBajpai-Resume.pdf">
              <Download size={17} /> Download CV
            </Button>
            <Button href={resumeUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={17} /> Open full CV
            </Button>
          </div>
          <small>Opens the actual PDF resume file.</small>
        </Reveal>
    </Section>
  );
}
