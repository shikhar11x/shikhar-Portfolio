import { skills } from "../data/skills";
import SectionHeading from "../components/common/SectionHeading";
import Section from "../components/common/Section";
import Reveal from "../components/common/Reveal";
import ListRow from "../components/common/ListRow";

export default function Skills() {
  return (
    <Section id="skills">
      <SectionHeading title="Skills" className="mb-12" />
      <div className="skill-list border-t border-line">
        {skills.map(({ group, items }, index) => (
          <Reveal
            as={ListRow}
            key={group}
            element="div"
            interactive
            staggerIndex={index}
            className="skill-row grid gap-3 border-b border-line py-6 md:grid-cols-[0.5fr_1.5fr] md:gap-8"
          >
            <h3 className="m-0 text-base font-medium text-mute">{group}</h3>
            <ul className="m-0 flex list-none flex-wrap gap-x-3 gap-y-1 p-0 font-display skills-items uppercase leading-[1.15]">
              {items.map((item, i) => (
                <li key={item} className="skill-item">
                  {item}
                  {i < items.length - 1 && <span className="ml-3 text-line" aria-hidden="true">/</span>}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
