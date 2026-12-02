"use client";

import { useEffect, useRef } from "react";

type FrameSequenceProps = {
  /** Folders of numbered frames (000.webp, 001.webp, …): large for big/retina screens, small for phones. */
  large: string;
  small: string;
  count: number;
  /**
   * Frame range for each step of the scene, e.g. [[0, 6], [6, 22], …]. Scroll progress is split into
   * equal parts, one per step, and each part plays its own range, so every step gets the same
   * scroll distance however long its part of the video is.
   */
  segments: [number, number][];
  /** Text alternative for the image (the scene's text carries the content, so usually ""). */
  alt?: string;
};

const frameUrl = (folder: string, i: number) => `${folder}/${String(i).padStart(3, "0")}.webp`;

/**
 * Scroll-scrubbed video, drawn frame by frame on a canvas. Listens to the "scene-progress" events
 * of the enclosing ScrollScene. The first frame is a normal image, so something shows before
 * the frames load; with reduced motion the canvas is hidden by CSS and nothing is downloaded.
 */
export function FrameSequence({ large, small, count, segments, alt = "" }: FrameSequenceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const scene = canvas?.closest(".scroll-scene");
    if (!canvas || !scene || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Size the canvas to its box and pick the frame set that suits it.
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const box = canvas.getBoundingClientRect();
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    const folder = canvas.width > 900 ? large : small;

    const frames: (HTMLImageElement | null)[] = Array(count).fill(null);
    let target = 0;
    let drawn = -1;

    const draw = () => {
      // Nearest loaded frame at or before the target (falls forward if none is loaded yet).
      let i = target;
      while (i > 0 && !frames[i]) i--;
      if (!frames[i]) i = frames.findIndex(Boolean);
      if (i < 0 || i === drawn) return;
      ctx.drawImage(frames[i]!, 0, 0, canvas.width, canvas.height);
      drawn = i;
      canvas.dataset.frame = String(i);
    };

    const onProgress = (e: Event) => {
      const p = (e as CustomEvent<number>).detail;
      const n = segments.length;
      const k = Math.min(n - 1, Math.floor(p * n));
      const local = Math.min(1, p * n - k);
      const [from, to] = segments[k];
      target = Math.round(from + local * (to - from));
      draw();
    };
    scene.addEventListener("scene-progress", onProgress);

    // Load every frame in order, a few at a time.
    let cancelled = false;
    let next = 0;
    const loadNext = () => {
      if (cancelled || next >= count) return;
      const i = next++;
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (cancelled) return;
        frames[i] = img;
        if (Math.abs(i - target) <= 2 || drawn === -1) draw();
        loadNext();
      };
      img.onerror = loadNext;
      img.src = frameUrl(folder, i);
    };
    for (let c = 0; c < 6; c++) loadNext();

    return () => {
      cancelled = true;
      scene.removeEventListener("scene-progress", onProgress);
    };
  }, [large, small, count, segments]);

  return (
    <div className="relative aspect-[4/3] w-full">
      {/* First frame as a plain image: shows instantly and stays under the canvas. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- must be the exact frame the canvas draws over */}
      <img
        src={frameUrl(small, 0)}
        srcSet={`${frameUrl(small, 0)} 800w, ${frameUrl(large, 0)} 1200w`}
        sizes="(min-width: 1024px) 58vw, 100vw"
        alt={alt}
        fetchPriority="high"
        className="absolute inset-0 size-full"
      />
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full" />
    </div>
  );
}
