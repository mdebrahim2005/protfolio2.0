"use client";

import { domAnimation, LazyMotion, MotionConfig } from "framer-motion";

// LazyMotion + `m` components ship less JavaScript than the full `motion` component.
// reducedMotion="user" turns off movement for people who ask their device for less.
export function MotionProvider({ children }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig
        reducedMotion="user"
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
