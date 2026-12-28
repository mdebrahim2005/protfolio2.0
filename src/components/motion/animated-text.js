"use client";

import { useInView } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/cn";

// A heading whose letters turn into place one after another when it scrolls into view.
// Screen readers and search engines get the plain text. CSS does the moving (`letter-in`
// in globals.css), so a heading at the top of a page starts before JavaScript has loaded:
// use `immediate` for that.
export function AnimatedText({ text, immediate = false }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.6 });
  const words = text.split(" ");
  // The whole text takes at most about a second, however long it is.
  const pause = Math.min(35, 900 / text.length);

  return (
    <span ref={ref}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wordIndex) => {
          const before = words.slice(0, wordIndex).join(" ").length;
          return (
            <span key={wordIndex}>
              {/* Letters of one word stay on one line. */}
              <span className="inline-block whitespace-nowrap">
                {[...word].map((letter, index) => (
                  <span
                    key={index}
                    data-letter
                    className={cn("inline-block origin-bottom", !immediate && !isInView && "[animation-play-state:paused]!")}
                    style={{ animationDelay: `${Math.round((before + index) * pause)}ms` }}
                  >
                    {letter}
                  </span>
                ))}
              </span>{" "}
            </span>
          );
        })}
      </span>
    </span>
  );
}
