import { forwardRef } from "react";

const ListRow = forwardRef(function ListRow(
  { element: Element = "div", interactive = false, className = "", children, ...rest },
  ref
) {
  return (
    <Element
      ref={ref}
      className={`list-row ${interactive ? "list-row--interactive" : ""} ${className}`}
      {...rest}
    >
      {children}
    </Element>
  );
});

export default ListRow;
