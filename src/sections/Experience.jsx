import { experience } from "../data/experience";
import { achievements } from "../data/achievements";
import SectionHeading from "../components/common/SectionHeading";
import Section from "../components/common/Section";
import Reveal from "../components/common/Reveal";
import ListRow from "../components/common/ListRow";
import Card from "../components/common/Card";

export default function Experience() {
  return (
    <Section id="experience">
      <SectionHeading title="Experience" className="mb-12" />
      <div className="experience-list border-t border-line">
        {experience.map((e, index) => (
          <Reveal
            as={ListRow}
            key={e.title}
            element="article"
            interactive
            staggerIndex={index}
            className="experience-row grid gap-3 border-b border-line py-8 md:grid-cols-[0.5fr_1.5fr] md:gap-8"
          >
            <time className="text-mute">{e.when}</time>
            <div>
              <h3 className="display experience-title mb-2 leading-[0.95]">{e.title}</h3>
              <p className="m-0 text-accent">{e.org}</p>
              {e.text && <p className="mb-0 mt-3 max-w-2xl text-mute">{e.text}</p>}
              {e.bullets && (
                <ul className="mb-0 mt-4 max-w-3xl list-disc space-y-2 pl-5 text-mute marker:text-accent">
                  {e.bullets.map((b) => <li key={b}>{b}</li>)}
                </ul>
              )}
            </div>
          </Reveal>
        ))}
      </div>
      {achievements.length > 0 && (
        <div className="experience-highlights">
          <h3 className="display">Achievements &amp; testimonials</h3>
          <div className="experience-highlights-grid">
            {achievements.map((item, index) => (
              <Reveal as={Card} key={item.id ?? item.title ?? item.quote} interactive staggerIndex={index}>
                {item.title && <h4>{item.title}</h4>}
                {item.description && <p>{item.description}</p>}
                {item.quote && <blockquote>{item.quote}</blockquote>}
                {item.source && <small>{item.source}</small>}
              </Reveal>
            ))}
          </div>
        </div>
      )}
    </Section>
  );
}
