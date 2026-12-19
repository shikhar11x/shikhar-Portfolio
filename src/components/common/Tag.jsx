export default function Tag({ as: Element = "span", variant = "default", className = "", children, ...rest }) {
  return (
    <Element className={`tag tag--${variant} ${className}`} {...rest}>
      {children}
    </Element>
  );
}
