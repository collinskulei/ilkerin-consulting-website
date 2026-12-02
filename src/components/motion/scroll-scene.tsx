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
  /**
   * Step positions (0–1 of the pinned distance). When the visitor stops scrolling inside the scene,
   * the page eases on to the next step in the direction they were going, so each scroll reveals
   * one step. Past the last step (or above the first) scrolling is left alone.
   */
  snapPoints?: number[];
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
export function ScrollScene({
  height,
  tracks,
  className,
  stickyClassName,
  children,
  headerOverlay,
  snapPoints = [],
}: ScrollSceneProps) {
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
      // Other scene parts (e.g. FrameSequence) follow the same progress.
      root.dispatchEvent(new CustomEvent("scene-progress", { detail: progress }));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Step settling. Runs when scrolling stops ("scrollend", or a short pause where unsupported).
    let settledAt = window.scrollY;
    let idle = 0;
    const settle = () => {
      const y = window.scrollY;
      const top = root.getBoundingClientRect().top + y;
      const distance = root.offsetHeight - window.innerHeight;
      const points = snapPoints.map((p) => Math.round(top + p * distance));
      const delta = y - settledAt;
      const near = points.find((p) => Math.abs(p - y) <= 4);
      let target: number | undefined;
      if (near === undefined && Math.abs(delta) > 4) {
        target = delta > 0 ? points.find((p) => p > y) : [...points].reverse().find((p) => p < y);
      }
      // Only inside the pinned range, so the rest of the page scrolls normally.
      if (target !== undefined && y > top - 4 && y < top + distance) {
        window.scrollTo({ top: target, behavior: "smooth" });
        settledAt = target;
      } else {
        settledAt = y;
      }
    };
    const onScrollEnd = () => settle();
    const onScrollIdle = () => {
      clearTimeout(idle);
      idle = window.setTimeout(settle, 140);
    };
    const hasScrollEnd = "onscrollend" in window;
    if (snapPoints.length) {
      if (hasScrollEnd) window.addEventListener("scrollend", onScrollEnd);
      else window.addEventListener("scroll", onScrollIdle, { passive: true });
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("scroll", onScrollIdle);
      clearTimeout(idle);
      cancelAnimationFrame(frame);
      for (const a of animations) a.cancel();
    };
  }, [tracks, snapPoints]);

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
