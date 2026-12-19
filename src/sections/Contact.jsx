import { useEffect, useRef, useState } from "react";
import { personalInfo } from "../data/personalInfo";
import Button from "../components/common/Button";
import { Copy } from "lucide-react";
import Section from "../components/common/Section";
import Reveal from "../components/common/Reveal";

const line = "block overflow-hidden pb-[0.08em]";

export default function Contact() {
  const toastTimer = useRef(0);
  const [copyStatus, setCopyStatus] = useState("");
  const { email, website, linkedin, github, resume } = personalInfo;

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const noLinks = !email && !website && !linkedin && !github && !resume;
  const showCopyStatus = (message) => {
    setCopyStatus(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setCopyStatus(""), 2400);
  };
  const copyEmail = async () => {
    if (!navigator.clipboard?.writeText) {
      showCopyStatus("Clipboard access is unavailable. Use the email button instead.");
      return;
    }

    try {
      await navigator.clipboard.writeText(email);
      showCopyStatus("Email copied.");
    } catch {
      showCopyStatus("Could not copy the email. Use the email button instead.");
    }
  };

  return (
    <Section id="contact" className="contact-section pb-10">
      <Reveal>
        <h2 className="display contact-heading m-0 mb-12 leading-[0.86]">
          <span className="sr-only">Have a good idea? Let&apos;s build it.</span>
          <span aria-hidden="true" className={line}><span className="block">Have a good idea?</span></span>
          <span aria-hidden="true" className={`${line} text-accent`}><span className="block">Let&apos;s build it.</span></span>
        </h2>
      </Reveal>

        <div className="flex flex-wrap items-center gap-4">
          {email && <Reveal className="reveal--inline"><Button href={`mailto:${email}`} variant="primary" icon>{email}</Button></Reveal>}
          {website && <Reveal className="reveal--inline"><Button href={website} icon>Website</Button></Reveal>}
          {linkedin && <Reveal className="reveal--inline"><Button href={linkedin} icon>LinkedIn</Button></Reveal>}
          {github && <Reveal className="reveal--inline"><Button href={github} icon>GitHub</Button></Reveal>}
          {resume && <Reveal className="reveal--inline"><Button href={resume} target="_blank" rel="noopener noreferrer">Resume</Button></Reveal>}
          {email && (
            <Reveal className="reveal--inline">
              <Button onClick={copyEmail}>
              <Copy size={17} aria-hidden="true" /> Copy email
              </Button>
            </Reveal>
          )}
        </div>
        {copyStatus && <p className="email-toast" role="status" aria-live="polite">{copyStatus}</p>}
        {noLinks && <p className="mt-6 text-mute">Add your email and profile links in src/data/personalInfo.js.</p>}
    </Section>
  );
}
