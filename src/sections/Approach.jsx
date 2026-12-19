import { approach } from "../data/approach";
import SectionHeading from "../components/common/SectionHeading";
import Section from "../components/common/Section";
import Reveal from "../components/common/Reveal";
import ListRow from "../components/common/ListRow";

export default function Approach() {
  return (
    <Section id="approach">
      <SectionHeading title="How I work" className="mb-12" />
      <ol className="approach-list m-0 border-t border-line p-0">
        {approach.map((step, i) => (
          <Reveal
            as={ListRow}
            key={step.title}
            element="li"
            interactive
            staggerIndex={i}
            className="approach-row grid grid-cols-[3.5rem_1fr] gap-4 border-b border-line py-6 md:grid-cols-[6rem_1fr_1.2fr] md:items-baseline"
          >
            <span className="font-display text-2xl text-accent tabular-nums">{String(i + 1).padStart(2, "0")}</span>
            <strong className="display approach-title font-normal leading-[1]">{step.title}</strong>
            <span className="col-start-2 text-mute md:col-start-3">{step.text}</span>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}
