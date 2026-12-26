"use client";

import * as m from "framer-motion/m";

// Content comes into focus like a camera lens. Used once, for the hero portrait.
export function FocusIn({ children, className }) {
  return (
    <m.div
      data-reveal
      className={className}
      initial={{ filter: "blur(16px)", scale: 1.03 }}
      animate={{ filter: "blur(0px)", scale: 1 }}
      transition={{ duration: 1.1 }}
    >
      {children}
    </m.div>
  );
}
