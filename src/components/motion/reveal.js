"use client";

import * as m from "framer-motion/m";

// Fades content in once, when it scrolls into view.
export function Reveal({ children, delay = 0, className }) {
  return (
    <m.div
      data-reveal
      className={className}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay }}
    >
      {children}
    </m.div>
  );
}
