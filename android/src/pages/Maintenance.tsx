import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import entrance from "@/assets/maintenance/entrance.mp4.asset.json";
import { maintenanceDisplay, type MaintenanceStatus } from "@/lib/maintenance";

const copy = {
  en: { title: "Getting ready for our next big entrance", intro: "Valorform is undergoing maintenance. Thank you for your patience.", progress: "Maintenance progress", pending: "Waiting for a confirmed progress update", ready: "Estimated reopening", unknown: "A reopening time has not been confirmed yet.", note: "Progress reflects reported work, not video playback. Reopening times are estimates and may change.", pause: "Pause video", play: "Play video", contact: "Contact Valorform" },
  de: { title: "Wir bereiten unseren nächsten großen Auftritt vor", intro: "Valorform wird gerade gewartet. Vielen Dank für Ihre Geduld.", progress: "Wartungsfortschritt", pending: "Wir warten auf eine bestätigte Fortschrittsmeldung", ready: "Voraussichtliche Wiedereröffnung", unknown: "Ein Zeitpunkt wurde noch nicht bestätigt.", note: "Der Fortschritt basiert auf gemeldeten Arbeiten, nicht auf dem Video. Zeitangaben sind Schätzungen und können sich ändern.", pause: "Video pausieren", play: "Video abspielen", contact: "Valorform kontaktieren" },
  pl: { title: "Przygotowujemy się do wielkiego powrotu", intro: "W Valorform trwają prace konserwacyjne. Dziękujemy za cierpliwość.", progress: "Postęp prac", pending: "Czekamy na potwierdzoną aktualizację postępu", ready: "Przewidywane ponowne otwarcie", unknown: "Termin nie został jeszcze potwierdzony.", note: "Postęp odzwierciedla zgłoszone prace, nie odtwarzanie filmu. Podane terminy są szacunkowe i mogą się zmienić.", pause: "Wstrzymaj film", play: "Odtwórz film", contact: "Kontakt z Valorform" },
  nl: { title: "We bereiden onze volgende grote entree voor", intro: "Valorform wordt onderhouden. Bedankt voor je geduld.", progress: "Voortgang van het onderhoud", pending: "We wachten op een bevestigde voortgangsupdate", ready: "Verwachte heropening", unknown: "Er is nog geen tijdstip bevestigd.", note: "De voortgang toont gemeld werk, niet de videoweergave. Openingstijden zijn schattingen en kunnen veranderen.", pause: "Video pauzeren", play: "Video afspelen", contact: "Neem contact op met Valorform" },
};

export default function Maintenance({ status = null }: { status?: MaintenanceStatus | null }) {
  const { i18n } = useTranslation();
  const lang = i18n.language.slice(0, 2) as keyof typeof copy;
  const text = copy[lang] || copy.en;
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState(Date.now);
  const display = maintenanceDisplay(status, now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 10_000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      void video.current?.play().catch(() => setPlaying(false));
    }
  }, []);
  return <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-10">
    <Helmet><title>Valorform — {text.progress}</title><meta name="robots" content="noindex, nofollow" /></Helmet>
    <section className="w-full max-w-3xl space-y-6 text-center">
      <p className="text-primary font-semibold tracking-widest uppercase">Valorform</p>
      <h1 className="text-3xl sm:text-4xl font-bold leading-tight">{text.title}</h1>
      <p className="text-muted-foreground">{text.intro}</p>
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <video ref={video} src={entrance.url} muted loop playsInline preload="metadata" className="w-full aspect-video object-contain" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} aria-label="Valorform" />
      </div>
      <button className="rounded-lg border border-border px-4 py-2 focus-visible:ring-2 focus-visible:ring-primary" onClick={() => { if (playing) video.current?.pause(); else void video.current?.play().catch(() => setPlaying(false)); }}>{playing ? text.pause : text.play}</button>
      <div className="rounded-2xl border border-border bg-card p-6 text-left space-y-3" aria-live="polite">
        <div className="flex justify-between gap-4 font-semibold"><span>{text.progress}</span>{display.percent !== null && <span>{display.percent}%</span>}</div>
        {display.percent !== null ? <progress aria-label={text.progress} value={display.percent} max={100} className="w-full accent-primary" /> : <p className="text-muted-foreground">{text.pending}</p>}
        <p>{display.expectedReadyAt !== null ? <>{text.ready}: <time dateTime={new Date(display.expectedReadyAt).toISOString()}>{new Intl.DateTimeFormat(lang, { dateStyle: "medium", timeStyle: "short", timeZoneName: undefined }).format(display.expectedReadyAt)} ({Intl.DateTimeFormat().resolvedOptions().timeZone})</time></> : text.unknown}</p>
        <p className="text-sm text-muted-foreground">{text.note}</p>
      </div>
      <a className="inline-block text-primary underline underline-offset-4" href="mailto:inquiry@valorform.com">{text.contact}</a>
    </section>
  </main>;
}