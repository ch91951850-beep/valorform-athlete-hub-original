// Deno test for the pure rotation logic used by send-daily-newsletter.
// Runs with: `deno test supabase/functions/send-daily-newsletter/rotation.test.ts`
import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { pickNextTopic, TOPICS } from "../_shared/newsletter-tips.ts";

Deno.test("single-topic subscriber always gets that topic", () => {
  for (let i = 0; i < 10; i++) {
    assertEquals(pickNextTopic(["nutrition"], i), "nutrition");
  }
});

Deno.test("three-topic subscriber cycles nutrition -> performance -> psychology", () => {
  const seq = [0, 1, 2, 3, 4, 5, 6].map((i) => pickNextTopic([...TOPICS], i));
  assertEquals(seq, [
    "nutrition", "performance", "psychology",
    "nutrition", "performance", "psychology",
    "nutrition",
  ]);
});

Deno.test("two-topic subscriber alternates the two selected topics only", () => {
  const seq = [0, 1, 2, 3, 4].map((i) => pickNextTopic(["performance", "psychology"], i));
  assertEquals(seq, ["performance", "psychology", "performance", "psychology", "performance"]);
});

Deno.test("empty topics returns null (skipped by sender)", () => {
  assertEquals(pickNextTopic([], 0), null);
});

Deno.test("invalid topics are filtered out", () => {
  // @ts-expect-error deliberately invalid input from the DB
  assertEquals(pickNextTopic(["marketing", "nutrition"], 0), "nutrition");
});
