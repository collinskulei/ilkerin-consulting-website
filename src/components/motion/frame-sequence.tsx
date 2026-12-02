"use client";

import { useEffect, useRef } from "react";

type FrameSequenceProps = {
  /** Folders of numbered frames (000.webp, 001.webp, …): large for big/retina screens, small for phones. */
  large: string;
  small: string;
  count: number;
  /** Size of the large frames, used for cover-fitting. */
  frameWidth: number;
  frameHeight: number;
  /**
   * Frame range for each step of the scene, e.g. [[0, 6], [6, 22], …]. Scroll progress is split into
   * equal parts, one per step, and each part plays its own range, so every step gets the same
   * scroll distance however long its part of the video is.
   * A step can also be [from, settle, to]: the first half of its scroll plays from → settle and the
   * second half settle → to, so the step's key frame shows at its middle, where scrolling settles.
   */
  segments: ([number, number] | [number, number, number])[];
  /** Horizontal focus when the frame is cropped to cover the box (0 = left, 0.5 = centre, 1 = right). */
  focusX?: number;
  className?: string;
};

const frameUrl = (folder: string, i: number) => `${folder}/${String(i).padStart(3, "0")}.webp`;

/**
 * Scroll-scrubbed video drawn frame by frame on a canvas that covers its box (like a background
 * video). Listens to the "scene-progress" events of the enclosing ScrollScene. The first frame is a
 * normal image underneath, so something shows before the frames load. Decorative: the scene's text
 * carries the content. With reduced motion nothing is downloaded beyond the first frame.
 */
export function FrameSequence({
  large,
  small,
  count,
  frameWidth,
  frameHeight,
  segments,
  focusX = 0.5,
  className,
}: FrameSequenceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const scene = canvas?.closest(".scroll-scene");
    if (!canvas || !scene || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const frames: (HTMLImageElement | null)[] = Array(count).fill(null);
    let target = 0;
    let drawn = -1;

    const draw = () => {
      // Nearest loaded frame at or before the target (falls forward if none is loaded yet).
      let i = target;
      while (i > 0 && !frames[i]) i--;
      if (!frames[i]) i = frames.findIndex(Boolean);
      if (i < 0 || i === drawn) return;
      const img = frames[i]!;
      // Cover: fill the canvas, crop the overflow around the focus point.
      const scale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      ctx.drawImage(img, (canvas.width - w) * focusX, (canvas.height - h) / 2, w, h);
      drawn = i;
      canvas.dataset.frame = String(i);
    };

    // Match the canvas to its box (and again on resize / rotation).
    const fit = () => {
      const box = canvas.getBoundingClientRect();
      canvas.width = Math.round(box.width * dpr);
      canvas.height = Math.round(box.height * dpr);
      drawn = -1;
      draw();
    };
    fit();
    const resize = new ResizeObserver(fit);
    resize.observe(canvas);

    // Frame set: large unless the covered area is small enough for the 800 px frames.
    const needed = Math.max(canvas.width, (canvas.height * frameWidth) / frameHeight);
    const folder = needed > 900 ? large : small;

    const onProgress = (e: Event) => {
      const p = (e as CustomEvent<number>).detail;
      const n = segments.length;
      const k = Math.min(n - 1, Math.floor(p * n));
      const local = Math.min(1, p * n - k);
      const seg = segments[k];
      const [from, settle, to] = seg.length === 3 ? seg : [seg[0], (seg[0] + seg[1]) / 2, seg[1]];
      target = Math.round(local < 0.5 ? from + local * 2 * (settle - from) : settle + (local - 0.5) * 2 * (to - settle));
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
      resize.disconnect();
      scene.removeEventListener("scene-progress", onProgress);
    };
  }, [large, small, count, frameWidth, frameHeight, segments, focusX]);

  return (
    <div aria-hidden className={className}>
      {/* First frame as a plain image: shows instantly and stays under the canvas. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- must be the exact frame the canvas draws over */}
      <img
        src={frameUrl(large, 0)}
        srcSet={`${frameUrl(small, 0)} 800w, ${frameUrl(large, 0)} 1200w`}
        sizes="100vw"
        alt=""
        fetchPriority="high"
        className="absolute inset-0 size-full object-cover"
        style={{ objectPosition: `${focusX * 100}% 50%` }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
    </div>
  );
}
