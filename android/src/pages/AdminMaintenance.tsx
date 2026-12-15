import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { loadBackend } from "@/lib/backend";
import { maintenanceQueryKey, useMaintenance } from "@/hooks/useMaintenance";

const translations = {
 en: { title: "Website maintenance", back: "Admin dashboard", on: "Maintenance is on", off: "Maintenance is off", start: "Turn maintenance on", stop: "Turn maintenance off", ready: "Estimated reopening (your local time)", save: "Save reopening estimate", clear: "Clear estimate", note: "The estimate does not reopen the site automatically. Turn maintenance off when the site is ready. Visitors see your video, not a simulated percentage. Changes reach open pages within about 30 seconds.", saved: "Maintenance settings saved", error: "Settings could not be saved. Please try again.", loading: "Loading maintenance settings…", unavailable: "Maintenance settings are unavailable. Please retry.", retry: "Retry", invalid: "Choose a future reopening time.", preview: "Preview maintenance screen" },
 de: { title: "Website-Wartung", back: "Admin-Dashboard", on: "Wartung ist eingeschaltet", off: "Wartung ist ausgeschaltet", start: "Wartung einschalten", stop: "Wartung ausschalten", ready: "Voraussichtliche Wiedereröffnung (Ihre Ortszeit)", save: "Zeitangabe speichern", clear: "Zeitangabe löschen", note: "Die Zeitangabe öffnet die Website nicht automatisch. Schalten Sie die Wartung aus, sobald die Website bereit ist. Besucher sehen Ihr Video, keinen simulierten Prozentsatz. Offene Seiten übernehmen Änderungen nach etwa 30 Sekunden.", saved: "Wartungseinstellungen gespeichert", error: "Speichern fehlgeschlagen. Bitte erneut versuchen.", loading: "Wartungseinstellungen werden geladen…", unavailable: "Wartungseinstellungen sind nicht verfügbar.", retry: "Erneut versuchen", invalid: "Wählen Sie einen zukünftigen Zeitpunkt.", preview: "Wartungsseite ansehen" },
 pl: { title: "Konserwacja strony", back: "Panel administratora", on: "Konserwacja jest włączona", off: "Konserwacja jest wyłączona", start: "Włącz konserwację", stop: "Wyłącz konserwację", ready: "Przewidywane otwarcie (czas lokalny)", save: "Zapisz przewidywany termin", clear: "Usuń termin", note: "Termin nie otwiera strony automatycznie. Wyłącz konserwację, gdy strona będzie gotowa. Odwiedzający zobaczą film, a nie symulowany procent. Otwarte strony odświeżają status co około 30 sekund.", saved: "Ustawienia zapisane", error: "Nie udało się zapisać. Spróbuj ponownie.", loading: "Wczytywanie ustawień…", unavailable: "Ustawienia są niedostępne.", retry: "Spróbuj ponownie", invalid: "Wybierz przyszły termin otwarcia.", preview: "Podgląd strony konserwacji" },
 nl: { title: "Websiteonderhoud", back: "Beheerdersdashboard", on: "Onderhoud staat aan", off: "Onderhoud staat uit", start: "Onderhoud inschakelen", stop: "Onderhoud uitschakelen", ready: "Verwachte heropening (jouw lokale tijd)", save: "Verwacht tijdstip opslaan", clear: "Tijdstip wissen", note: "Het tijdstip heropent de website niet automatisch. Schakel onderhoud uit wanneer de website klaar is. Bezoekers zien je video, geen gesimuleerd percentage. Open pagina’s controleren de status ongeveer elke 30 seconden.", saved: "Instellingen opgeslagen", error: "Opslaan is mislukt. Probeer het opnieuw.", loading: "Instellingen laden…", unavailable: "Instellingen zijn niet beschikbaar.", retry: "Opnieuw proberen", invalid: "Kies een toekomstig tijdstip.", preview: "Onderhoudspagina bekijken" },
};

export default function AdminMaintenance() {
 const { i18n } = useTranslation();
 const text = translations[i18n.language.slice(0,2) as keyof typeof translations] || translations.en;
 const { data, isPending, error, refetch } = useMaintenance();
 const client = useQueryClient();
 const [date, setDate] = useState("");
 const [message, setMessage] = useState("");
 const mutation = useMutation({
  mutationFn: async (update: { enabled?: boolean; expected_ready_at?: string | null }) => {
   const backend = await loadBackend();
   const { data: rows, error } = await backend.from("site_maintenance").update(update).eq("id", 1).select("id");
   if (error || rows?.length !== 1) throw new Error("Maintenance update refused");
  },
  onSuccess: async () => { await client.invalidateQueries({ queryKey: maintenanceQueryKey }); setMessage(text.saved); },
  onError: () => setMessage(text.error),
 });
 const saveEstimate = () => {
  const parsed = Date.parse(date);
  if (!Number.isFinite(parsed) || parsed <= Date.now()) { setMessage(text.invalid); return; }
  setMessage(""); mutation.mutate({ expected_ready_at: new Date(parsed).toISOString() });
 };
 return <main id="main-content" className="min-h-screen bg-background text-foreground px-4 py-12">
  <div className="max-w-xl mx-auto space-y-6">
   <Link to="/admin" className="text-primary underline">{text.back}</Link>
   <h1 className="text-3xl font-bold">{text.title}</h1>
   {isPending ? <p>{text.loading}</p> : error ? <div><p>{text.unavailable}</p><button onClick={() => void refetch()}>{text.retry}</button></div> : data && <>
    <p className="font-semibold" role="status">{data.enabled ? text.on : text.off}</p>
    <button className="bg-primary text-primary-foreground rounded-lg px-4 py-3 disabled:opacity-50" disabled={mutation.isPending} onClick={() => { setMessage(""); mutation.mutate({ enabled: !data.enabled }); }}>{data.enabled ? text.stop : text.start}</button>
    <div className="space-y-3 rounded-xl border border-border p-5">
     <label htmlFor="reopening-time" className="block">{text.ready}</label>
     <input id="reopening-time" type="datetime-local" value={date} onChange={e => setDate(e.target.value)} className="w-full rounded border border-border bg-background px-3 py-2" />
     {data.expectedReadyAt && <p><time dateTime={data.expectedReadyAt}>{new Date(data.expectedReadyAt).toLocaleString(i18n.language)}</time></p>}
     <div className="flex flex-wrap gap-3"><button className="rounded border border-border px-3 py-2" disabled={mutation.isPending} onClick={saveEstimate}>{text.save}</button><button className="rounded border border-border px-3 py-2" disabled={mutation.isPending} onClick={() => { setMessage(""); mutation.mutate({ expected_ready_at: null }); }}>{text.clear}</button></div>
    </div>
    <p className="text-muted-foreground">{text.note}</p>
    <Link to="/maintenance" className="text-primary underline">{text.preview}</Link>
   </>}
   {message && <p role="status">{message}</p>}
  </div>
 </main>;
}
