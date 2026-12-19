import { personalInfo } from "../data/personalInfo";
import SectionHeading from "../components/common/SectionHeading";
import Section from "../components/common/Section";
import Reveal from "../components/common/Reveal";

export default function About() {
  const words = personalInfo.about.statement.split(" ");

  return (
    <Section id="about">
      <SectionHeading title="About" className="mb-12" />
      <div className="grid gap-12 lg:grid-cols-[1.7fr_1fr]">
        <Reveal as="p" className="display m-0 about-statement">
            {words.map((w, i) => (
              <span key={i} className="inline-block">{w}{"\u00a0"}</span>
            ))}
        </Reveal>
        <div className="space-y-4 text-mute">
          {personalInfo.about.paragraphs.map((p, index) => (
            <Reveal as="p" key={p} staggerIndex={index} className="m-0">
              {p}
            </Reveal>
            ))}
        </div>
      </div>
    </Section>
  );
}
