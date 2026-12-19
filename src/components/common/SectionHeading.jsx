import AnimatedText from "./AnimatedText";

export default function SectionHeading({ title, className = "" }) {
  return (
    <AnimatedText
      as="h2"
      text={title}
      scroll
      className={`display text-[clamp(2.5rem,9vw,8rem)] ${className}`}
    />
  );
}
