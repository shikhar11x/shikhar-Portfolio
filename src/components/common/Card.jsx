import { forwardRef } from "react";

const Card = forwardRef(function Card(
  { as, element, interactive = false, className = "", children, ...rest },
  ref
) {
  const Element = element ?? as ?? "article";

  return (
    <Element
      ref={ref}
      className={`card ${interactive ? "card--interactive" : ""} ${className}`}
      {...rest}
    >
      {children}
    </Element>
  );
});

export default Card;
