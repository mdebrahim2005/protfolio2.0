"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

// Resolves when the page has loaded and the browser has a free moment.
function pageIsIdle() {
  return new Promise((resolve) => {
    const whenFree = () => (window.requestIdleCallback ? requestIdleCallback(resolve, { timeout: 2000 }) : setTimeout(resolve, 200));
    if (document.readyState === "complete") whenFree();
    else window.addEventListener("load", whenFree, { once: true });
  });
}

// Holds the 3D scene in view while the text scrolls over it. three.js is loaded after
// the page is readable; `children` is what visitors see until then, or without WebGL.
export function SceneCanvas({ photo, children }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let scene;
    let isCancelled = false;

    pageIsIdle()
      .then(() => !isCancelled && import("./site-scene"))
      .then((module) => {
        if (isCancelled) return;
        scene = module.createSiteScene({
          canvas: canvasRef.current,
          track: stageRef.current.parentElement,
          photo,
          onReady: () => setIsReady(true),
          onTooSlow: () => {
            scene.dispose();
            scene = null;
            setIsReady(false);
          },
        });
      })
      // No WebGL on this device, or only a slow imitation without a graphics chip: the portrait simply stays.
      .catch((error) => console.warn("The 3D scene is not shown:", error.message));

    return () => {
      isCancelled = true;
      scene?.dispose();
      setIsReady(false);
    };
  }, [photo]);

  return (
    <div ref={stageRef} className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden">
      <div className={cn("absolute inset-0 transition-opacity duration-700", isReady && "opacity-0")}>{children}</div>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn("absolute inset-0 size-full transition-opacity duration-700", !isReady && "opacity-0")}
      />
    </div>
  );
}
