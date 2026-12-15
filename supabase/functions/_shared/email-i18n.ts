// Shared i18n strings for transactional emails.
// Keep keys ASCII-stable; values are HTML-safe plain text (we escape per-template only for user input).

export type Lang = "en" | "de" | "nl" | "pl";

export function normalizeLang(input: unknown): Lang {
  const s = String(input || "").toLowerCase().slice(0, 2);
  if (s === "de" || s === "nl" || s === "pl") return s;
  return "en";
}

export function dateLocale(lang: Lang): string {
  return { en: "en-GB", de: "de-DE", nl: "nl-NL", pl: "pl-PL" }[lang];
}

// Session type labels (booking emails)
export const sessionTypeLabels: Record<Lang, Record<string, string>> = {
  en: {
    evaluation: "Performance Assessment",
    fat_analysis: "Fat Analysis",
    full_body_weight: "Full Body Weight",
    gym_training: "Gym Training",
    nutrition: "Nutrition Consultation",
    psychology: "Psychology Session",
    performance_diagnostic: "Performance Diagnostic",
    football_training: "Football Training",
    lactate_test: "Lactate Test",
    vo2_max: "VO2 Max Test",
  },
  de: {
    evaluation: "Leistungsbewertung",
    fat_analysis: "Fettanalyse",
    full_body_weight: "Gesamtkörpergewicht",
    gym_training: "Gym-Training",
    nutrition: "Ernährungsberatung",
    psychology: "Psychologie-Sitzung",
    performance_diagnostic: "Leistungsdiagnostik",
    football_training: "Fußballtraining",
    lactate_test: "Laktattest",
    vo2_max: "VO2-Max-Test",
  },
  nl: {
    evaluation: "Evaluatie",
    fat_analysis: "Vetanalyse",
    full_body_weight: "Lichaamsgewicht",
    gym_training: "Gymtraining",
    nutrition: "Voedingsadvies",
    psychology: "Psychologiesessie",
    performance_diagnostic: "Prestatiediagnostiek",
    football_training: "Voetbaltraining",
    lactate_test: "Lactaattest",
    vo2_max: "VO2-Max-test",
  },
  pl: {
    evaluation: "Ocena",
    fat_analysis: "Analiza tkanki tłuszczowej",
    full_body_weight: "Masa całego ciała",
    gym_training: "Trening na siłowni",
    nutrition: "Konsultacja żywieniowa",
    psychology: "Sesja psychologiczna",
    performance_diagnostic: "Diagnostyka wydolnościowa",
    football_training: "Trening piłkarski",
    lactate_test: "Test mleczanowy",
    vo2_max: "Test VO2 Max",
  },
};

