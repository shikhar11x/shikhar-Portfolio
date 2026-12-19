import { ArrowUpRight } from "lucide-react";

const variants = {
  primary: "btn--primary",
  secondary: "btn--secondary",
  ghost: "btn--ghost",
};

/** Link or button with shared interaction and focus styles. */
export default function Button({
  href,
  variant = "secondary",
  children,
  icon = false,
  className = "",
  onClick,
  ...rest
}) {
  const external = typeof href === "string" && /^https?:\/\//.test(href);
  const Element = href ? "a" : "button";
  const cls = `btn ${variants[variant] ?? variants.secondary} ${className}`;

  return (
    <Element
      {...(href ? { href } : { type: rest.type ?? "button" })}
      className={cls}
      onClick={onClick}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
    >
      {children}
      {icon && <ArrowUpRight size={18} aria-hidden="true" />}
    </Element>
  );
}
