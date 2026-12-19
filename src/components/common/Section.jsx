export default function Section({
  id,
  className = "",
  contentClassName = "",
  border = true,
  children,
  ...rest
}) {
  return (
    <section
      id={id}
      className={`section ${border ? "section--bordered" : ""} ${className}`}
      {...rest}
    >
      <div className={`container-x ${contentClassName}`}>{children}</div>
    </section>
  );
}