// Newsletter confirmation
export const newsletter: Record<Lang, {
  subject: string; heading: string; hi: string;
  thanks: string; joined: string; bullets: { title: string; body: string }[];
  cadence: string; closing: string; team: string; rights: string;
}> = {
  en: {
    subject: "Welcome to the Valorform Newsletter",
    heading: "Welcome to Valorform",
    hi: "Hi there,",
    thanks: "Thanks for subscribing to the Valorform Newsletter.",
    joined: "You're part of a community focused on becoming a better athlete. Here's what you'll receive:",
    bullets: [
      { title: "Psychology", body: "Mental performance tips and mindset strategies" },
      { title: "Nutrition", body: "Diet guidance and meal optimisation" },
      { title: "Fitness Training", body: "Workout tips and recovery techniques" },
      { title: "Football Training", body: "Sport-specific drills and tactics" },
    ],
    cadence: "You'll receive daily emails rotating between these topics, each with actionable tips to lift your performance.",
    closing: "Best regards,",
    team: "The Valorform Team",
    rights: "All rights reserved.",
  },
  de: {
    subject: "Willkommen beim Valorform-Newsletter",
    heading: "Willkommen bei Valorform",
    hi: "Hallo,",
    thanks: "Danke, dass du den Valorform-Newsletter abonniert hast.",
    joined: "Du bist jetzt Teil einer Community, die sich darauf konzentriert, ein besserer Athlet zu werden. Das erwartet dich:",
    bullets: [
      { title: "Psychologie", body: "Tipps für mentale Leistung und Mindset-Strategien" },
      { title: "Ernährung", body: "Ernährungshinweise und optimale Mahlzeiten" },
      { title: "Fitnesstraining", body: "Trainings- und Regenerationstipps" },
      { title: "Fußballtraining", body: "Sportartspezifische Drills und Taktiken" },
    ],
    cadence: "Du erhältst täglich eine E-Mail im Wechsel zwischen diesen Themen – jeweils mit umsetzbaren Tipps, die deine Leistung steigern.",
    closing: "Beste Grüße,",
    team: "Dein Valorform-Team",
    rights: "Alle Rechte vorbehalten.",
  },
  nl: {
    subject: "Welkom bij de Valorform-nieuwsbrief",
    heading: "Welkom bij Valorform",
    hi: "Hallo,",
    thanks: "Bedankt voor je inschrijving op de Valorform-nieuwsbrief.",
    joined: "Je maakt nu deel uit van een community gericht op betere atletische prestaties. Dit ontvang je:",
    bullets: [
      { title: "Psychologie", body: "Tips voor mentale prestaties en mindset" },
      { title: "Voeding", body: "Voedingsadvies en maaltijdoptimalisatie" },
      { title: "Fitnesstraining", body: "Workouttips en hersteltechnieken" },
      { title: "Voetbaltraining", body: "Sportspecifieke oefeningen en tactiek" },
    ],
    cadence: "Je ontvangt dagelijks een e-mail wisselend tussen deze onderwerpen, telkens met praktische tips om je prestaties te verhogen.",
    closing: "Met vriendelijke groet,",
    team: "Het Valorform-team",
    rights: "Alle rechten voorbehouden.",
  },
  pl: {
    subject: "Witamy w newsletterze Valorform",
    heading: "Witamy w Valorform",
    hi: "Cześć,",
    thanks: "Dziękujemy za zapisanie się do newslettera Valorform.",
    joined: "Dołączasz do społeczności skupionej na rozwoju sportowym. Oto, co będziesz otrzymywać:",
    bullets: [
      { title: "Psychologia", body: "Wskazówki dotyczące mentalności i wydajności mentalnej" },
      { title: "Żywienie", body: "Porady żywieniowe i optymalizacja posiłków" },
      { title: "Trening fitness", body: "Wskazówki treningowe i techniki regeneracji" },
      { title: "Trening piłkarski", body: "Ćwiczenia i taktyka specyficzne dla piłki nożnej" },
    ],
    cadence: "Codziennie otrzymasz wiadomość poświęconą jednemu z tych tematów – z praktycznymi wskazówkami, które podniosą Twoje wyniki.",
    closing: "Pozdrawiamy,",
    team: "Zespół Valorform",
    rights: "Wszelkie prawa zastrzeżone.",
  },
};

