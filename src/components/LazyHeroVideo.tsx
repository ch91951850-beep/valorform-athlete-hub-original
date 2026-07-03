import { useEffect, useRef, useState } from "react";
const heroVideo = "/__l5e/assets-v1/f5d9ec42-fd40-463d-8d47-892266db4415/hero-bg.mp4";

/**
 * Hero background video that loads only after the page is idle
 * AND the visitor can afford it. Until then a static poster image
 * is shown — preserving the LCP win from the image-only hero while
 * still bringing the video back for visitors who can afford it.
 *
 * Skipped entirely on:
 *  - mobile / narrow viewports (< 1024px) — protects mobile LCP/TBT
 *  - reduced-motion users
 *  - Save-Data / 2G / slow connections
 *  - devices with < 4 CPU cores or < 4GB device memory (heuristic)
 * Also fails silent on network errors (no console noise).
 */
export function LazyHeroVideo({ poster }: { poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [show, setShow] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.innerWidth < 1024) return; // desktop-only
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    // @ts-expect-error: non-standard connection API
    const conn = navigator.connection;
    const slow =
      conn?.saveData ||
      ["slow-2g", "2g", "3g"].includes(conn?.effectiveType ?? "");
    // @ts-expect-error: non-standard
    const lowMem = (navigator.deviceMemory && navigator.deviceMemory < 4);
    const lowCPU = (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4);
    if (reduce || slow || lowMem || lowCPU) return;

    const start = () => setShow(true);
    const idle = (window as any).requestIdleCallback
      ? (window as any).requestIdleCallback(start, { timeout: 3500 })
      : window.setTimeout(start, 2500);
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
      {show && !failed && (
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
          onError={() => setFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover z-0 transition-opacity duration-700 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </>
  );
}

export default LazyHeroVideo;
