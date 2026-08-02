/**
 * One-off generator: injects the `benchmarks` i18n block into the four locale
 * files. Re-runnable — it overwrites the `benchmarks` key in place.
 *
 *   bunx tsx scripts/generate-benchmarks-i18n.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import { BENCHMARKS } from "../src/lib/benchmarks/registry";

type L = "en" | "de" | "pl" | "nl";
const LOCALES: L[] = ["en", "de", "pl", "nl"];
type T = Record<L, string>;

const shared = {
  en: {
    hub: {
      metaTitle: "Football & Athletic Performance Benchmarks by Age | Valorform",
      metaDescription:
        "Free performance standards for football and athletic training: sprint, VO2 max, jump, strength and body-composition norms by age group and playing position.",
      heading: "Benchmarks & performance standards",
      intro:
        "Numbers only help when you know what a good number looks like. These tables show what players hit at each level, from developing youth players to elite squads, so you can see where you stand today and what the next step looks like.",
      whyTitle: "Why benchmarks matter",
      whyBody:
        "A test score on its own says very little. The same 30 m sprint time can be strong for a U14 player and slow for a senior winger. Benchmarks turn a raw number into a decision: keep the plan, change the plan, or focus on a different quality for the next block.",
      howTitle: "How we built these tables",
      howBody:
        "The values come from published testing literature on youth and adult football players, combined with the data we collect during performance diagnostics in Munich. Treat them as guide rails, not verdicts. Testing conditions, surface, footwear and time of season all move the numbers.",
    },
    categories: { speed: "Speed & agility", endurance: "Endurance", power: "Power", strength: "Strength", body: "Body composition" },
    levels: { developing: "Developing", club: "Club level", regional: "Regional", elite: "Elite" },
    groups: { u12: "U12", u14: "U14", u16: "U16", u18: "U18", senior: "Senior" },
    positions: { goalkeeper: "Goalkeeper", centreBack: "Centre-back", fullBack: "Full-back", midfielder: "Midfielder", winger: "Winger", striker: "Striker" },
    tables: { byAge: "Standards by age group", byPosition: "Standards by playing position" },
    labels: {
      group: "Age group", position: "Position", unit: "Unit",
      higherBetter: "Higher is better", lowerBetter: "Lower is better",
      methodTitle: "How the test is done", improveTitle: "How to improve your score",
      faqTitle: "Frequently asked questions",
      relatedTools: "Related calculators", relatedServices: "Related services", relatedArticles: "Related reading",
      backToHub: "All benchmarks", toTools: "Try the free calculators",
      ctaTitle: "Want your own numbers?",
      ctaBody: "A performance diagnostic in Munich gives you every value on this page measured under controlled conditions, plus a training plan built on the result.",
      ctaButton: "Book a performance diagnostic",
    },
    relatedTitle: "Compare yourself: performance standards",
    relatedBody: "See how your results line up against players of the same age and position.",
    seeAll: "See all benchmarks",
  },
  de: {
    hub: {
      metaTitle: "Leistungsnormwerte für Fußball & Athletik nach Alter | Valorform",
      metaDescription:
        "Kostenlose Normwerte für Fußball und Athletiktraining: Sprint, VO2max, Sprungkraft, Kraft und Körperzusammensetzung nach Altersklasse und Spielposition.",
      heading: "Normwerte & Leistungsstandards",
      intro:
        "Zahlen helfen nur, wenn du weißt, was ein guter Wert ist. Diese Tabellen zeigen, welche Werte Spieler auf jedem Niveau erreichen – vom Nachwuchs bis zum Eliteteam. So siehst du, wo du heute stehst und was der nächste Schritt ist.",
      whyTitle: "Warum Normwerte wichtig sind",
      whyBody:
        "Ein Testergebnis allein sagt wenig aus. Dieselbe 30-m-Zeit ist für einen U14-Spieler stark und für einen Senioren-Flügelspieler langsam. Normwerte machen aus einer Zahl eine Entscheidung: Plan behalten, Plan ändern oder im nächsten Block an einer anderen Fähigkeit arbeiten.",
      howTitle: "So sind die Tabellen entstanden",
      howBody:
        "Die Werte stammen aus veröffentlichter Testliteratur zu Nachwuchs- und Erwachsenenfußball, kombiniert mit den Daten aus unserer Leistungsdiagnostik in München. Sie sind Orientierung, kein Urteil. Testbedingungen, Untergrund, Schuhwerk und Saisonzeitpunkt verändern die Zahlen.",
    },
    categories: { speed: "Schnelligkeit & Agilität", endurance: "Ausdauer", power: "Schnellkraft", strength: "Kraft", body: "Körperzusammensetzung" },
    levels: { developing: "Aufbau", club: "Vereinsniveau", regional: "Regional", elite: "Elite" },
    groups: { u12: "U12", u14: "U14", u16: "U16", u18: "U18", senior: "Erwachsene" },
    positions: { goalkeeper: "Torwart", centreBack: "Innenverteidiger", fullBack: "Außenverteidiger", midfielder: "Mittelfeld", winger: "Flügelspieler", striker: "Stürmer" },
    tables: { byAge: "Normwerte nach Altersklasse", byPosition: "Normwerte nach Spielposition" },
    labels: {
      group: "Altersklasse", position: "Position", unit: "Einheit",
      higherBetter: "Höher ist besser", lowerBetter: "Niedriger ist besser",
      methodTitle: "So wird getestet", improveTitle: "So verbesserst du deinen Wert",
      faqTitle: "Häufige Fragen",
      relatedTools: "Passende Rechner", relatedServices: "Passende Leistungen", relatedArticles: "Passende Artikel",
      backToHub: "Alle Normwerte", toTools: "Zu den kostenlosen Rechnern",
      ctaTitle: "Willst du deine eigenen Werte?",
      ctaBody: "Eine Leistungsdiagnostik in München misst jeden Wert dieser Seite unter kontrollierten Bedingungen – inklusive Trainingsplan auf Basis der Ergebnisse.",
      ctaButton: "Leistungsdiagnostik buchen",
    },
    relatedTitle: "Vergleich dich: Leistungsstandards",
    relatedBody: "Sieh, wie deine Werte im Vergleich zu Spielern gleichen Alters und gleicher Position liegen.",
    seeAll: "Alle Normwerte ansehen",
  },
  pl: {
    hub: {
      metaTitle: "Normy wydolności w piłce i treningu atletycznym | Valorform",
      metaDescription:
        "Darmowe normy wynikowe dla piłki nożnej i treningu atletycznego: sprint, VO2max, skoczność, siła i skład ciała według kategorii wiekowej i pozycji.",
      heading: "Normy i standardy wynikowe",
      intro:
        "Liczby pomagają tylko wtedy, gdy wiesz, co znaczy dobry wynik. Te tabele pokazują, jakie wartości osiągają zawodnicy na każdym poziomie – od młodzieży po elitę. Zobaczysz, gdzie jesteś dziś i jaki jest kolejny krok.",
      whyTitle: "Dlaczego normy są ważne",
      whyBody:
        "Sam wynik testu mówi niewiele. Ten sam czas na 30 m jest mocny dla zawodnika U14 i wolny dla seniora grającego na skrzydle. Normy zamieniają liczbę w decyzję: zostawić plan, zmienić plan albo popracować nad inną cechą.",
      howTitle: "Jak powstały te tabele",
      howBody:
        "Wartości pochodzą z opublikowanych badań nad piłkarzami młodzieżowymi i dorosłymi oraz z danych z naszej diagnostyki wydolnościowej w Monachium. To drogowskaz, nie wyrok. Warunki testu, nawierzchnia, obuwie i moment sezonu zmieniają wyniki.",
    },
    categories: { speed: "Szybkość i zwinność", endurance: "Wytrzymałość", power: "Moc", strength: "Siła", body: "Skład ciała" },
    levels: { developing: "Rozwojowy", club: "Poziom klubowy", regional: "Regionalny", elite: "Elita" },
    groups: { u12: "U12", u14: "U14", u16: "U16", u18: "U18", senior: "Seniorzy" },
    positions: { goalkeeper: "Bramkarz", centreBack: "Środkowy obrońca", fullBack: "Boczny obrońca", midfielder: "Pomocnik", winger: "Skrzydłowy", striker: "Napastnik" },
    tables: { byAge: "Normy według kategorii wiekowej", byPosition: "Normy według pozycji na boisku" },
    labels: {
      group: "Kategoria wiekowa", position: "Pozycja", unit: "Jednostka",
      higherBetter: "Więcej znaczy lepiej", lowerBetter: "Mniej znaczy lepiej",
      methodTitle: "Jak wygląda test", improveTitle: "Jak poprawić wynik",
      faqTitle: "Najczęstsze pytania",
      relatedTools: "Powiązane kalkulatory", relatedServices: "Powiązane usługi", relatedArticles: "Powiązane artykuły",
      backToHub: "Wszystkie normy", toTools: "Wypróbuj darmowe kalkulatory",
      ctaTitle: "Chcesz poznać własne wyniki?",
      ctaBody: "Diagnostyka wydolnościowa w Monachium mierzy każdą wartość z tej strony w kontrolowanych warunkach i kończy się planem treningowym opartym na wynikach.",
      ctaButton: "Zarezerwuj diagnostykę",
    },
    relatedTitle: "Porównaj się: standardy wynikowe",
    relatedBody: "Sprawdź, jak Twoje wyniki wypadają na tle zawodników w tym samym wieku i na tej samej pozycji.",
    seeAll: "Zobacz wszystkie normy",
  },
  nl: {
    hub: {
      metaTitle: "Prestatienormen voor voetbal en atletische training | Valorform",
      metaDescription:
        "Gratis prestatienormen voor voetbal en atletische training: sprint, VO2max, sprongkracht, kracht en lichaamssamenstelling per leeftijdsgroep en positie.",
      heading: "Normwaarden & prestatiestandaarden",
      intro:
        "Cijfers helpen pas als je weet wat een goed cijfer is. Deze tabellen laten zien welke waarden spelers op elk niveau halen, van jeugd in ontwikkeling tot eliteselecties. Zo zie je waar je nu staat en wat de volgende stap is.",
      whyTitle: "Waarom normwaarden belangrijk zijn",
      whyBody:
        "Een testuitslag op zichzelf zegt weinig. Dezelfde 30 m-tijd is sterk voor een O14-speler en traag voor een senior buitenspeler. Normwaarden maken van een getal een beslissing: plan houden, plan wijzigen of in het volgende blok aan een andere eigenschap werken.",
      howTitle: "Hoe deze tabellen tot stand kwamen",
      howBody:
        "De waarden komen uit gepubliceerd testonderzoek bij jeugd- en seniorenvoetballers, aangevuld met de data uit onze prestatiediagnostiek in München. Zie ze als richtlijn, niet als oordeel. Testomstandigheden, ondergrond, schoeisel en het moment in het seizoen verschuiven de cijfers.",
    },
    categories: { speed: "Snelheid & wendbaarheid", endurance: "Uithoudingsvermogen", power: "Explosiviteit", strength: "Kracht", body: "Lichaamssamenstelling" },
    levels: { developing: "In ontwikkeling", club: "Clubniveau", regional: "Regionaal", elite: "Elite" },
    groups: { u12: "O12", u14: "O14", u16: "O16", u18: "O18", senior: "Senioren" },
    positions: { goalkeeper: "Keeper", centreBack: "Centrale verdediger", fullBack: "Vleugelverdediger", midfielder: "Middenvelder", winger: "Buitenspeler", striker: "Spits" },
    tables: { byAge: "Normwaarden per leeftijdsgroep", byPosition: "Normwaarden per positie" },
    labels: {
      group: "Leeftijdsgroep", position: "Positie", unit: "Eenheid",
      higherBetter: "Hoger is beter", lowerBetter: "Lager is beter",
      methodTitle: "Zo verloopt de test", improveTitle: "Zo verbeter je je score",
      faqTitle: "Veelgestelde vragen",
      relatedTools: "Bijbehorende rekentools", relatedServices: "Bijbehorende diensten", relatedArticles: "Verder lezen",
      backToHub: "Alle normwaarden", toTools: "Probeer de gratis rekentools",
      ctaTitle: "Wil je je eigen cijfers?",
      ctaBody: "Een prestatiediagnostiek in München meet elke waarde op deze pagina onder gecontroleerde omstandigheden, met een trainingsplan op basis van het resultaat.",
      ctaButton: "Prestatiediagnostiek boeken",
    },
    relatedTitle: "Vergelijk jezelf: prestatiestandaarden",
    relatedBody: "Bekijk hoe jouw resultaten zich verhouden tot spelers van dezelfde leeftijd en positie.",
    seeAll: "Bekijk alle normwaarden",
  },
} as const;

interface ItemSeed {
  slug: string;
  name: T;
  metric: T;      // short metric phrase used inside sentences
  protocol: T;    // how the test is run
  improve: T;     // how to get better
  faqExtra: T;    // metric-specific answer to "how often should I test?"
}

const ITEMS: ItemSeed[] = [
  {
    slug: "10m-sprint-standards",
    name: { en: "10 m sprint standards", de: "10-m-Sprint Normwerte", pl: "Normy sprintu na 10 m", nl: "10 m sprint normwaarden" },
    metric: { en: "the 10 m sprint", de: "der 10-m-Sprint", pl: "sprint na 10 m", nl: "de 10 m sprint" },
    protocol: {
      en: "Two timing gates, 10 m apart, on a dry pitch or indoor track. Start from a standing split stance 30 cm behind the first gate, no rocking, no run-up. Three attempts with full recovery, best time counts.",
      de: "Zwei Lichtschranken im Abstand von 10 m auf trockenem Platz oder Hallenboden. Start aus dem Stand, 30 cm hinter der ersten Schranke, ohne Wippen und ohne Anlauf. Drei Versuche mit vollständiger Pause, die beste Zeit zählt.",
      pl: "Dwie fotokomórki w odległości 10 m, na suchej murawie lub w hali. Start z miejsca, 30 cm za pierwszą bramką, bez bujania i bez rozbiegu. Trzy próby z pełną przerwą, liczy się najlepszy czas.",
      nl: "Twee tijdpoortjes op 10 m afstand, op een droog veld of binnenbaan. Start staand, 30 cm achter het eerste poortje, zonder wiegen of aanloop. Drie pogingen met volledig herstel, de beste tijd telt.",
    },
    improve: {
      en: "The first ten metres are a strength problem before they are a technique problem. Push horizontally: heavy sled pushes, split squats and hip-thrust work build the force you need. Then add short accelerations of 6 to 15 m at full effort, fully recovered, twice a week.",
      de: "Die ersten zehn Meter sind zuerst ein Kraftproblem, dann ein Technikproblem. Arbeite horizontal: schwere Schlittenschübe, Ausfallschritt-Kniebeugen und Hip Thrusts bauen die nötige Kraft auf. Ergänze kurze Antritte über 6 bis 15 m mit vollem Einsatz und vollständiger Pause, zweimal pro Woche.",
      pl: "Pierwsze dziesięć metrów to najpierw problem siły, a dopiero potem techniki. Pracuj poziomo: ciężkie pchanie sań, przysiady w wykroku i hip thrust budują potrzebną siłę. Dodaj krótkie przyspieszenia na 6–15 m z pełną intensywnością i pełną przerwą, dwa razy w tygodniu.",
      nl: "De eerste tien meter zijn eerst een krachtprobleem en pas daarna een techniekprobleem. Werk horizontaal: zware slededuws, split squats en hip thrusts bouwen de kracht op. Voeg korte versnellingen van 6 tot 15 m toe op volle intensiteit, volledig hersteld, twee keer per week.",
    },
    faqExtra: {
      en: "Every six to eight weeks. Acceleration responds quickly to training but also drops quickly during heavy match periods.",
      de: "Alle sechs bis acht Wochen. Beschleunigung reagiert schnell auf Training, fällt in dichten Spielphasen aber genauso schnell wieder ab.",
      pl: "Co sześć do ośmiu tygodni. Przyspieszenie szybko reaguje na trening, ale równie szybko spada w gęstym terminarzu meczowym.",
      nl: "Elke zes tot acht weken. Acceleratie reageert snel op training, maar zakt net zo snel tijdens drukke wedstrijdperiodes.",
    },
  },
  {
    slug: "30m-sprint-standards",
    name: { en: "30 m sprint standards", de: "30-m-Sprint Normwerte", pl: "Normy sprintu na 30 m", nl: "30 m sprint normwaarden" },
    metric: { en: "the 30 m sprint", de: "der 30-m-Sprint", pl: "sprint na 30 m", nl: "de 30 m sprint" },
    protocol: {
      en: "Timing gates at 0 and 30 m, standing start, football boots on grass or trainers indoors. Run three times with three to four minutes rest. Record the best time and, if you can, the 10 m split as well.",
      de: "Lichtschranken bei 0 und 30 m, Start aus dem Stand, Fußballschuhe auf Rasen oder Hallenschuhe. Drei Läufe mit drei bis vier Minuten Pause. Beste Zeit notieren, wenn möglich auch die 10-m-Zwischenzeit.",
      pl: "Fotokomórki na 0 i 30 m, start z miejsca, korki na trawie lub obuwie halowe. Trzy próby z przerwą trzy–cztery minuty. Zapisz najlepszy czas, a jeśli możesz, także międzyczas na 10 m.",
      nl: "Tijdpoortjes op 0 en 30 m, staande start, voetbalschoenen op gras of zaalschoenen binnen. Drie keer lopen met drie tot vier minuten rust. Noteer de beste tijd en zo mogelijk ook de 10 m-tussentijd.",
    },
    improve: {
      en: "Between 20 and 30 m you are no longer accelerating, you are holding top speed. That needs actual maximum-velocity running: flying sprints of 20 to 30 m after a build-up, once or twice a week, always fresh and never at the end of a hard session.",
      de: "Zwischen 20 und 30 m beschleunigst du nicht mehr, du hältst Höchstgeschwindigkeit. Dafür brauchst du echtes Maximalgeschwindigkeitstraining: fliegende Sprints über 20 bis 30 m nach Anlauf, ein- bis zweimal pro Woche, immer ausgeruht und nie am Ende einer harten Einheit.",
      pl: "Między 20 a 30 m już nie przyspieszasz, tylko utrzymujesz prędkość maksymalną. Potrzebujesz biegania na prędkości maksymalnej: sprinty lotne 20–30 m po rozbiegu, raz lub dwa razy w tygodniu, zawsze na świeżo i nigdy na końcu ciężkiego treningu.",
      nl: "Tussen 20 en 30 m versnel je niet meer, dan houd je topsnelheid vast. Daarvoor is echt maximaalsnelheidswerk nodig: vliegende sprints van 20 tot 30 m na een aanloop, een tot twee keer per week, altijd fris en nooit aan het eind van een zware training.",
    },
    faqExtra: {
      en: "Three to four times per season is enough: pre-season, mid-season and after each speed block.",
      de: "Drei- bis viermal pro Saison reicht: in der Vorbereitung, zur Saisonmitte und nach jedem Schnelligkeitsblock.",
      pl: "Trzy–cztery razy w sezonie wystarczą: w przygotowaniu, w środku sezonu i po każdym bloku szybkościowym.",
      nl: "Drie tot vier keer per seizoen is genoeg: voorbereiding, midden in het seizoen en na elk snelheidsblok.",
    },
  },
  {
    slug: "505-agility-standards",
    name: { en: "505 agility test standards", de: "505-Agility-Test Normwerte", pl: "Normy testu zwinności 505", nl: "505 wendbaarheidstest normwaarden" },
    metric: { en: "the 505 change-of-direction test", de: "der 505-Richtungswechseltest", pl: "test zmiany kierunku 505", nl: "de 505 richtingsveranderingstest" },
    protocol: {
      en: "Sprint 10 m into the gate, turn 180 degrees on a marked line 5 m further, and sprint back through the gate. Only the 5 m in and 5 m out are timed. Test both legs; a difference above five percent is worth looking at.",
      de: "10 m Anlauf bis zur Lichtschranke, nach weiteren 5 m an einer Linie um 180 Grad drehen und zurück durch die Schranke sprinten. Gemessen werden nur die 5 m hin und 5 m zurück. Beide Beine testen; ein Unterschied über fünf Prozent lohnt einen genaueren Blick.",
      pl: "Sprint 10 m do bramki, po kolejnych 5 m obrót o 180 stopni na zaznaczonej linii i sprint z powrotem przez bramkę. Mierzone jest tylko 5 m tam i 5 m z powrotem. Testuj obie nogi; różnica powyżej pięciu procent wymaga uwagi.",
      nl: "Sprint 10 m tot het poortje, draai na nog eens 5 m 180 graden op een lijn en sprint terug door het poortje. Alleen de 5 m heen en 5 m terug worden geklokt. Test beide benen; een verschil boven vijf procent verdient aandacht.",
    },
    improve: {
      en: "A fast turn needs braking strength and a low body position. Train eccentric work such as slow-lowering split squats and Nordic curls, then practise decelerating from full speed into a planted turn. Quality over volume: six to ten good turns per leg beats thirty sloppy ones.",
      de: "Ein schneller Richtungswechsel braucht Bremskraft und eine tiefe Körperposition. Trainiere exzentrisch, etwa langsam absenkende Ausfallschritte und Nordic Curls, und übe danach das Abbremsen aus vollem Tempo in den gesetzten Richtungswechsel. Qualität vor Menge: sechs bis zehn saubere Wechsel pro Bein sind besser als dreißig unsaubere.",
      pl: "Szybki zwrot wymaga siły hamowania i niskiej pozycji ciała. Trenuj ekscentrycznie: powolne przysiady w wykroku i Nordic curl, a potem ćwicz hamowanie z pełnej prędkości do zwrotu z podparciem. Jakość ponad ilość: sześć–dziesięć dobrych zwrotów na nogę bije trzydzieści niedbałych.",
      nl: "Een snelle draai vraagt remkracht en een lage lichaamspositie. Train excentrisch met langzaam zakkende split squats en Nordic curls, en oefen daarna afremmen vanuit volle snelheid naar een geplante draai. Kwaliteit boven volume: zes tot tien goede draaien per been is beter dan dertig slordige.",
    },
    faqExtra: {
      en: "Every eight weeks, and always after returning from an ankle or knee injury.",
      de: "Alle acht Wochen und immer nach der Rückkehr aus einer Sprunggelenks- oder Knieverletzung.",
      pl: "Co osiem tygodni i zawsze po powrocie z urazu kostki lub kolana.",
      nl: "Elke acht weken, en altijd na terugkeer van een enkel- of knieblessure.",
    },
  },
  {
    slug: "vo2max-standards",
    name: { en: "VO2 max standards for footballers", de: "VO2max Normwerte für Fußballer", pl: "Normy VO2max dla piłkarzy", nl: "VO2max normwaarden voor voetballers" },
    metric: { en: "VO2 max", de: "die VO2max", pl: "VO2max", nl: "VO2max" },
    protocol: {
      en: "Measured directly with a mask and gas analysis on a treadmill ramp protocol, or estimated from a field test. Direct measurement is the reference; field estimates carry an error of roughly three to five points.",
      de: "Direkte Messung mit Maske und Atemgasanalyse im Rampenprotokoll auf dem Laufband oder Schätzung über einen Feldtest. Die direkte Messung ist der Referenzwert; Feldschätzungen haben einen Fehler von etwa drei bis fünf Punkten.",
      pl: "Pomiar bezpośredni z maską i analizą gazów na bieżni w protokole rampowym albo oszacowanie z testu terenowego. Pomiar bezpośredni to punkt odniesienia; testy terenowe mają błąd rzędu trzech do pięciu punktów.",
      nl: "Direct gemeten met masker en gasanalyse via een oplopend loopbandprotocol, of geschat uit een veldtest. Directe meting is de referentie; veldschattingen hebben een foutmarge van ongeveer drie tot vijf punten.",
    },
    improve: {
      en: "Two levers move this number: large volumes of easy aerobic work and short, hard intervals close to maximum. A practical week is one long easy run, one session of four-minute intervals at around ninety percent of maximum heart rate, and the rest of your football load unchanged.",
      de: "Zwei Hebel bewegen diesen Wert: viel lockeres aerobes Volumen und kurze, harte Intervalle nahe am Maximum. Eine praktikable Woche besteht aus einem langen lockeren Lauf, einer Einheit mit Vier-Minuten-Intervallen bei etwa neunzig Prozent der maximalen Herzfrequenz und der unveränderten Fußballbelastung.",
      pl: "Dwie dźwignie zmieniają tę wartość: duża objętość spokojnej pracy tlenowej i krótkie, mocne interwały blisko maksimum. Praktyczny tydzień to jeden długi spokojny bieg, jedna sesja interwałów czterominutowych przy około dziewięćdziesięciu procentach tętna maksymalnego i niezmieniony trening piłkarski.",
      nl: "Twee knoppen bewegen dit getal: veel rustig aeroob volume en korte, harde intervallen dicht bij maximaal. Een werkbare week is één lange rustige duurloop, één sessie met intervallen van vier minuten op ongeveer negentig procent van de maximale hartslag, en de rest van je voetbalbelasting ongewijzigd.",
    },
    faqExtra: {
      en: "Twice a season is plenty: once in pre-season and once mid-season to check the endurance block worked.",
      de: "Zweimal pro Saison genügt: einmal in der Vorbereitung und einmal zur Saisonmitte, um den Ausdauerblock zu überprüfen.",
      pl: "Dwa razy w sezonie w zupełności wystarczą: w przygotowaniu i w środku sezonu, aby sprawdzić blok wytrzymałościowy.",
      nl: "Twee keer per seizoen is ruim voldoende: in de voorbereiding en halverwege het seizoen om het duurblok te controleren.",
    },
  },
  {
    slug: "yo-yo-test-standards",
    name: { en: "Yo-Yo intermittent recovery test standards", de: "Yo-Yo-Test Normwerte", pl: "Normy testu Yo-Yo", nl: "Yo-Yo test normwaarden" },
    metric: { en: "the Yo-Yo IR1 test", de: "der Yo-Yo-IR1-Test", pl: "test Yo-Yo IR1", nl: "de Yo-Yo IR1-test" },
    protocol: {
      en: "Shuttle runs of 2 x 20 m at rising speeds set by an audio signal, with ten seconds of active recovery between shuttles. The test ends after two failures to reach the line in time. The score is the total distance covered.",
      de: "Pendelläufe über 2 x 20 m mit steigendem Tempo nach Tonsignal, dazwischen zehn Sekunden aktive Pause. Der Test endet nach dem zweiten Verfehlen der Linie. Gewertet wird die zurückgelegte Gesamtstrecke.",
      pl: "Biegi wahadłowe 2 x 20 m z rosnącą prędkością wyznaczaną sygnałem dźwiękowym, z dziesięcioma sekundami aktywnej przerwy. Test kończy się po drugim nieosiągnięciu linii w czasie. Wynikiem jest łączny dystans.",
      nl: "Shuttleloopjes van 2 x 20 m op oplopende snelheid volgens een geluidssignaal, met tien seconden actief herstel ertussen. De test stopt na twee keer de lijn niet halen. De score is de totaal afgelegde afstand.",
    },
    improve: {
      en: "This test rewards repeated high-intensity efforts, so train them. Small-sided games with short rest, plus intervals of fifteen seconds hard and fifteen seconds easy, build exactly the quality the test measures. Add one longer aerobic session per week as the base underneath it.",
      de: "Der Test belohnt wiederholte hochintensive Belastungen, also trainiere genau das. Kleinfeldspiele mit kurzen Pausen und Intervalle von fünfzehn Sekunden hart und fünfzehn Sekunden locker entwickeln genau diese Fähigkeit. Eine längere aerobe Einheit pro Woche bildet die Basis darunter.",
      pl: "Test nagradza powtarzalne wysiłki o wysokiej intensywności, więc je trenuj. Gry w małych składach z krótką przerwą oraz interwały piętnaście sekund mocno i piętnaście spokojnie budują dokładnie tę cechę. Dołóż jedną dłuższą sesję tlenową w tygodniu jako bazę.",
      nl: "Deze test beloont herhaalde hoge intensiteit, dus train dat ook. Partijvormen op klein veld met korte rust plus intervallen van vijftien seconden hard en vijftien seconden rustig ontwikkelen precies die eigenschap. Eén langere aerobe sessie per week vormt de basis eronder.",
    },
    faqExtra: {
      en: "Three times a season works well: start of pre-season, end of pre-season, and mid-season.",
      de: "Dreimal pro Saison ist sinnvoll: zu Beginn und Ende der Vorbereitung sowie zur Saisonmitte.",
      pl: "Trzy razy w sezonie sprawdza się dobrze: na początku i końcu przygotowania oraz w środku sezonu.",
      nl: "Drie keer per seizoen werkt goed: begin voorbereiding, eind voorbereiding en halverwege het seizoen.",
    },
  },
  {
    slug: "lactate-threshold-standards",
    name: { en: "Lactate threshold speed standards", de: "Laktatschwelle Normwerte", pl: "Normy prędkości progu mleczanowego", nl: "Lactaatdrempel normwaarden" },
    metric: { en: "lactate threshold running speed", de: "die Laufgeschwindigkeit an der Laktatschwelle", pl: "prędkość biegu na progu mleczanowym", nl: "de loopsnelheid op de lactaatdrempel" },
    protocol: {
      en: "A step test on a treadmill or track: three-minute stages with rising speed, a small blood sample from the earlobe or fingertip after each stage. The speed at a blood lactate of 4 mmol/l is reported here.",
      de: "Stufentest auf Laufband oder Bahn: Dreiminutenstufen mit steigendem Tempo, nach jeder Stufe eine kleine Blutprobe aus Ohrläppchen oder Fingerkuppe. Angegeben ist hier die Geschwindigkeit bei 4 mmol/l Laktat.",
      pl: "Test stopniowany na bieżni lub bieżni lekkoatletycznej: trzyminutowe etapy z rosnącą prędkością, po każdym mała próbka krwi z płatka ucha lub palca. Podana jest prędkość przy stężeniu mleczanu 4 mmol/l.",
      nl: "Een staptest op loopband of baan: fasen van drie minuten met oplopende snelheid en na elke fase een kleine bloedafname uit oorlel of vingertop. Weergegeven is de snelheid bij een lactaatwaarde van 4 mmol/l.",
    },
    improve: {
      en: "Threshold speed rises with steady work just below the threshold. Two sessions a week do the job: twenty to forty minutes of continuous running at a pace you could hold for an hour, or the same total time broken into blocks of eight to twelve minutes.",
      de: "Die Schwellengeschwindigkeit steigt durch ruhige Arbeit knapp unterhalb der Schwelle. Zwei Einheiten pro Woche genügen: zwanzig bis vierzig Minuten Dauerlauf in einem Tempo, das du eine Stunde halten könntest, oder dieselbe Gesamtzeit in Blöcken von acht bis zwölf Minuten.",
      pl: "Prędkość progowa rośnie dzięki spokojnej pracy tuż poniżej progu. Dwie sesje w tygodniu wystarczą: dwadzieścia–czterdzieści minut biegu ciągłego w tempie utrzymywanym przez godzinę albo ten sam czas w blokach ośmiu–dwunastu minut.",
      nl: "Drempelsnelheid stijgt door rustig werk net onder de drempel. Twee sessies per week volstaan: twintig tot veertig minuten doorlopen op een tempo dat je een uur volhoudt, of dezelfde tijd verdeeld in blokken van acht tot twaalf minuten.",
    },
    faqExtra: {
      en: "Every ten to twelve weeks, because threshold adaptations build slowly.",
      de: "Alle zehn bis zwölf Wochen, weil sich Schwellenanpassungen langsam entwickeln.",
      pl: "Co dziesięć–dwanaście tygodni, bo adaptacje progowe budują się powoli.",
      nl: "Elke tien tot twaalf weken, omdat drempelaanpassingen langzaam opbouwen.",
    },
  },
  {
    slug: "vertical-jump-standards",
    name: { en: "Vertical jump standards", de: "Sprunghöhe Normwerte", pl: "Normy wyskoku dosiężnego", nl: "Verticale sprong normwaarden" },
    metric: { en: "the countermovement jump", de: "der Countermovement-Jump", pl: "wyskok z zamachem", nl: "de countermovement jump" },
    protocol: {
      en: "Countermovement jump with hands on the hips, measured on a jump mat or with a phone app using flight time. Three attempts, best result counts. Keep the same measuring method every time you retest.",
      de: "Countermovement-Jump mit den Händen an der Hüfte, gemessen auf einer Sprungmatte oder per App über die Flugzeit. Drei Versuche, der beste zählt. Verwende bei jedem Retest dieselbe Messmethode.",
      pl: "Wyskok z zamachem z rękami na biodrach, mierzony na macie pomiarowej lub aplikacją na podstawie czasu lotu. Trzy próby, liczy się najlepsza. Przy każdym powtórnym teście używaj tej samej metody pomiaru.",
      nl: "Countermovement jump met de handen in de zij, gemeten op een sprongmat of met een app via de vluchttijd. Drie pogingen, de beste telt. Gebruik bij elke hertest dezelfde meetmethode.",
    },
    improve: {
      en: "Jump height follows leg strength and rate of force development. Squat and trap-bar deadlift for strength twice a week, then add low-volume plyometrics: three sets of five jumps, fully recovered, with an emphasis on landing quietly and pushing hard on the way up.",
      de: "Die Sprunghöhe folgt der Beinkraft und der Kraftentwicklungsrate. Zweimal pro Woche Kniebeuge und Trap-Bar-Kreuzheben für die Kraft, dazu Plyometrie mit geringem Umfang: drei Sätze à fünf Sprünge, vollständig erholt, mit Fokus auf leise Landung und kräftigen Abdruck.",
      pl: "Wysokość wyskoku zależy od siły nóg i tempa rozwijania siły. Dwa razy w tygodniu przysiad i martwy ciąg z gryfem trap dla siły, do tego plyometria o małej objętości: trzy serie po pięć wyskoków, w pełni wypoczęty, z naciskiem na ciche lądowanie i mocne odbicie.",
      nl: "Spronghoogte volgt beenkracht en krachtontwikkelingssnelheid. Twee keer per week squat en trap-bar deadlift voor kracht, aangevuld met plyometrie in laag volume: drie series van vijf sprongen, volledig hersteld, met nadruk op stil landen en hard afzetten.",
    },
    faqExtra: {
      en: "Monthly. Jump height is also a useful daily readiness check when you have a jump mat available.",
      de: "Monatlich. Die Sprunghöhe eignet sich mit Sprungmatte auch als täglicher Frischecheck.",
      pl: "Co miesiąc. Wysokość wyskoku to również dobry codzienny wskaźnik gotowości, jeśli masz matę pomiarową.",
      nl: "Maandelijks. Spronghoogte is met een sprongmat ook een bruikbare dagelijkse readiness-check.",
    },
  },
  {
    slug: "broad-jump-standards",
    name: { en: "Standing broad jump standards", de: "Standweitsprung Normwerte", pl: "Normy skoku w dal z miejsca", nl: "Verspringen vanuit stand normwaarden" },
    metric: { en: "the standing broad jump", de: "der Standweitsprung", pl: "skok w dal z miejsca", nl: "het verspringen vanuit stand" },
    protocol: {
      en: "Stand behind a line with feet shoulder-width apart, swing the arms and jump forward as far as possible, landing on both feet without falling backwards. Measure from the line to the nearest heel. Three attempts, best result counts.",
      de: "Hinter der Linie schulterbreit stehen, mit Armschwung so weit wie möglich nach vorn springen und beidbeinig landen, ohne nach hinten zu fallen. Gemessen wird von der Linie bis zur nächstgelegenen Ferse. Drei Versuche, der beste zählt.",
      pl: "Stań za linią w rozkroku na szerokość barków, zamachnij ramionami i skocz jak najdalej, lądując na obu stopach bez padania do tyłu. Mierz od linii do bliższej pięty. Trzy próby, liczy się najlepsza.",
      nl: "Sta achter een lijn met de voeten op schouderbreedte, zwaai de armen en spring zo ver mogelijk naar voren, landend op beide voeten zonder achterover te vallen. Meet van de lijn tot de dichtstbijzijnde hiel. Drie pogingen, beste telt.",
    },
    improve: {
      en: "This is horizontal power, the same quality that drives acceleration. Train hip hinges, sled pushes and bounding over 15 to 20 m. Two short sessions per week of six to eight quality jumps is enough to move the number over a block.",
      de: "Hier geht es um horizontale Schnellkraft, dieselbe Fähigkeit wie beim Antritt. Trainiere Hüftstreckübungen, Schlittenschübe und Sprunglauf über 15 bis 20 m. Zwei kurze Einheiten pro Woche mit sechs bis acht sauberen Sprüngen reichen, um den Wert im Verlauf eines Blocks zu verbessern.",
      pl: "To moc pozioma, ta sama cecha, która napędza przyspieszenie. Trenuj zawiasy biodrowe, pchanie sań i wieloskoki na 15–20 m. Dwie krótkie sesje w tygodniu po sześć–osiem dobrych skoków wystarczą, by poprawić wynik w ciągu bloku.",
      nl: "Dit is horizontale explosiviteit, dezelfde eigenschap die acceleratie aandrijft. Train hip hinges, slededuws en bounding over 15 tot 20 m. Twee korte sessies per week met zes tot acht kwaliteitssprongen volstaan om het getal binnen een blok te verbeteren.",
    },
    faqExtra: {
      en: "Every six to eight weeks. It needs no equipment, so it is easy to repeat at the club.",
      de: "Alle sechs bis acht Wochen. Der Test braucht keine Ausrüstung und lässt sich im Verein leicht wiederholen.",
      pl: "Co sześć do ośmiu tygodni. Nie wymaga sprzętu, więc łatwo powtórzyć go w klubie.",
      nl: "Elke zes tot acht weken. Er is geen materiaal nodig, dus makkelijk te herhalen bij de club.",
    },
  },
  {
    slug: "squat-strength-standards",
    name: { en: "Back squat strength standards", de: "Kniebeuge Kraftnormwerte", pl: "Normy siły w przysiadzie", nl: "Squat krachtnormwaarden" },
    metric: { en: "relative back squat strength", de: "die relative Kniebeugenkraft", pl: "siła względna w przysiadzie", nl: "relatieve squatkracht" },
    protocol: {
      en: "Values are one-rep maximum divided by body weight. Youth players should estimate the maximum from a set of three to five clean repetitions rather than testing a true single. Depth to at least parallel, with a spotter or safety bars.",
      de: "Die Werte sind das Einer-Maximum geteilt durch das Körpergewicht. Nachwuchsspieler schätzen das Maximum besser aus einem Satz mit drei bis fünf sauberen Wiederholungen, statt ein echtes Maximum zu testen. Mindestens bis zur Parallele, mit Sicherheitsablagen oder Partner.",
      pl: "Wartości to ciężar maksymalny na jedno powtórzenie podzielony przez masę ciała. Młodzi zawodnicy powinni oszacować maksimum z serii trzech–pięciu czystych powtórzeń zamiast testować prawdziwe jedno powtórzenie. Głębokość co najmniej do równoległości, z asekuracją.",
      nl: "De waarden zijn het één-herhalingsmaximum gedeeld door het lichaamsgewicht. Jeugdspelers schatten het maximum beter uit een set van drie tot vijf schone herhalingen dan met een echte maximaalpoging. Diepte minimaal tot parallel, met spotter of veiligheidsbeugels.",
    },
    improve: {
      en: "Strength grows with consistent, unspectacular work: two sessions a week, three to five sets of three to six repetitions, adding a little weight when all reps move well. Technique and full recovery matter more than chasing a new maximum every month.",
      de: "Kraft wächst durch konstante, unspektakuläre Arbeit: zwei Einheiten pro Woche, drei bis fünf Sätze à drei bis sechs Wiederholungen, mit kleinen Gewichtssteigerungen, wenn alle Wiederholungen sauber laufen. Technik und vollständige Erholung zählen mehr als ein neues Maximum jeden Monat.",
      pl: "Siła rośnie dzięki konsekwentnej, nieefektownej pracy: dwie sesje w tygodniu, trzy–pięć serii po trzy–sześć powtórzeń, z niewielkim dokładaniem ciężaru, gdy wszystkie powtórzenia idą dobrze. Technika i pełna regeneracja liczą się bardziej niż comiesięczna pogoń za rekordem.",
      nl: "Kracht groeit door consistent, onspectaculair werk: twee sessies per week, drie tot vijf series van drie tot zes herhalingen, met kleine gewichtsverhogingen als alle herhalingen goed lopen. Techniek en volledig herstel wegen zwaarder dan elke maand een nieuw maximum jagen.",
    },
    faqExtra: {
      en: "Every eight to twelve weeks, at the end of a strength block.",
      de: "Alle acht bis zwölf Wochen, am Ende eines Kraftblocks.",
      pl: "Co osiem–dwanaście tygodni, na koniec bloku siłowego.",
      nl: "Elke acht tot twaalf weken, aan het eind van een krachtblok.",
    },
  },
  {
    slug: "bench-press-standards",
    name: { en: "Bench press strength standards", de: "Bankdrücken Kraftnormwerte", pl: "Normy siły w wyciskaniu leżąc", nl: "Bankdrukken krachtnormwaarden" },
    metric: { en: "relative bench press strength", de: "die relative Bankdrückkraft", pl: "siła względna w wyciskaniu leżąc", nl: "relatieve bankdrukkracht" },
    protocol: {
      en: "One-rep maximum divided by body weight, bar touching the chest, feet flat, no bouncing. As with the squat, youth players estimate from a set of three to five repetitions instead of a true single.",
      de: "Einer-Maximum geteilt durch Körpergewicht, Stange berührt die Brust, Füße flach, kein Abfedern. Wie bei der Kniebeuge schätzen Nachwuchsspieler aus einem Satz mit drei bis fünf Wiederholungen statt eines echten Maximums.",
      pl: "Ciężar maksymalny na jedno powtórzenie podzielony przez masę ciała, sztanga dotyka klatki, stopy płasko, bez odbijania. Jak w przysiadzie, młodzi zawodnicy szacują wynik z serii trzech–pięciu powtórzeń.",
      nl: "Één-herhalingsmaximum gedeeld door lichaamsgewicht, stang raakt de borst, voeten plat, niet stuiteren. Net als bij de squat schatten jeugdspelers uit een set van drie tot vijf herhalingen.",
    },
    improve: {
      en: "Upper-body strength supports duels, throw-ins and landing control, so it belongs in the plan even for footballers. Two pressing sessions a week, balanced with the same volume of rowing and pulling work to keep the shoulders healthy.",
      de: "Oberkörperkraft hilft bei Zweikämpfen, Einwürfen und der Landungskontrolle und gehört daher auch bei Fußballern in den Plan. Zwei Drückeinheiten pro Woche, ausgeglichen mit demselben Volumen an Ruder- und Zugübungen, damit die Schultern gesund bleiben.",
      pl: "Siła górnej części ciała wspiera pojedynki, wrzuty i kontrolę lądowania, więc ma miejsce w planie także u piłkarzy. Dwie sesje pchania w tygodniu, zrównoważone taką samą objętością wiosłowania i ciągnięcia, by barki pozostały zdrowe.",
      nl: "Bovenlichaamskracht helpt bij duels, ingooien en landingscontrole en hoort dus ook bij voetballers in het plan. Twee duwsessies per week, gebalanceerd met evenveel roei- en trekwerk om de schouders gezond te houden.",
    },
    faqExtra: {
      en: "Every eight to twelve weeks, in the same session block as your squat retest.",
      de: "Alle acht bis zwölf Wochen, im selben Testblock wie der Kniebeugen-Retest.",
      pl: "Co osiem–dwanaście tygodni, w tym samym bloku co retest przysiadu.",
      nl: "Elke acht tot twaalf weken, in hetzelfde testblok als je squat-hertest.",
    },
  },
  {
    slug: "body-fat-standards",
    name: { en: "Body fat percentage standards", de: "Körperfettanteil Normwerte", pl: "Normy zawartości tkanki tłuszczowej", nl: "Vetpercentage normwaarden" },
    metric: { en: "body fat percentage", de: "der Körperfettanteil", pl: "zawartość tkanki tłuszczowej", nl: "het vetpercentage" },
    protocol: {
      en: "Measured by skinfold calipers at the same sites by the same tester, or by bioelectrical impedance under standard conditions: morning, fasted, well hydrated. The trend across measurements matters far more than any single value.",
      de: "Messung per Caliper an denselben Stellen durch dieselbe Person oder per Bioimpedanz unter Standardbedingungen: morgens, nüchtern, gut hydriert. Der Verlauf über mehrere Messungen zählt weit mehr als ein Einzelwert.",
      pl: "Pomiar fałdomierzem w tych samych miejscach przez tę samą osobę albo metodą bioimpedancji w warunkach standardowych: rano, na czczo, dobrze nawodniony. Trend między pomiarami znaczy dużo więcej niż pojedynczy wynik.",
      nl: "Gemeten met een huidplooimeter op dezelfde plekken door dezelfde tester, of met bio-impedantie onder standaardcondities: 's ochtends, nuchter, goed gehydrateerd. De trend over meerdere metingen telt veel zwaarder dan één losse waarde.",
    },
    improve: {
      en: "Body composition changes through food, not through extra running on top of a full football week. Keep protein high, build meals around whole foods, and aim for a small, sustainable energy deficit if you need to lose fat. Growing youth players should focus on eating enough, not on cutting.",
      de: "Die Körperzusammensetzung ändert sich über die Ernährung, nicht über zusätzliche Laufeinheiten neben einer vollen Fußballwoche. Halte die Proteinzufuhr hoch, baue Mahlzeiten aus unverarbeiteten Lebensmitteln und arbeite bei Bedarf mit einem kleinen, dauerhaft machbaren Energiedefizit. Wachsende Nachwuchsspieler sollten auf ausreichende Zufuhr achten statt auf Abnehmen.",
      pl: "Skład ciała zmienia się przez jedzenie, a nie przez dodatkowe bieganie obok pełnego tygodnia piłkarskiego. Utrzymuj wysokie białko, buduj posiłki z produktów nieprzetworzonych i stosuj mały, możliwy do utrzymania deficyt, jeśli chcesz zredukować tłuszcz. Rosnący zawodnicy powinni skupić się na jedzeniu wystarczająco dużo, a nie na redukcji.",
      nl: "Lichaamssamenstelling verandert via voeding, niet via extra hardlopen bovenop een volle voetbalweek. Houd de eiwitinname hoog, bouw maaltijden rond onbewerkte producten en werk zo nodig met een klein, vol te houden energietekort. Groeiende jeugdspelers richten zich op genoeg eten, niet op afvallen.",
    },
    faqExtra: {
      en: "Every four to six weeks, always with the same method and at the same time of day.",
      de: "Alle vier bis sechs Wochen, immer mit derselben Methode und zur selben Tageszeit.",
      pl: "Co cztery–sześć tygodni, zawsze tą samą metodą i o tej samej porze dnia.",
      nl: "Elke vier tot zes weken, steeds met dezelfde methode en op hetzelfde tijdstip.",
    },
  },
];

const build = (loc: L) => {
  const s = shared[loc];
  const items: Record<string, unknown> = {};

  for (const seed of ITEMS) {
    const name = seed.name[loc];
    const metric = seed.metric[loc];
    const def = BENCHMARKS.find((b) => b.slug === seed.slug)!;
    const hasPosition = def.tables.some((t) => t.rowKind === "position");

    const copy: Record<L, () => Record<string, unknown>> = {
      en: () => ({
        name,
        tagline: `What a good result looks like for ${metric}, by age group${hasPosition ? " and playing position" : ""}.`,
        metaTitle: `${name} by Age & Level | Valorform`,
        metaDescription: `Compare your result for ${metric} against developing, club, regional and elite standards${hasPosition ? " for every playing position" : ""}. Free reference table plus how to improve.`,
        intro: `This page shows what ${metric} looks like at four levels of play. Find your age group, read across, and you have an honest picture of where you stand. Use the "how to improve" section below to turn that picture into a plan.`,
        method: seed.protocol.en,
        improve: seed.improve.en,
        faq: [
          { q: "How accurate are these standards?", a: "They are guide rails drawn from published testing research and our own diagnostics in Munich. Expect a spread of a few percent between testing setups, so always compare a result with your own previous result measured the same way." },
          { q: "How often should I retest?", a: seed.faqExtra.en },
          { q: "What if I am below the standard for my age?", a: "That is information, not a verdict. Youth athletes mature at different rates, and one weak quality rarely limits a career. Train the quality deliberately for eight to twelve weeks and retest before drawing conclusions." },
        ],
      }),
      de: () => ({
        name,
        tagline: `Was ein guter Wert für ${metric} ist – nach Altersklasse${hasPosition ? " und Spielposition" : ""}.`,
        metaTitle: `${name} nach Alter & Niveau | Valorform`,
        metaDescription: `Vergleiche dein Ergebnis für ${metric} mit Werten für Aufbau, Verein, Regional und Elite${hasPosition ? " – für jede Spielposition" : ""}. Kostenlose Tabelle plus Tipps zur Verbesserung.`,
        intro: `Diese Seite zeigt, wie ${metric} auf vier Spielniveaus aussieht. Suche deine Altersklasse, lies die Zeile entlang, und du hast ein ehrliches Bild deines Standes. Der Abschnitt zur Verbesserung macht daraus einen Plan.`,
        method: seed.protocol.de,
        improve: seed.improve.de,
        faq: [
          { q: "Wie genau sind diese Normwerte?", a: "Sie sind Orientierungswerte aus veröffentlichter Testforschung und unserer eigenen Diagnostik in München. Zwischen Testaufbauten liegen einige Prozent Unterschied, vergleiche deshalb immer mit deinem eigenen, gleich gemessenen Vorwert." },
          { q: "Wie oft sollte ich nachtesten?", a: seed.faqExtra.de },
          { q: "Was, wenn ich unter dem Normwert liege?", a: "Das ist eine Information, kein Urteil. Nachwuchsathleten entwickeln sich unterschiedlich schnell, und eine schwache Fähigkeit begrenzt selten eine Karriere. Trainiere sie acht bis zwölf Wochen gezielt und teste erneut, bevor du Schlüsse ziehst." },
        ],
      }),
      pl: () => ({
        name,
        tagline: `Jak wygląda dobry wynik w kategorii ${metric} według wieku${hasPosition ? " i pozycji" : ""}.`,
        metaTitle: `${name} według wieku i poziomu | Valorform`,
        metaDescription: `Porównaj swój wynik (${metric}) z normami dla poziomu rozwojowego, klubowego, regionalnego i elity${hasPosition ? " dla każdej pozycji" : ""}. Darmowa tabela i wskazówki, jak się poprawić.`,
        intro: `Ta strona pokazuje, jak wygląda ${metric} na czterech poziomach gry. Znajdź swoją kategorię wiekową, przeczytaj wiersz i masz uczciwy obraz swojego poziomu. Sekcja o poprawie zamienia ten obraz w plan.`,
        method: seed.protocol.pl,
        improve: seed.improve.pl,
        faq: [
          { q: "Jak dokładne są te normy?", a: "To wartości orientacyjne z opublikowanych badań i z naszej diagnostyki w Monachium. Między różnymi protokołami występuje kilkuprocentowy rozrzut, więc zawsze porównuj wynik z własnym wcześniejszym pomiarem wykonanym tak samo." },
          { q: "Jak często powtarzać test?", a: seed.faqExtra.pl },
          { q: "Co, jeśli jestem poniżej normy dla mojego wieku?", a: "To informacja, nie wyrok. Młodzi zawodnicy dojrzewają w różnym tempie, a jedna słabsza cecha rzadko przesądza o karierze. Trenuj ją świadomie przez osiem–dwanaście tygodni i powtórz test, zanim wyciągniesz wnioski." },
        ],
      }),
      nl: () => ({
        name,
        tagline: `Hoe een goed resultaat voor ${metric} eruitziet, per leeftijdsgroep${hasPosition ? " en positie" : ""}.`,
        metaTitle: `${name} per leeftijd en niveau | Valorform`,
        metaDescription: `Vergelijk je resultaat voor ${metric} met normen voor ontwikkeling, clubniveau, regionaal en elite${hasPosition ? " per positie" : ""}. Gratis tabel plus tips om te verbeteren.`,
        intro: `Deze pagina laat zien hoe ${metric} eruitziet op vier speelniveaus. Zoek je leeftijdsgroep, lees de rij en je hebt een eerlijk beeld van waar je staat. Het onderdeel over verbeteren maakt daar een plan van.`,
        method: seed.protocol.nl,
        improve: seed.improve.nl,
        faq: [
          { q: "Hoe nauwkeurig zijn deze normen?", a: "Het zijn richtlijnen uit gepubliceerd testonderzoek en onze eigen diagnostiek in München. Tussen testopstellingen zit enkele procenten verschil, dus vergelijk altijd met je eigen eerdere meting volgens dezelfde methode." },
          { q: "Hoe vaak moet ik hertesten?", a: seed.faqExtra.nl },
          { q: "Wat als ik onder de norm voor mijn leeftijd zit?", a: "Dat is informatie, geen oordeel. Jeugdspelers rijpen in verschillend tempo en één zwakkere eigenschap bepaalt zelden een carrière. Train die eigenschap acht tot twaalf weken gericht en hertest voordat je conclusies trekt." },
        ],
      }),
    };

    items[seed.slug] = copy[loc]();
  }

  return { ...s, items };
};

for (const loc of LOCALES) {
  const file = `src/i18n/locales/${loc}.json`;
  const json = JSON.parse(readFileSync(file, "utf8"));
  json.benchmarks = build(loc);
  writeFileSync(file, JSON.stringify(json, null, 2) + "\n");
  console.log(`updated ${file} (benchmarks: ${ITEMS.length} items)`);
}