// Booking confirmation (admin-approved)
export const bookingConfirmed: Record<Lang, {
  subject: string; heading: string; subheading: string; hi: (n: string) => string;
  intro: string;
  labels: { sessionType: string; date: string; time: string; notes: string; status: string };
  confirmedBadge: string;
  beforeTitle: string; beforeBullets: string[];
  rescheduleTitle: string; rescheduleBody: string;
  closing: string; team: string; tagline: string;
}> = {
  en: {
    subject: "Your session is confirmed — Valorform",
    heading: "Session confirmed",
    subheading: "Your training session has been approved",
    hi: (n) => `Hi ${n || "there"},`,
    intro: "Good news — your training session has been confirmed by our team. We're looking forward to seeing you.",
    labels: { sessionType: "Session type", date: "Date", time: "Time", notes: "Notes", status: "Status" },
    confirmedBadge: "CONFIRMED",
    beforeTitle: "Before your session:",
    beforeBullets: [
      "Arrive 10 minutes early to check in",
      "Wear comfortable athletic clothing and shoes",
      "Bring water and a towel",
      "Have a light meal 1–2 hours before",
    ],
    rescheduleTitle: "Need to reschedule?",
    rescheduleBody: "If you can't make it, please cancel or reschedule at least 24 hours in advance through your dashboard.",
    closing: "See you soon,",
    team: "The Valorform Team",
    tagline: "Built on Science. Driven by You.",
  },
  de: {
    subject: "Deine Session ist bestätigt – Valorform",
    heading: "Session bestätigt",
    subheading: "Dein Training wurde freigegeben",
    hi: (n) => `Hallo ${n || ""},`.replace(" ,", ","),
    intro: "Gute Nachrichten – dein Training wurde von unserem Team bestätigt. Wir freuen uns auf dich.",
    labels: { sessionType: "Session-Typ", date: "Datum", time: "Uhrzeit", notes: "Notizen", status: "Status" },
    confirmedBadge: "BESTÄTIGT",
    beforeTitle: "Vor deiner Session:",
    beforeBullets: [
      "Komm 10 Minuten früher zum Einchecken",
      "Trage bequeme Sportkleidung und passende Schuhe",
      "Bring Wasser und ein Handtuch mit",
      "Iss eine leichte Mahlzeit 1–2 Stunden vorher",
    ],
    rescheduleTitle: "Termin verschieben?",
    rescheduleBody: "Wenn du nicht kommen kannst, storniere oder verschiebe bitte mindestens 24 Stunden vorher über dein Dashboard.",
    closing: "Bis bald,",
    team: "Dein Valorform-Team",
    tagline: "Built on Science. Driven by You.",
  },
  nl: {
    subject: "Je sessie is bevestigd – Valorform",
    heading: "Sessie bevestigd",
    subheading: "Je trainingssessie is goedgekeurd",
    hi: (n) => `Hallo ${n || ""},`.replace(" ,", ","),
    intro: "Goed nieuws — je trainingssessie is door ons team bevestigd. We kijken ernaar uit je te zien.",
    labels: { sessionType: "Type sessie", date: "Datum", time: "Tijd", notes: "Notities", status: "Status" },
    confirmedBadge: "BEVESTIGD",
    beforeTitle: "Voor je sessie:",
    beforeBullets: [
      "Kom 10 minuten eerder om in te checken",
      "Draag comfortabele sportkleding en -schoenen",
      "Neem water en een handdoek mee",
      "Eet 1–2 uur van tevoren licht",
    ],
    rescheduleTitle: "Verzetten?",
    rescheduleBody: "Als je niet kunt komen, annuleer of verzet je sessie ten minste 24 uur van tevoren via je dashboard.",
    closing: "Tot snel,",
    team: "Het Valorform-team",
    tagline: "Built on Science. Driven by You.",
  },
  pl: {
    subject: "Twoja sesja jest potwierdzona – Valorform",
    heading: "Sesja potwierdzona",
    subheading: "Twój trening został zatwierdzony",
    hi: (n) => `Cześć ${n || ""},`.replace(" ,", ","),
    intro: "Dobre wieści — Twoja sesja treningowa została potwierdzona przez nasz zespół. Czekamy na Ciebie.",
    labels: { sessionType: "Typ sesji", date: "Data", time: "Godzina", notes: "Notatki", status: "Status" },
    confirmedBadge: "POTWIERDZONA",
    beforeTitle: "Przed sesją:",
    beforeBullets: [
      "Przyjdź 10 minut wcześniej, aby się zameldować",
      "Załóż wygodny strój i obuwie sportowe",
      "Weź wodę i ręcznik",
      "Zjedz lekki posiłek 1–2 godziny wcześniej",
    ],
    rescheduleTitle: "Potrzebujesz przełożyć?",
    rescheduleBody: "Jeśli nie możesz przyjść, anuluj lub przełóż sesję co najmniej 24 godziny wcześniej w swoim panelu.",
    closing: "Do zobaczenia,",
    team: "Zespół Valorform",
    tagline: "Built on Science. Driven by You.",
  },
};

