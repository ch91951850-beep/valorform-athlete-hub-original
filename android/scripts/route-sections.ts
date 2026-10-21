/**
 * Per-route descriptive copy injected into the prerendered #seo-fallback block.
 *
 * Why this file exists:
 *  - Screaming Frog and most crawlers read the STATIC HTML, not the hydrated SPA.
 *    Static pages were flagged as thin (26-56 words), missing <h2>, and "very hard"
 *    to read on the Flesch scale.
 *  - Each entry below adds 4 short H2 sections per route. Copy is written in plain
 *    language with short sentences (target Flesch reading-ease 60+) and pushes each
 *    static page past the 200-word threshold.
 *
 * Style rules when editing:
 *  - Sentences under ~15 words. Prefer common words over jargon.
 *  - Explain the football / athletic benefit, not just the lab terminology.
 *  - Exactly one <h1> per page (owned by prerender-routes.ts) — only H2s here.
 */

export interface RouteSection {
  h2: string;
  p: string;
}

const CTA = (what: string): RouteSection => ({
  h2: "Book in Munich or Online",
  p: `You can book ${what} at our studio in Munich East. We also coach athletes fully online. Sessions run in English, German, Polish and Dutch. Pick a time that fits your school, work or match schedule. Ask us anything first — the contact form on the home page reaches a coach directly. We reply within one working day.`,
});

