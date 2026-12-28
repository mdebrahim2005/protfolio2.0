"use client";

import { useAnimationFrame, useInView, useReducedMotion } from "framer-motion";
import { useRef, useState } from "react";
import { AnimatedText } from "@/components/motion/animated-text";
import { cn } from "@/lib/cn";

// Front to back, like the layers: color and distance from the middle.
const cards = [
  { color: "bg-cream text-ink", depth: "115px" },
  { color: "bg-copper text-ink", depth: "-20px" },
  { color: "bg-brick text-cream", depth: "-150px" },
];

const limit = (value) => Math.max(-1, Math.min(1, value));

// The cards turn towards the mouse. The card under it comes forward, and the text beside
// the cards tells what is in that layer. On a phone a tap does the same.
export function LayerCards({ layers }) {
  const [active, setActive] = useState(null);
  const areaRef = useRef(null);
  const stackRef = useRef(null);
  const mouse = useRef(null); // Position on the screen, or null when it is elsewhere.
  const turn = useRef({ x: 0, y: 0 });
  const isInView = useInView(areaRef);
  const isStill = useReducedMotion();

  useAnimationFrame((time, delta) => {
    if (!isInView || isStill) return;
    const stack = stackRef.current;
    // Without a mouse the cards sway a little by themselves.
    const target = { x: Math.sin(time / 2600) * 0.25, y: Math.cos(time / 3100) * 0.2 };

    if (mouse.current) {
      const { x, y } = mouse.current;
      const box = stack.parentElement.getBoundingClientRect();
      target.x = limit(((x - box.left) / box.width) * 2 - 1);
      target.y = limit(((y - box.top) / box.height) * 2 - 1);
      // The cards move under a mouse that stands still, so look again which one it is on.
      const card = document.elementFromPoint(x, y)?.closest("[data-layer]");
      if (card) setActive(Number(card.dataset.layer));
    }

    const step = 1 - Math.exp(-delta / 170);
    turn.current.x += (target.x - turn.current.x) * step;
    turn.current.y += (target.y - turn.current.y) * step;
    stack.style.transform = `rotateX(${52 - turn.current.y * 17}deg) rotateZ(${-34 + turn.current.x * 24}deg)`;
  });

  function handleMove(event) {
    if (event.pointerType !== "mouse") return;
    mouse.current = { x: event.clientX, y: event.clientY };
    const card = event.target.closest("[data-layer]");
    if (!card) return;
    setActive(Number(card.dataset.layer));
    // The light on the card follows the mouse.
    card.style.setProperty("--light-x", `${event.nativeEvent.offsetX}px`);
    card.style.setProperty("--light-y", `${event.nativeEvent.offsetY}px`);
  }

  function handleLeave(event) {
    if (event.pointerType !== "mouse") return;
    mouse.current = null;
    setActive(null);
  }

  return (
    <div
      ref={areaRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="grid items-center gap-6 lg:grid-cols-[1fr_1.15fr] lg:gap-16"
    >
      {/* All texts share one place, so nothing jumps when another one is shown. */}
      <div className="grid *:col-start-1 *:row-start-1">
        <div className={cn("self-center", active !== null && "invisible")}>
          <h2 id="stack-heading" className="text-heading">
            <AnimatedText text="What a website is made of" />
          </h2>
          <p className="mt-4 max-w-lg text-lead text-muted">
            The page you see, the server behind it and the database below. Choose a card to look inside.
          </p>
        </div>
        {layers.map((layer, index) => (
          <div key={layer.title} className={cn("self-center", active !== index && "invisible")}>
            <h3 className="text-heading">{layer.title}</h3>
            <p className="mt-4 max-w-lg text-lead text-muted">{layer.text}</p>
            <dl className="mt-5 border-t border-border">
              {layer.skills.map((skill) => (
                <div key={skill.name} className="flex justify-between gap-6 border-b border-border py-2.5">
                  <dt className="font-medium">{skill.name}</dt>
                  <dd className="text-right text-muted">{skill.level}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      <div className="relative h-80 perspective-[1300px] max-sm:[zoom:0.8] sm:h-[31rem]">
        {/* Only the cards catch the mouse: this flat layer would cover the ones behind it. */}
        <div
          ref={stackRef}
          className="pointer-events-none absolute inset-0 [transform:rotateX(52deg)_rotateZ(-34deg)] transform-3d"
        >
          {layers.map((layer, index) => (
            <button
              key={layer.title}
              type="button"
              data-layer={index}
              aria-pressed={active === index}
              onClick={() => setActive(index)}
              onFocus={(event) => event.target.matches(":focus-visible") && setActive(index)}
              style={{ transform: `translateZ(${cards[index].depth}) translateX(${active === index ? "-9%" : "0"})` }}
              className={cn(
                "group pointer-events-auto absolute top-[21%] left-[17%] h-[58%] w-[66%] cursor-pointer overflow-hidden rounded-card shadow-[-22px_34px_50px_rgb(0_0_0/0.45)] transition-[transform,filter] duration-500 ease-out motion-reduce:transition-none",
                cards[index].color,
                active !== null && active !== index && "brightness-65",
              )}
            >
              {index === 0 && (
                <span aria-hidden="true" className="absolute top-6 left-6 grid w-3/5 gap-3">
                  <span className="h-3 rounded-full bg-ink" />
                  <span className="h-3 w-2/3 rounded-full bg-ink" />
                  <span className="mt-1 h-7 w-1/2 rounded-full bg-primary" />
                </span>
              )}
              <span className="absolute bottom-4 left-6 text-title font-medium">
                {layer.skills[0]?.name ?? layer.title}
              </span>
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(circle_at_var(--light-x,50%)_var(--light-y,0),rgb(255_255_255/0.4),transparent_45%)] opacity-0 transition-opacity duration-300 group-aria-pressed:opacity-100"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