// Booking notification (user-initiated request)
export const bookingRequested: Record<Lang, {
  subject: string; heading: string; hi: (n: string) => string;
  intro: string;
  labels: { session: string; date: string; time: string; notes: string };
  pending: string; team: string;
}> = {
  en: {
    subject: "Your session booking — Valorform",
    heading: "Booking received",
    hi: (n) => `Hi ${n || "there"},`,
    intro: "Your training session has been booked.",
    labels: { session: "Session", date: "Date", time: "Time", notes: "Notes" },
    pending: "Our team will confirm shortly.",
    team: "— The Valorform Team",
  },
  de: {
    subject: "Deine Sessionbuchung – Valorform",
    heading: "Buchung eingegangen",
    hi: (n) => `Hallo ${n || ""},`.replace(" ,", ","),
    intro: "Deine Trainingseinheit wurde gebucht.",
    labels: { session: "Session", date: "Datum", time: "Uhrzeit", notes: "Notizen" },
    pending: "Unser Team bestätigt in Kürze.",
    team: "— Dein Valorform-Team",
  },
  nl: {
    subject: "Je sessieboeking – Valorform",
    heading: "Boeking ontvangen",
    hi: (n) => `Hallo ${n || ""},`.replace(" ,", ","),
    intro: "Je trainingssessie is geboekt.",
    labels: { session: "Sessie", date: "Datum", time: "Tijd", notes: "Notities" },
    pending: "Ons team bevestigt zo snel mogelijk.",
    team: "— Het Valorform-team",
  },
  pl: {
    subject: "Twoja rezerwacja sesji – Valorform",
    heading: "Rezerwacja przyjęta",
    hi: (n) => `Cześć ${n || ""},`.replace(" ,", ","),
    intro: "Twoja sesja treningowa została zarezerwowana.",
    labels: { session: "Sesja", date: "Data", time: "Godzina", notes: "Notatki" },
    pending: "Nasz zespół wkrótce potwierdzi.",
    team: "— Zespół Valorform",
  },
};

// Order confirmation
export const orderConfirmation: Record<Lang, {
  subject: string; heading: string; subheading: string;
  hi: (n: string) => string;
  intro: string; orderDate: string;
  cols: { item: string; qty: string; price: string; total: string };
  nextTitle: string; nextBody: string;
  contact: string; rights: string;
  adminSubject: (who: string) => string;
}> = {
  en: {
    subject: "Order confirmation — your training journey begins",
    heading: "Order confirmed",
    subheading: "Thank you for your purchase",
    hi: (n) => `Hi${n ? " " + n : ""},`,
    intro: "Your order has been processed. Here's a summary of your purchase:",
    orderDate: "Order date",
    cols: { item: "Item", qty: "Qty", price: "Price", total: "Total" },
    nextTitle: "What's next?",
    nextBody: "We'll be in touch within 24 hours to schedule your first session and get you started on your training journey.",
    contact: "If you have any questions, contact us directly under inquiry@valorform.com.",
    rights: "All rights reserved.",
    adminSubject: (who) => `New purchase from ${who} — Valorform`,
  },
  de: {
    subject: "Bestellbestätigung – dein Training kann beginnen",
    heading: "Bestellung bestätigt",
    subheading: "Danke für deinen Kauf",
    hi: (n) => `Hallo${n ? " " + n : ""},`,
    intro: "Deine Bestellung wurde verarbeitet. Hier ist eine Übersicht deines Kaufs:",
    orderDate: "Bestelldatum",
    cols: { item: "Artikel", qty: "Menge", price: "Preis", total: "Gesamt" },
    nextTitle: "Wie geht es weiter?",
    nextBody: "Wir melden uns innerhalb von 24 Stunden, um deine erste Session zu planen und deinen Trainingsweg zu starten.",
    contact: "Bei Fragen antworte einfach auf diese E-Mail oder kontaktiere uns direkt.",
    rights: "Alle Rechte vorbehalten.",
    adminSubject: (who) => `Neuer Kauf von ${who} – Valorform`,
  },
  nl: {
    subject: "Orderbevestiging – je trainingsreis begint",
    heading: "Bestelling bevestigd",
    subheading: "Bedankt voor je aankoop",
    hi: (n) => `Hallo${n ? " " + n : ""},`,
    intro: "Je bestelling is verwerkt. Hier is een overzicht van je aankoop:",
    orderDate: "Besteldatum",
    cols: { item: "Item", qty: "Aantal", price: "Prijs", total: "Totaal" },
    nextTitle: "Wat is de volgende stap?",
    nextBody: "We nemen binnen 24 uur contact op om je eerste sessie in te plannen en je trainingsreis te starten.",
    contact: "Bij vragen kun je gewoon op deze e-mail antwoorden of direct contact opnemen.",
    rights: "Alle rechten voorbehouden.",
    adminSubject: (who) => `Nieuwe aankoop van ${who} – Valorform`,
  },
  pl: {
    subject: "Potwierdzenie zamówienia – Twoja podróż treningowa się rozpoczyna",
    heading: "Zamówienie potwierdzone",
    subheading: "Dziękujemy za zakup",
    hi: (n) => `Cześć${n ? " " + n : ""},`,
    intro: "Twoje zamówienie zostało zrealizowane. Oto podsumowanie zakupu:",
    orderDate: "Data zamówienia",
    cols: { item: "Pozycja", qty: "Ilość", price: "Cena", total: "Razem" },
    nextTitle: "Co dalej?",
    nextBody: "Skontaktujemy się w ciągu 24 godzin, aby zaplanować pierwszą sesję i rozpocząć trening.",
    contact: "Jeśli masz pytania, odpowiedz na tę wiadomość lub skontaktuj się z nami bezpośrednio.",
    rights: "Wszelkie prawa zastrzeżone.",
    adminSubject: (who) => `Nowy zakup od ${who} – Valorform`,
  },
};

