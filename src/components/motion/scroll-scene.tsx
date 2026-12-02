"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Keyframes for one animated element; each keyframe's `offset` is the scroll progress (0–1). */
export type SceneTrack = { selector: string; keyframes: Keyframe[] };

type ScrollSceneProps = {
  /** Total scroll length of the scene, e.g. "260vh". The content stays pinned for (height − 100vh). */
  height: string;
  tracks: SceneTrack[];
  className?: string;
  /** Classes for the pinned, full-screen layer. */
  stickyClassName?: string;
  children: ReactNode;
  /** Marks the scene as the page hero, so the transparent header sits over it. */
  headerOverlay?: boolean;
};

/**
 * Scroll-scrubbed scene: the content is pinned while you scroll through the section, and every
 * track's animation is played exactly as far as the scroll position (forwards and backwards).
 *
 * Built on the Web Animations API: each track becomes a paused animation whose currentTime follows
 * scroll progress, so only transform and opacity change and the browser composites them.
 * With reduced motion (or without JavaScript) CSS lays the scene out as a normal static section
 * (globals.css, "Scroll scenes") and no animations are created.
 */
export function ScrollScene({ height, tracks, className, stickyClassName, children, headerOverlay }: ScrollSceneProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const DURATION = 1000;
    const animations = tracks.flatMap(({ selector, keyframes }) =>
      [...root.querySelectorAll(selector)].map((el) => {
        // Hold the first and last states to the ends of the scroll range. Without explicit keyframes
        // at 0 and 1, the browser would animate back to the element's CSS style.
        const first = keyframes[0];
        const last = keyframes[keyframes.length - 1];
        const frames = [
          ...(first.offset != null && first.offset > 0 ? [{ ...first, offset: 0, easing: "linear" }] : []),
          ...keyframes,
          ...(last.offset != null && last.offset < 1 ? [{ ...last, offset: 1 }] : []),
        ];
        const a = el.animate(frames, { duration: DURATION, fill: "both", easing: "linear" });
        a.pause();
        return a;
      }),
    );

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = root.getBoundingClientRect();
      const distance = rect.height - window.innerHeight;
      const progress = distance > 0 ? Math.min(1, Math.max(0, -rect.top / distance)) : 0;
      for (const a of animations) a.currentTime = progress * DURATION;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
      for (const a of animations) a.cancel();
    };
  }, [tracks]);

  return (
    <section
      ref={ref}
      data-header-overlay={headerOverlay ? "" : undefined}
      className={cn("scroll-scene relative", className)}
      style={{ height }}
    >
      <div className={cn("scroll-scene-sticky sticky top-0 h-svh overflow-hidden", stickyClassName)}>{children}</div>
    </section>
  );
}
