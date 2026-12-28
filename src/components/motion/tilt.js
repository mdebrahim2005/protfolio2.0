"use client";

import { useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import * as m from "framer-motion/m";
import { useEffect, useRef } from "react";

const spring = { stiffness: 120, damping: 20 };

// A picture that stands up as it scrolls into view, then turns a little towards the
// pointer. The pointer is followed over the whole <article> around it.
export function Tilt({ children, className }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center 60%"] });
  const standing = useTransform(scrollYProgress, [0, 1], [32, 0]);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateY = useSpring(pointerX, spring);
  const lean = useSpring(pointerY, spring);
  const rotateX = useTransform(() => standing.get() + lean.get());

  useEffect(() => {
    const card = ref.current.closest("article");
    if (!card || !window.matchMedia("(pointer: fine)").matches) return;

    function handleMove(event) {
      const box = ref.current.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      pointerX.set(Math.max(-8, Math.min(8, x * 14)));
      pointerY.set(Math.max(-6, Math.min(6, y * -10)));
    }
    function handleLeave() {
      pointerX.set(0);
      pointerY.set(0);
    }

    card.addEventListener("pointermove", handleMove);
    card.addEventListener("pointerleave", handleLeave);
    return () => {
      card.removeEventListener("pointermove", handleMove);
      card.removeEventListener("pointerleave", handleLeave);
    };
  }, [pointerX, pointerY]);

  return (
    <m.div
      ref={ref}
      style={{ rotateX, rotateY, transformPerspective: 1100 }}
      className={`motion-reduce:transform-none! ${className}`}
    >
      {children}
    </m.div>
  );
}
