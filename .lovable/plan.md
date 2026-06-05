## Scope

A site-wide pricing + currency overhaul. Confirm before I start — this touches ~10 files.

### 1. Currency base → EUR (with CHF for German site)
- `src/hooks/useCurrencyFormat.tsx`:
  - Switch exchange-rate base from GBP to **EUR** (`api.exchangerate-api.com/v4/latest/EUR`).
  - All hardcoded prices in components are now treated as EUR values (no conversion for EUR locale).
  - Add **CHF** to the rates map. For the German locale, default currency becomes CHF (live converted from EUR). Add a small selector in the German header so users can switch DE between € and CHF (mirroring the existing GBP/USD English selector pattern).
  - English selector keeps £ / $ but now both are converted from EUR base.
- `src/i18n/locales/de.json`: set `currency.code = "CHF"`, `currency.symbol = "CHF"`, format `1 234 CHF` (symbol after, like EUR/PLN).
- Payment flow note: Stripe price IDs are fixed GBP — switching the **displayed** currency to EUR is straightforward, but actually **charging in EUR** requires recreating every Stripe Product/Price in EUR and remapping `src/lib/stripePrices.ts`. I will (a) update displayed prices to the EUR figures you provided and (b) flag that Stripe checkout will still charge the old GBP price IDs until new EUR prices are created in Stripe. Want me to also create the new EUR Stripe prices via the Stripe tool in a follow-up step?

### 2. Hide monthly plans except Nutrition & Gym Training
- `src/pages/ViewPlans.tsx`: remove/hide the Fitness Enthusiast, Elite Athletes, Football, and Premium Elite monthly subscription sections. Keep only Nutrition monthly + Gym monthly.
- `src/pages/NormalPeople.tsx` & `src/pages/EliteAthletes.tsx`: hide their monthly periodized plan sections.
- `src/pages/categories/*.tsx`: hide monthly plan blocks except on Nutrition/Gym category pages.

### 3. Hide "Premium Elite Plans (2 In-Person/Component/Week)"
- Remove that entire tier card from EliteAthletes + EliteAthletesCategory + ViewPlans.

### 4. Remove "6mo: 1 in-person/month" / "12mo: 2 in-person/month"
- Strip those bullet lines from Nutrition 2-Pack and 3-Pack descriptions in ViewPlans + Nutrition.tsx.

### 5. Update all displayed prices to the new EUR values you provided
Assessments, Football Solo/Dual/Trio, Striker Pro, Athletic Solo/Dual/Trio, Nutrition (one-time + monthly), Gym monthly + Solo packs. I'll match every line item from your message exactly.

### 6. Football packages (new)
- Add Solo/Dual/Trio/Striker session packs (1/5/10/20) to `FootballTrainingCategory.tsx` at the EUR prices listed.

### 7. Athletic copy update
- Add line in AthleticTrainingCategory "What it is" mentioning movement-pattern and running-technique assessment.

### Files to edit
- `src/hooks/useCurrencyFormat.tsx`
- `src/components/CurrencySelector.tsx` (extend to DE: EUR/CHF)
- `src/i18n/locales/de.json` (+ en/nl/pl currency keys stay as-is for their locales)
- `src/pages/ViewPlans.tsx`
- `src/pages/NormalPeople.tsx`
- `src/pages/EliteAthletes.tsx`
- `src/pages/categories/AthleticTrainingCategory.tsx`
- `src/pages/categories/FootballTrainingCategory.tsx`
- `src/pages/categories/EliteAthletesCategory.tsx`
- `src/pages/categories/NormalPeopleCategory.tsx`
- `src/pages/services/Nutrition.tsx`
- `src/pages/services/GymTraining.tsx`
- `src/pages/services/FootballTraining.tsx`

### Open questions
1. **Stripe charging currency** — do you want me to (a) just update the displayed EUR/CHF numbers now (checkout still charges old GBP prices), or (b) also create fresh EUR Stripe Products/Prices and rewire `stripePrices.ts`? Option (b) is the only way clients are *actually* charged in €.
2. **DE currency default** — should German visitors see CHF by default (with a € toggle), or € by default (with a CHF toggle)? Your point 6 reads like CHF support, not CHF default.
3. **"Hide all other plans"** — confirm I should fully remove the Elite Athletes pricing tiers and Fitness Enthusiast periodized plans from `ViewPlans`, not just collapse them.

Reply with answers (or "go ahead with your best guess") and I'll execute.