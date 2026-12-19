import { forwardRef, useEffect, useRef, useState } from "react";
import useReducedMotion from "../../hooks/useReducedMotion";

const Reveal = forwardRef(function Reveal(
  {
    as: Element = "div",
    delay = 0,
    staggerIndex = 0,
    className = "",
    style,
    children,
    ...rest
  },
  forwardedRef
) {
  const localRef = useRef(null);
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = localRef.current;
    if (reduced) {
      setVisible(true);
      return undefined;
    }
    if (!element || !("IntersectionObserver" in window)) {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -10% 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [reduced]);

  const setRef = (element) => {
    localRef.current = element;
    if (typeof forwardedRef === "function") forwardedRef(element);
    else if (forwardedRef) forwardedRef.current = element;
  };

  return (
    <Element
      ref={setRef}
      data-reveal
      className={`reveal ${visible ? "is-visible" : ""} ${className}`}
      style={{
        ...style,
        "--reveal-delay": delay ? `${delay}ms` : undefined,
        "--reveal-index": staggerIndex,
      }}
      {...rest}
    >
      {children}
    </Element>
  );
});

export default Reveal;
