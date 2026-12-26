"use client";

import { useMotionValue, useSpring, useTransform } from "framer-motion";
import * as m from "framer-motion/m";
import { useEffect } from "react";
import { cn } from "@/lib/cn";

// The out-of-focus lights in the portrait continue outside its frame.
// depth: how far a light moves with the pointer, as near and far lights would.
const lights = [
  { position: "-top-6 -left-8 size-24", color: "border-primary/50 bg-primary/25", depth: 26, drift: 9 },
  { position: "top-1/2 -right-10 size-32", color: "border-primary/40 bg-primary/20", depth: 40, drift: 11 },
  { position: "bottom-24 -left-12 size-16", color: "border-danger/40 bg-danger/20", depth: 18, drift: 8 },
  { position: "-bottom-8 right-10 size-20", color: "border-primary/50 bg-primary/30", depth: 30, drift: 10 },
  { position: "-top-8 right-1/4 size-12", color: "border-control/50 bg-control/25", depth: 12, drift: 7 },
];

function Light({ light, index, pointerX, pointerY }) {
  const x = useTransform(pointerX, (value) => value * light.depth);
  const y = useTransform(pointerY, (value) => value * light.depth);

  return (
    <m.span style={{ x, y }} className={cn("absolute motion-reduce:transform-none!", light.position)}>
      <m.span
        className={cn("block size-full rounded-full border", light.color)}
        initial={{ scale: 0 }}
        animate={{ scale: 1, y: [0, -14, 0] }}
        transition={{
          scale: { duration: 0.8, delay: 0.3 + index * 0.1 },
          y: { duration: light.drift, repeat: Infinity, ease: "easeInOut" },
        }}
      />
    </m.span>
  );
}

export function Bokeh() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const pointerX = useSpring(x, { stiffness: 60, damping: 18 });
  const pointerY = useSpring(y, { stiffness: 60, damping: 18 });

  useEffect(() => {
    // Touch screens have no hovering pointer to follow.
    if (!window.matchMedia("(pointer: fine)").matches) return;

    function handleMove(event) {
      x.set(event.clientX / window.innerWidth - 0.5);
      y.set(event.clientY / window.innerHeight - 0.5);
    }

    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, [x, y]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {lights.map((light, index) => (
        <Light key={light.position} light={light} index={index} pointerX={pointerX} pointerY={pointerY} />
      ))}
    </div>
  );
}
