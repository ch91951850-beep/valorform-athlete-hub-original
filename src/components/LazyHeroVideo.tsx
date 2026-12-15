import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import heroBg from "@/assets/hero-bg.webp";
import heroBgMobile from "@/assets/hero-bg-mobile.webp";
import heroMp4 from "@/assets/video/hero-loop.mp4.asset.json";
import heroWebm from "@/assets/video/hero-loop.webm.asset.json";

/** True when the visitor may get the background video: wide screen, motion allowed, no data saving. */
export function heroVideoAllowed(win: Window = window): boolean {
  if (win.innerWidth < 1024) return false;
  if (win.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
  const conn = (win.navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (conn?.saveData) return false;
  if (["slow-2g", "2g", "3g"].includes(conn?.effectiveType ?? "")) return false;
  return true;
}

/**
 * Hero background: the responsive poster (mobile/desktop WebP) is the LCP element.
 * The short silent loop is added only after the page has loaded, on screens of
 * 1024px and wider, and never for reduced-motion or Save-Data visitors.
 */
export function LazyHeroVideo() {
  const { t } = useTranslation();
  const ref = useRef<HTMLVideoElement>(null);
  const [show, setShow] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !heroVideoAllowed()) return;
    let timer: number | undefined;
    const start = () => {
      timer = window.setTimeout(() => setShow(true), 1200);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!show) return;
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    video.play().catch(() => setPaused(true));
  }, [show]);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => setPaused(false)).catch(() => setPaused(true));
    } else {
      video.pause();
      setPaused(true);
    }
  };

  return (
    <>
      <picture>
        <source media="(max-width: 767px)" srcSet={heroBgMobile} type="image/webp" />
        <source srcSet={heroBg} type="image/webp" />
        <img
          src={heroBg}
          alt={t("auditSeo.athleteAlt")}
          {...{ fetchpriority: "high" }}
          decoding="sync"
          width={1600}
          height={900}
          className="absolute inset-0 w-full h-full object-cover z-0"
        />
      </picture>
      {show && !failed && (
        <>
          <video
            ref={ref}
            poster={heroBg}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            tabIndex={-1}
            data-testid="hero-video"
            onLoadedData={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`absolute inset-0 w-full h-full object-cover z-0 transition-opacity duration-700 ${
              loaded ? "opacity-100" : "opacity-0"
            }`}
          >
            <source src={heroWebm.url} type="video/webm" />
            <source src={heroMp4.url} type="video/mp4" />
          </video>
          <button
            type="button"
            onClick={toggle}
            aria-pressed={paused}
            aria-label={paused ? t("hero.playVideo") : t("hero.pauseVideo")}
            className="absolute bottom-4 right-4 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full bg-background/80 text-foreground border border-border hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {paused ? <Play className="h-5 w-5" aria-hidden="true" /> : <Pause className="h-5 w-5" aria-hidden="true" />}
          </button>
        </>
      )}
    </>
  );
}

export default LazyHeroVideo;