export const ROUTE_SECTIONS: Record<string, RouteSection[]> = {
  "/": [
    {
      h2: "What Valorform Does",
      p: "Valorform is a training studio in Munich. We coach football players, athletes and everyday people. Every plan starts with a test, not a guess. We measure your fitness, your strength and your body. Then we build a plan around those numbers. You retest every few weeks. That way you can see if the work is paying off.",
    },
    {
      h2: "Football and Athletic Training",
      p: "Most of our athletes play football. They want to be faster, stronger and fitter for match day. We train sprint speed, acceleration, change of direction and running form. We add gym work that carries over to the pitch. Young players get age-safe loads. Adults get plans that fit around work and family life.",
    },
    {
      h2: "Testing You Can Trust",
      p: "We run VO2 max tests, lactate step tests and body composition scans. A watch can be off by ten to fifteen percent. Lab data is not. Your test gives you clear training zones. You then know how easy your easy days should be. You also know how hard your hard days need to be.",
    },
    CTA("a first session or a test"),
  ],
  "/areas-of-expertise": [
    {
      h2: "Ten Services, One System",
      p: "We offer ten services. They are Evaluation, Fat Analysis, Football Training, Full Body Weight Analysis, Gym Training, Lactate Test, Nutrition, Performance Diagnostic, Psychology and VO2 Max Test. They are not separate products. They feed one plan. A test tells us where you are. Coaching moves you forward. A retest proves it worked.",
    },
    {
      h2: "Where to Start",
      p: "New athletes usually start with an Evaluation. It is short and simple. We look at how you move, how strong you are and how fit you are. Football players often add a sprint and change of direction check. Endurance athletes usually add a lactate test. We tell you what you need, not what costs most.",
    },
    {
      h2: "Who We Coach",
      p: "We coach youth football players and their parents. We coach adult amateur athletes with a race or a season ahead. We also coach busy people who just want to feel fit again. You do not need a background in sport. You only need a goal and a few hours a week.",
    },
    CTA("any service on this page"),
  ],
  "/view-plans": [
    {
      h2: "How Our Plans Work",
      p: "Every plan is monthly and periodized. That means the load changes on purpose over the weeks. You build, you push, then you recover. Each month we check your progress. Every two months we run a bigger review. If the data moves the wrong way, we change the plan. You never repeat a block that did not work.",
    },
    {
      h2: "Choosing the Right Pack",
      p: "Pack 1 covers the basics. Pack 2 adds more contact time and more testing. Pack 3 adds the full diagnostic set and closer support. Football players can pick Solo, Dual, Trio or Striker Pro. Elite athletes have a two-tier system with discounts when you pay upfront. Nothing is locked. You can move up or down.",
    },
    {
      h2: "Clear Prices, No Surprises",
      p: "Prices are shown in your currency. We convert live from our base price. You see the full plan details before you add anything to the cart. There are no joining fees and no hidden extras. Payment works by card, Wise, Revolut, Google Pay and Apple Pay.",
    },
    CTA("any plan listed here"),
  ],
  "/elite-athletes": [
    {
      h2: "Built for Competitive Athletes",
      p: "This pathway is for athletes with a season or a race to win. You already train hard. The goal now is to train right. We test first, then build blocks that peak at the right time. Nothing is copied from a template. Your plan comes from your own numbers.",
    },
    {
      h2: "The Data Behind Each Block",
      p: "We use three anchors. VO2 max shows your ceiling. Lactate thresholds show where your zones sit. Body composition shows how your weight is made up. We retest at the end of each block. The next block is then rebuilt on fresh data, not on last season's plan.",
    },
    {
      h2: "Two Tiers and Upfront Discounts",
      p: "There are two tiers. The higher tier adds more contact time and more testing. Pay for a longer block upfront and you save ten, fifteen or twenty percent. You can train in Munich or fully online. Online athletes get the same plan and the same review calls.",
    },
    CTA("an elite athlete block"),
  ],
  "/normal-people": [
    {
      h2: "For People Starting Again",
      p: "You do not need to be an athlete to train like one. Many of our clients are starting over after years away from sport. Some are busy parents. Some sit at a desk all week. We meet you where you are. The first weeks are about habits and safe movement, not heavy loads.",
    },
    {
      h2: "What the First Month Looks Like",
      p: "We start with a short assessment. We check how you move and how fit you are. Then we set two or three simple goals. Your week gets a clear plan with set days and set sessions. We check in every month. If life gets busy, we shrink the plan instead of dropping it.",
    },
    {
      h2: "Progress You Can See",
      p: "We track body composition, strength and cardio fitness. You get the numbers in plain words. No shame, no crash diets and no guesswork. Small wins add up fast when the plan fits your week.",
    },
    CTA("a first fitness session"),
  ],
  "/reviews": [
    {
      h2: "Real People, Real Numbers",
      p: "Every case study here features an amateur athlete or a fitness enthusiast. We do not use paid pros. We show the starting point, the plan and the result. Where we have test data, we show the before and after. That includes VO2 max, threshold pace, body fat and strength numbers.",
    },
    {
      h2: "How We Build a Case Study",
      p: "Each story follows the same steps. First the starting point. Then the assessment. Then the training plan and the timeline. Then the measured change. We also add what we learned and what we would do differently. That last part matters more than the highlight reel.",
    },
    {
      h2: "Why Case Studies Help You Choose",
      p: "Reading a case study tells you what to expect. You see how long change takes. You see how many sessions a week it needs. You also see the setbacks. That makes it easier to pick a plan that fits your own life.",
    },
    CTA("a plan like the ones shown here"),
  ],
  "/personal-trainer-munich": [
    {
      h2: "Personal Training in Munich",
      p: "We coach one to one in Munich East. Sessions run in the studio, outdoors or online. Your coach plans every session in advance. You get form checks, clear cues and a written plan for the days between sessions. Training is in German, English, Polish or Dutch.",
    },
    {
      h2: "Leistungsdiagnostik als Basis",
      p: "Jedes Training startet mit Daten. Wir messen VO2 max, Laktat und Körperzusammensetzung. Daraus entstehen klare Trainingsbereiche. Danach bauen wir einen periodisierten Plan. Alle vier bis acht Wochen testen wir erneut. So siehst du schwarz auf weiss, was sich verändert hat.",
    },
    {
      h2: "Who Books a Personal Trainer Here",
      p: "Football players who want more speed on the pitch. Runners chasing a personal best. Adults who want to lose fat and keep muscle. Office workers with back pain who need safe strength work. Each group gets a different plan, but the same method.",
    },
    CTA("a personal training session in Munich"),
  ],
  "/categories/normal-people": [
    {
      h2: "Monthly Plans for Everyday Fitness",
      p: "These plans run month by month. Each month has a clear focus. You build a base first. Then you add strength and pace. Rest weeks are planned, not accidental. You always know what the week ahead looks like.",
    },
    {
      h2: "What Each Pack Includes",
      p: "Pack 1 gives you the core plan and a monthly check-in. Pack 2 adds more coaching time and a body composition scan. Pack 3 adds the full test set and closer support between sessions. Every pack builds on the one below it.",
    },
    {
      h2: "Check-Ins and Reviews",
      p: "We check in once a month. We run a bigger review every two months. In the review we compare your numbers with the last block. Then we change the plan where it needs changing. Lost sessions do not carry over, so the schedule stays honest.",
    },
    CTA("a fitness enthusiast plan"),
  ],
  "/categories/elite-athletes": [
    {
      h2: "Periodized Blocks for Peak Season",
      p: "Your year is split into blocks. Each block has one job. Some build volume. Some build speed. Some are there to let you recover and absorb the work. We plan the peak backwards from your key date. That keeps you fresh when it counts.",
    },
    {
      h2: "Testing Between Blocks",
      p: "At the end of each block we retest. We look at VO2 max, lactate thresholds and body composition. Then we compare the numbers with the block goal. If a zone has moved, your new zones move with it. Nothing is left on old data.",
    },
    {
      h2: "Discounts for Longer Commitments",
      p: "Longer blocks cost less per month. You save ten, fifteen or twenty percent when you pay upfront. There are two tiers to choose from. The higher tier adds more contact time and more diagnostics.",
    },
    CTA("an elite athlete plan"),
  ],
  "/categories/football-training": [
    {
      h2: "Individual Football Coaching",
      p: "Football sessions last forty five minutes and run once a week. That length keeps quality high. We work on first touch, passing under pressure, finishing and one against one play. Every drill has a match situation behind it. Players leave with one clear thing to practise.",
    },
    {
      h2: "Solo, Dual, Trio and Striker Pro",
      p: "Solo is one to one. Dual and Trio let friends or teammates train together. Striker Pro focuses on finishing and movement in the box. There is also a Premium monthly tier with more support. Team sessions are available on request.",
    },
    {
      h2: "Athletic Work That Fits Football",
      p: "Skill is only half the job. We add sprint work, change of direction and jump training. Gym work builds the strength behind those actions. Young players get loads that suit their age and stage. Late arrivals over ten minutes count as a used session, so we start on time.",
    },
    CTA("a football coaching session"),
  ],
  "/categories/athletic-training": [
    {
      h2: "The Four Pillars",
      p: "Athletic training here rests on four pillars. Endurance keeps you going late in a match. Strength gives you a base for power. Speed turns that base into acceleration. Running technique makes all of it cheaper in energy. We train all four in one plan.",
    },
    {
      h2: "How a Training Week Looks",
      p: "A typical week has one speed day, one strength day and one endurance day. Technique work is short and comes before you get tired. Recovery days are part of the plan. We adjust the week around your matches and your school or work load.",
    },
    {
      h2: "Measuring Athletic Progress",
      p: "We time sprints over five, ten, twenty and thirty metres. We test jumps for power. We track strength relative to your body weight. Endurance is checked with field or lab tests. You see the same numbers again after each block.",
    },
    CTA("an athletic training plan"),
  ],
  "/services/evaluation": [
    {
      h2: "Who Is It For",
      p: "The evaluation is for anyone starting with us. It suits football players, runners and complete beginners. It is also useful if you have trained for years without ever testing. You get a clear picture of where you stand today.",
    },
    {
      h2: "Why Testing First Matters",
      p: "Training without data is guessing. A test shows your weak link. For one player that is strength. For another it is fitness or movement quality. Fixing the weak link gives the fastest gain. It also keeps you away from work you do not need.",
    },
    {
      h2: "What Happens on the Day",
      p: "We start with a short talk about your goals and your history. Then we check how you move. Then we test strength and fitness with simple, safe tests. You get your results explained in plain words. You also get the first steps of a plan.",
    },
    CTA("an evaluation session"),
  ],
  "/services/fat-analysis": [
    {
      h2: "Why Body Composition Matters in Sport",
      p: "Your scale weight hides the important part. Two players can weigh the same and perform very differently. What matters is how much of that weight is muscle. Muscle drives sprint speed and jump height. Extra fat mass has to be carried for ninety minutes.",
    },
    {
      h2: "What We Measure",
      p: "We measure fat mass, lean mass and how they are spread across the body. We repeat the test under the same conditions each time. That makes the trend reliable. One reading is a snapshot. Three readings tell a story.",
    },
    {
      h2: "How We Use the Result",
      p: "If you lose weight but also lose muscle, the plan changes. We adjust protein, calories and gym work. Young athletes are handled carefully. Growth comes first, and we never chase low body fat in youth players.",
    },
    CTA("a body composition analysis"),
  ],
  "/services/football-training": [
    {
      h2: "Who Is It For",
      p: "This is for football players who want more than team training. Youth players use it to close a gap. Adult amateurs use it to sharpen skills they never drilled. Goalkeepers and strikers can book focused sessions. Parents are welcome to watch.",
    },
    {
      h2: "What We Work On",
      p: "First touch, passing angles, finishing and one against one duels. We also work on scanning and decision speed. Every drill copies a real match moment. Sessions are forty five minutes, once a week, so quality stays high.",
    },
    {
      h2: "How It Improves Match Performance",
      p: "Skill under pressure is what shows up on Saturday. Repeating an action in a game-like drill makes it automatic. Add sprint and strength work and the same skill happens faster. That is how technical work turns into goals and assists.",
    },
    CTA("a football individual session"),
  ],
  "/services/full-body-weight": [
    {
      h2: "What the Analysis Shows",
      p: "This test breaks your weight into parts. You see muscle, fat and water. You also see how they are spread left to right. That matters after an injury. A big gap between sides is a warning sign worth training away.",
    },
    {
      h2: "Why Athletes Track It",
      p: "Power is strength divided by weight. Two athletes with the same squat perform differently if one carries more useless weight. Tracking the split tells you whether a diet is working or costing you muscle.",
    },
    {
      h2: "How Often to Retest",
      p: "Every four to eight weeks is enough. Test at the same time of day and in a similar state. We record the conditions so results stay comparable. Then we plot the trend instead of reacting to one number.",
    },
    CTA("a full body weight analysis"),
  ],
  "/services/gym-training": [
    {
      h2: "Who Is It For",
      p: "Gym training suits football players, athletes and adults who want to get stronger safely. Beginners are welcome. So are lifters who have stalled. Youth players train with loads that suit their age.",
    },
    {
      h2: "Transfer to the Pitch",
      p: "The gym is a tool, not the goal. Squats and hinges build the force behind a sprint. Single leg work protects knees during turns. Jump and throw work teaches you to use that force fast. Every exercise has a reason on the pitch.",
    },
    {
      h2: "How Sessions Run",
      p: "You get a written plan for each week. In session we coach technique first, then load. We record your key lifts. Progress is measured against your body weight, not just the bar. Recovery days are written into the plan.",
    },
    CTA("a gym training session"),
  ],
  "/services/lactate-test": [
    {
      h2: "What a Lactate Test Tells You",
      p: "We take small blood samples as the effort goes up. From those we find two points. The first is where easy training ends. The second is the pace you could hold for about an hour. Those two points set all of your zones.",
    },
    {
      h2: "Why Formulas Are Not Enough",
      p: "The old age based heart rate formulas can miss your real threshold by ten to twenty beats. That is the difference between an easy run and a hard one. Testing removes the guess. Your zones then belong to you, not to an average.",
    },
    {
      h2: "How to Train With the Result",
      p: "Most of your volume sits below the first point. Tempo work sits between the two. Cruise intervals sit at the second point. Short hard intervals sit above it. We write the paces and heart rates on your plan.",
    },
    CTA("a lactate threshold test"),
  ],
  "/services/nutrition": [
    {
      h2: "Who Is It For",
      p: "Nutrition coaching suits football players, endurance athletes and anyone changing body composition. Parents of youth players often book it too. You do not need a strict diet. You need a plan you can keep during a busy week.",
    },
    {
      h2: "What We Focus On",
      p: "We start with total energy. Then protein, spread across the day. Then carbohydrate timed around training and matches. Fats and micronutrients come next. Iron, vitamin D and calcium get extra attention in athletes.",
    },
    {
      h2: "Match Day Fuelling",
      p: "Eat a familiar carbohydrate rich meal about three hours before kick off. Top up at half time. Get protein and carbs in soon after the final whistle. Drink to thirst and add salt in hot weather. We put exact amounts in your plan.",
    },
    CTA("a nutrition consultation"),
  ],
  "/services/performance-diagnostic": [
    {
      h2: "The Full Diagnostic Package",
      p: "This is our most complete test day. It combines cardio testing, strength testing and body composition. We also look at how you move. You leave with one report that ties everything together. The price is 349 euro.",
    },
    {
      h2: "Why Book the Full Set",
      p: "Single tests answer single questions. The full set shows how the parts interact. Maybe your engine is fine but your legs are weak. Maybe the opposite is true. Knowing which one it is saves months of wasted training.",
    },
    {
      h2: "What You Get Afterwards",
      p: "You get a written report in plain language. It lists your zones, your strength numbers and your body composition. It also lists the three things to fix first. We then build your training block around those three things.",
    },
    CTA("a full performance diagnostic"),
  ],
  "/services/psychology": [
    {
      h2: "Why It Matters in Football",
      p: "Matches are decided by decisions as much as by legs. Players freeze, rush or hide when pressure rises. Sport psychology work trains the mind like a muscle. You practise focus, routines and self talk until they hold up on match day.",
    },
    {
      h2: "What We Work On",
      p: "Pre match routines that calm nerves. Refocus cues after a mistake. Confidence built on evidence, not hype. Goal setting that keeps motivation steady over a long season. Sleep and stress habits that protect recovery.",
    },
    {
      h2: "Who Benefits Most",
      p: "Young players who train well but underperform in games. Athletes coming back from injury. Anyone who loses focus late in a match. Parents also get guidance on how to support without adding pressure.",
    },
    CTA("a sport psychology session"),
  ],
  "/services/vo2-max": [
    {
      h2: "What VO2 Max Means",
      p: "VO2 max is how much oxygen your body can use each minute. It sets the ceiling on your endurance. A higher value means you recover faster between sprints. In football that shows up in the last twenty minutes of a match.",
    },
    {
      h2: "How the Test Works",
      p: "You run or cycle while the effort rises step by step. A mask measures every breath. The test lasts around ten to fifteen minutes. It is hard but safe, and a coach is with you the whole time.",
    },
    {
      h2: "What You Do With the Number",
      p: "The test also gives your ventilatory thresholds. Those set your training zones. Most athletes gain ten to twenty percent in eight to twelve weeks of the right work. That work is a mix of easy volume and short hard intervals.",
    },
    CTA("a VO2 max test"),
  ],
  "/guides/vo2-max": [
    {
      h2: "Estimating VO2 Max Without a Lab",
      p: "Field tests give a useful estimate. The Cooper test asks you to run as far as you can in twelve minutes. A shuttle test works well for team sports. Both give a number you can track over time. They are less exact than a lab test.",
    },
    {
      h2: "What Counts as a Good Score",
      p: "Scores depend on age, sex and sport. A trained amateur football player often sits in the mid fifties. Untrained adults sit much lower. The absolute number matters less than the direction it moves.",
    },
    {
      h2: "How to Raise It",
      p: "Build a large easy base first. Then add four to six intervals of three to five minutes near your top effort. Keep one threshold session a week. Sleep and fuel properly. Retest after eight to twelve weeks.",
    },
    CTA("a lab VO2 max test"),
  ],
  "/imprint": [
    {
      h2: "Who Runs This Website",
      p: "This site belongs to Valorform, a sports performance studio in Munich, Germany. Our address is Ingeborg-Bachmann-Strasse, 81829 Munich. You can reach us by phone or through the contact form on the home page. We reply within one working day.",
    },
    {
      h2: "What We Offer",
      p: "We provide personal training, football coaching, athletic training, sports nutrition and performance testing. Services run in person in Munich and online worldwide. We coach in English, German, Polish and Dutch.",
    },
    {
      h2: "Content and Liability",
      p: "We check the content on this site with care. Even so, we cannot guarantee that every detail stays current. Links to other sites lead to content we do not control. Training and nutrition advice here is general and does not replace medical advice.",
    },
  ],
  "/terms": [
    {
      h2: "Booking and Payment",
      p: "You book sessions and plans through this website. Prices are shown before you pay. We accept card, Wise, Revolut, Google Pay and Apple Pay. Our base currency is converted live to your currency. You get a receipt by email after every purchase.",
    },
    {
      h2: "Attendance and Cancellations",
      p: "Please arrive on time. If you are more than ten minutes late, the session counts as used. Missed sessions do not carry over into the next month. Tell us as early as you can if you need to move a session.",
    },
    {
      h2: "Plans and Changes",
      p: "Monthly plans renew unless you cancel. You can move up or down a tier between months. We may update these terms. The version on this page is always the current one.",
    },
  ],
  "/cookies": [
    {
      h2: "What Cookies We Use",
      p: "We use a small number of cookies. Some are needed to keep you logged in and to remember your cart. Others help us count visits so we can improve the site. We also store your language choice so pages open in the right language.",
    },
    {
      h2: "Your Choices",
      p: "You choose which cookies to allow when you first visit. You can change your mind at any time. Blocking analytics cookies does not break the site. Blocking essential cookies may stop login and checkout from working.",
    },
    {
      h2: "Third Party Tools",
      p: "We use Google Analytics to understand traffic. We use Stripe to take payments safely. Both set their own cookies. We do not sell your data to anyone.",
    },
  ],
  "/sitemap": [
    {
      h2: "Find Every Page",
      p: "This page lists every public page on the Valorform website. Use it if you cannot find something in the menu. Links are grouped by topic. Each link uses plain wording so you know where it leads.",
    },
    {
      h2: "Main Sections",
      p: "The main sections are services, coaching plans, categories, local pages, guides and resources. Services cover testing and coaching. Plans cover pricing. Local pages cover Munich and the districts around it.",
    },
    {
      h2: "Still Stuck",
      p: "If a page is missing or a link is broken, tell us. The contact form on the home page reaches a coach directly. We fix broken links quickly.",
    },
  ],
  "/blog/improve-vo2max": [
    {
      h2: "Why the Number Matters",
      p: "VO2 max sets the ceiling on your endurance. A higher value means you recover faster between sprints. Football players feel it late in a match. Runners feel it on the last climb. It is not the only thing that matters, but it is a good place to start.",
    },
    {
      h2: "Test It Properly",
      p: "A watch estimate can be off by ten to fifteen percent. A lab test measures every breath instead. It also gives your two ventilatory thresholds. Those set the zones you will actually train in. Retest after eight to twelve weeks.",
    },
    {
      h2: "The Training That Works",
      p: "Build a big easy base first. Most of your week should feel comfortable. Then add four to six intervals of three to five minutes near your top effort. Keep one threshold session. Sleep well and eat enough. Gains of ten to twenty percent are normal.",
    },
  ],
  "/blog/lactate-threshold-training": [
    {
      h2: "Two Points That Shape Your Week",
      p: "A step test gives two anchors. The first marks the top of easy training. The second is the pace you can hold for about an hour. Everything in your plan sits above, below or between those two points.",
    },
    {
      h2: "Why Formulas Miss",
      p: "Age based heart rate formulas can be off by ten to twenty beats. That turns an easy run into a hard one without you noticing. Over weeks that stops progress. A test gives you your own numbers instead of an average.",
    },
    {
      h2: "How to Use Your Zones",
      p: "Keep most volume below the first point. Use tempo work between the two. Run cruise intervals at the second point. Save short hard intervals for above it. Retest after each training block and update the paces.",
    },
  ],
  "/blog/nutrition-for-endurance": [
    {
      h2: "Most Athletes Eat Too Little",
      p: "Under fuelling is more common than over fuelling. Low energy hurts sleep, mood and recovery first. Performance drops later. Fixing intake often gives a bigger gain than adding another session.",
    },
    {
      h2: "Simple Daily Targets",
      p: "Match carbohydrate to the day. Easy days need less, hard days need more. Aim for around one point six to two grams of protein per kilo. Spread it over four meals. Keep fat at a fifth to a third of intake.",
    },
    {
      h2: "Race and Match Day",
      p: "Eat a familiar carbohydrate rich meal about three hours before. Take thirty to sixty grams of carbohydrate per hour during long efforts. Drink to thirst and add salt when it is hot. Never try something new on the day.",
    },
  ],
  "/blog": [
    {
      h2: "What You Will Find Here",
      p: "This is our resource library. We write about football speed, strength work, endurance and nutrition. Articles are written by the coaches who run the sessions. Each one ends with a clear next step you can use this week.",
    },
    {
      h2: "How Often We Publish",
      p: "A new article goes live each week. Older articles get updated when the evidence changes. Every article links to the services and guides that go with it. That way you can go deeper without searching.",
    },
    {
      h2: "Who It Is For",
      p: "Football players, parents, coaches and adult amateur athletes. We keep the language simple. Where we use a technical term, we explain it in one line.",
    },
  ],
};

export default ROUTE_SECTIONS;
