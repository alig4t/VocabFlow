import assert from "node:assert/strict";
import test from "node:test";
import { build } from "esbuild";

const { outputFiles } = await build({
  entryPoints: ["src/lib/week.ts"],
  bundle: true,
  write: false,
  format: "esm",
});
const { persianWeek } = await import(
  `data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString("base64")}`
);

/** 126 days ending on `today`, each counting its distance from today plus one. */
const series = (today) =>
  Array.from({ length: 126 }, (_, i) => ({
    date: new Date(Date.parse(`${today}T00:00:00Z`) - (125 - i) * 86_400_000)
      .toISOString()
      .slice(0, 10),
    count: 126 - i,
  }));

// 2027-01-02 is a Saturday (شنبه).
test("every day of one week shows the same Saturday-to-Friday week", () => {
  for (let day = 2; day <= 8; day++) {
    const today = `2027-01-0${day}`;
    const week = persianWeek(series(today));
    assert.deepEqual(
      week.map((d) => d.date),
      [2, 3, 4, 5, 6, 7, 8].map((n) => `2027-01-0${n}`),
    );
    const index = day - 2;
    assert.deepEqual(
      week.map((d) => d.when),
      week.map((_, i) =>
        i === index ? "today" : i < index ? "past" : "future",
      ),
    );
    assert.deepEqual(
      week.map((d) => d.count),
      week.map((_, i) => (i <= index ? index - i + 1 : 0)),
    );
  }
});

test("the next Saturday opens a new week, and no data gives no week", () => {
  assert.equal(persianWeek(series("2027-01-09"))[0].date, "2027-01-09");
  assert.equal(persianWeek(series("2026-12-30"))[6].date, "2027-01-01");
  assert.deepEqual(persianWeek([]), []);
});
