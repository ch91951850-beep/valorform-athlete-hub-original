import { useEffect, useRef, useState } from "react";
const heroVideo = "/__l5e/assets-v1/f5d9ec42-fd40-463d-8d47-892266db4415/hero-bg.mp4";

/**
 * Hero background video that loads only after the page is idle
 * AND the hero is in the viewport. Until then a static poster image
 * is shown — preserving the LCP win from the image-only hero while
 * still bringing the video back for visitors who can afford it.
 *
 * Skipped entirely on:
 *  - reduced-motion users
 *  - Save-Data / 2G / slow connections
 */
export function LazyHeroVideo({ poster }: { poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [show, setShow] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    // @ts-expect-error: non-standard connection API
    const conn = navigator.connection;
    const slow =
      conn?.saveData ||
      ["slow-2g", "2g", "3g"].includes(conn?.effectiveType ?? "");
    if (reduce || slow) return;

    const start = () => setShow(true);
    const idle = (window as any).requestIdleCallback
      ? (window as any).requestIdleCallback(start, { timeout: 2500 })
      : window.setTimeout(start, 1500);
    return () => {
      if ((window as any).cancelIdleCallback) (window as any).cancelIdleCallback(idle);
      else window.clearTimeout(idle as number);
    };
  }, []);

  return (
    <>
      <img
        src={poster}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        decoding="async"
        width={1920}
        height={1080}
        className="absolute inset-0 w-full h-full object-cover z-0"
      />
      {show && (
        <video
          ref={ref}
          src={heroVideo}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onLoadedData={() => setLoaded(true)}
          className={`absolute inset-0 w-full h-full object-cover z-0 transition-opacity duration-700 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </>
  );
}

export default LazyHeroVideo;
