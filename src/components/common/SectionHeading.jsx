import Reveal from "./Reveal";

export default function SectionHeading({ title, className = "" }) {
  return (
    <Reveal className={className}>
      <h2 className="display section-heading">{title}</h2>
    </Reveal>
  );
}
