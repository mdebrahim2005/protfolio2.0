"use client";

import { useScroll } from "framer-motion";
import * as m from "framer-motion/m";
import { useRef } from "react";

// A line that draws itself while the visitor scrolls past:
// top to bottom on phones, left to right from the md size up.
export function ScrollLine({ children }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 60%"] });

  return (
    <div ref={ref} className="relative">
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-0.5 bg-border md:inset-x-0 md:bottom-auto md:h-0.5 md:w-auto"
      >
        <m.div
          style={{ scaleY: scrollYProgress }}
          className="size-full origin-top bg-primary motion-reduce:transform-none! md:hidden"
        />
        <m.div
          style={{ scaleX: scrollYProgress }}
          className="hidden size-full origin-left bg-primary motion-reduce:transform-none! md:block"
        />
      </div>
      {children}
    </div>
  );
}
