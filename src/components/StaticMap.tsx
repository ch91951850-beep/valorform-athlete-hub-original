import { useState } from "react";
import { useTranslation } from "react-i18next";
import mapImage from "@/assets/studio-map.webp";

const MAP_URL =
  "https://www.openstreetmap.org/export/embed.html?bbox=11.7269%2C48.1270%2C11.7469%2C48.1370&layer=mapnik&marker=48.13205%2C11.73691";

/**
 * Location map that contacts no outside service on page load: a still image
 * first, and the interactive OpenStreetMap only after the visitor asks for it.
 */
export function StaticMap({ height = 180, className = "" }: { height?: number; className?: string }) {
  const { t } = useTranslation();
  const [live, setLive] = useState(false);
  if (live) {
    return (
      <iframe
        title={t("contactPage.mapAria")}
        src={MAP_URL}
        width="100%"
        height={height}
        className={className}
        style={{ border: 0, borderRadius: "0.5rem" }}
        referrerPolicy="no-referrer"
      />
    );
  }
  return (
    <div className={`relative overflow-hidden rounded-lg ${className}`} style={{ height }}>
      <img
        src={mapImage}
        alt={t("contactPage.mapAria")}
        width={800}
        height={400}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
      />
      <button
        type="button"
        onClick={() => setLive(true)}
        className="absolute left-1/2 bottom-3 -translate-x-1/2 whitespace-nowrap rounded-md bg-background px-3 py-2 text-sm font-semibold text-foreground border border-border shadow hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {t("contactPage.mapLoad")}
      </button>
      <span className="absolute right-1 top-1 rounded bg-white/85 px-1 text-[10px] leading-4 text-black">© OpenStreetMap</span>
    </div>
  );
}

export default StaticMap;