// Refund / cancellation
export const refund: Record<Lang, {
  refundTitle: string; cancelTitle: string;
  refundIntro: (amount: string) => string;
  cancelIntro: string;
  questions: string; tagline: string; rights: string;
}> = {
  en: {
    refundTitle: "Your refund has been processed",
    cancelTitle: "Your subscription has been cancelled",
    refundIntro: (a) => `We've processed your refund of <strong>${a}</strong>. Funds typically arrive in 5–10 business days, depending on your bank.`,
    cancelIntro: "Your Valorform subscription has been cancelled. You won't be charged again. Any remaining time on your current period will still apply.",
    questions: "If you have any questions, just contact our team under inquiry@valorform.com.",
    tagline: "Built on Science. Driven by You",
    rights: "All rights reserved",
  },
  de: {
    refundTitle: "Deine Rückerstattung wurde bearbeitet",
    cancelTitle: "Dein Abonnement wurde gekündigt",
    refundIntro: (a) => `Wir haben deine Rückerstattung über <strong>${a}</strong> bearbeitet. Das Geld ist je nach Bank in der Regel innerhalb von 5–10 Werktagen verfügbar.`,
    cancelIntro: "Dein Valorform-Abo wurde gekündigt. Es erfolgt keine weitere Abbuchung. Die verbleibende Zeit deines aktuellen Zeitraums bleibt gültig.",
    questions: "Bei Fragen antworte einfach auf diese E-Mail oder kontaktiere unser Team.",
    tagline: "Built on Science. Driven by You",
    rights: "Alle Rechte vorbehalten",
  },
  nl: {
    refundTitle: "Je terugbetaling is verwerkt",
    cancelTitle: "Je abonnement is opgezegd",
    refundIntro: (a) => `We hebben je terugbetaling van <strong>${a}</strong> verwerkt. Het bedrag staat doorgaans binnen 5–10 werkdagen op je rekening, afhankelijk van je bank.`,
    cancelIntro: "Je Valorform-abonnement is opgezegd. Je wordt niet opnieuw afgeschreven. De resterende tijd van je huidige periode blijft geldig.",
    questions: "Bij vragen kun je gewoon op deze e-mail antwoorden of contact opnemen met ons team.",
    tagline: "Built on Science. Driven by You",
    rights: "Alle rechten voorbehouden",
  },
  pl: {
    refundTitle: "Twój zwrot został zrealizowany",
    cancelTitle: "Twoja subskrypcja została anulowana",
    refundIntro: (a) => `Zrealizowaliśmy zwrot w wysokości <strong>${a}</strong>. Środki zazwyczaj pojawiają się na koncie w ciągu 5–10 dni roboczych, w zależności od banku.`,
    cancelIntro: "Twoja subskrypcja Valorform została anulowana. Nie zostaniesz ponownie obciążony. Pozostały czas bieżącego okresu nadal obowiązuje.",
    questions: "Jeśli masz pytania, odpowiedz na tę wiadomość lub skontaktuj się z naszym zespołem.",
    tagline: "Built on Science. Driven by You",
    rights: "Wszelkie prawa zastrzeżone",
  },
};
