// Actual offline queries/answers in SQLite and web metadata with a repository fixture.
// Native plugins and Prisma's runtime enums are replaced at the test boundary.
// Run from frontend/: node --test tests/study-progress.test.mjs
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { build } from "esbuild";
import initSqlJs from "sql.js";

process.env.TZ = "Asia/Tehran";
globalThis.crypto ??= webcrypto;
globalThis.window = new EventTarget();
const RealDate = Date;
let clock = new RealDate(2026, 9, 13, 12).getTime();
globalThis.Date = class extends RealDate {
  constructor(...args) {
    super(...(args.length ? args : [clock]));
  }
  static now() {
    return clock;
  }
};
const SQL = await initSqlJs();
const databases = [];
after(() => {
  globalThis.Date = RealDate;
  for (const database of databases) database.close();
});

const bundled = await build({
  stdin: {
    contents: `export { getDb } from './src/offline/db';
      export { getStudyToday, answerStudy, getDashboard, recordStudySession, updateWord, createWord } from './src/offline/repo';
      export { StudyService } from '../backend/src/modules/study/study.service';
      export { DashboardService } from '../backend/src/modules/dashboard/dashboard.service';`,
    resolveDir: process.cwd(),
    loader: "ts",
  },
  bundle: true,
  write: false,
  format: "esm",
  platform: "node",
  plugins: [
    {
      name: "native-and-prisma-boundaries",
      setup(builder) {
        builder.onResolve({ filter: /^@capacitor-community\/sqlite$/ }, () => ({
          path: "sqlite",
          namespace: "test",
        }));
        builder.onResolve({ filter: /^@capacitor\/core$/ }, () => ({
          path: "core",
          namespace: "test",
        }));
        builder.onResolve({ filter: /^@prisma\/client$/ }, () => ({
          path: "enums",
          namespace: "test",
        }));
        builder.onLoad({ filter: /.*/, namespace: "test" }, ({ path }) => ({
          contents:
            path === "sqlite"
              ? `export const CapacitorSQLite = {};
             export class SQLiteConnection {
               async checkConnectionsConsistency() { return { result: true }; }
               async isConnection() { return { result: true }; }
               async retrieveConnection() { return globalThis.__vfStudyDatabase; }
             }`
              : path === "core"
                ? `export const Capacitor = { isNativePlatform: () => true };
               export const registerPlugin = () => ({});`
                : `export const ReviewMode = { EN_TO_FA: 'EN_TO_FA', FA_TO_EN: 'FA_TO_EN' };
               export const CardOrder = { SEQUENTIAL: 'SEQUENTIAL', RANDOM: 'RANDOM' };
               export const ReviewAnswer = { EASY: 'EASY', HARD: 'HARD', AGAIN: 'AGAIN' };
               export const WordStatus = { KNOWN: 'KNOWN', NOT_KNOWN: 'NOT_KNOWN', NOT_READ: 'NOT_READ' };`,
          loader: "js",
        }));
      },
    },
  ],
});
let moduleNumber = 0;

async function fixture() {
  clock = new RealDate(2026, 9, 13, 12).getTime();
  const database = new SQL.Database();
  databases.push(database);
  let active = false;
  const query = async (sql, values = []) => {
    const statement = database.prepare(sql);
    try {
      statement.bind(values);
      const rows = [];
      while (statement.step()) rows.push(statement.getAsObject());
      return { values: rows };
    } finally {
      statement.free();
    }
  };
  globalThis.__vfStudyDatabase = {
    isDBOpen: async () => ({ result: true }),
    execute: async (sql) => {
      database.run(sql);
      return {};
    },
    query,
    run: async (sql, values = []) => {
      database.run(sql, values);
      return {};
    },
    beginTransaction: async () => {
      database.run("BEGIN");
      active = true;
    },
    commitTransaction: async () => {
      database.run("COMMIT");
      active = false;
    },
    rollbackTransaction: async () => {
      database.run("ROLLBACK");
      active = false;
    },
    isTransactionActive: async () => ({ result: active }),
  };
  const api = await import(
    `data:text/javascript;base64,${Buffer.from(`// fixture ${moduleNumber++}\n${bundled.outputFiles[0].text}`).toString("base64")}`
  );
  await api.getDb();
  database.run(`INSERT INTO books (id,title) VALUES ('book','Test');
    INSERT INTO volumes (id,book_id,volume_number) VALUES ('volume','book',1),('inactive','book',2);
    INSERT INTO lessons (id,volume_id,lesson_number) VALUES ('lesson','volume',1),('inactive-lesson','inactive',1);
    INSERT INTO learning_plans (id,volume_id,daily_new_words,daily_goal,is_active) VALUES ('plan','volume',10,30,1),('inactive-plan','inactive',10,30,0);
    INSERT INTO user_settings (id,study_direction) VALUES ('local','EN_TO_FA');`);
  for (let i = 1; i <= 14; i++) {
    database.run(
      "INSERT INTO words (id,eng,per,lesson_id) VALUES (?,?,?,'lesson')",
      [`word-${i}`, `word ${i}`, "meaning"],
    );
    database.run(
      `INSERT INTO progress (word_id,review_mode,introduced_at,next_review_at)
      VALUES (?,'EN_TO_FA',?,?)`,
      [
        `word-${i}`,
        new RealDate(2026, 9, 10, 12).toISOString(),
        new RealDate(2026, 9, 12, 6).toISOString(),
      ],
    );
  }
  return { api, database, query };
}

test("leaving after two answers reports 2 of 14 without finishing a session", async () => {
  const { api, query } = await fixture();
  assert.equal((await api.getStudyToday()).meta.dueCount, 14);
  await api.answerStudy("word-1", "EASY");
  await api.answerStudy("word-2", "HARD");
  const { meta } = await api.getStudyToday();
  assert.equal(meta.dueCount, 12);
  assert.equal(meta.reviewedToday, 2);
  assert.equal(meta.dueCount + meta.newCount + meta.reviewedToday, 14);
  assert.equal(
    (await query("SELECT COUNT(*) AS c FROM study_sessions")).values[0].c,
    0,
  );
  for (let i = 3; i <= 14; i++) await api.answerStudy(`word-${i}`, "EASY");
  const finished = (await api.getStudyToday()).meta;
  assert.equal(finished.dueCount + finished.newCount, 0);
  assert.equal(finished.reviewedToday, 14);
});

test("AGAIN and first read stay pending; repeated answers count once; SKIP adds nothing", async () => {
  const { api, database, query } = await fixture();
  database.run(
    "INSERT INTO words (id,eng,per,lesson_id) VALUES ('new','new','meaning','lesson')",
  );
  await api.answerStudy("word-1", "AGAIN");
  await api.answerStudy("new", "AGAIN");
  let meta = (await api.getStudyToday()).meta;
  assert.equal(meta.reviewedToday, 0);
  assert.equal(meta.dueCount, 15);
  assert.equal(meta.newCount, 0);
  await api.answerStudy("word-1", "EASY");
  await api.answerStudy("word-1", "HARD");
  await api.answerStudy("new", "EASY");
  await api.answerStudy("word-2", "SKIP");
  meta = (await api.getStudyToday()).meta;
  assert.equal(meta.reviewedToday, 2);
  assert.equal(meta.dueCount + meta.reviewedToday, 15);
  assert.equal(
    (
      await query(
        "SELECT COUNT(*) AS c FROM review_events WHERE word_id='word-2'",
      )
    ).values[0].c,
    0,
  );
});

test("counts respect direction, active plans, reset progress and the 06:00 boundary", async () => {
  const { api, database } = await fixture();
  await api.answerStudy("word-1", "EASY");
  database.run("UPDATE user_settings SET study_direction='FA_TO_EN'");
  assert.equal((await api.getStudyToday()).meta.reviewedToday, 0);
  await api.answerStudy("word-2", "HARD");
  assert.equal((await api.getStudyToday()).meta.reviewedToday, 1);
  database.run("UPDATE user_settings SET study_direction='EN_TO_FA'");
  database.run(
    "UPDATE words SET lesson_id='inactive-lesson' WHERE id='word-1'",
  );
  assert.equal((await api.getStudyToday()).meta.reviewedToday, 0);
  database.run("UPDATE words SET lesson_id='lesson' WHERE id='word-1'");
  database.run(
    "UPDATE progress SET introduced_at=NULL,next_review_at=NULL WHERE word_id='word-1' AND review_mode='EN_TO_FA'",
  );
  assert.equal((await api.getStudyToday()).meta.reviewedToday, 0);

  clock = new RealDate(2026, 9, 14, 5, 59).getTime();
  await api.answerStudy("word-3", "EASY");
  assert.equal((await api.getStudyToday()).meta.reviewedToday, 1);
  clock = new RealDate(2026, 9, 14, 6).getTime();
  assert.equal((await api.getStudyToday()).meta.reviewedToday, 0);
  await api.answerStudy("word-4", "EASY");
  assert.equal((await api.getStudyToday()).meta.reviewedToday, 1);
  database.run("UPDATE learning_plans SET is_active=0");
  assert.equal((await api.getStudyToday()).meta.reviewedToday, 0);
});

test("web today metadata uses live completed words, with the current direction and day", async () => {
  const { api } = await fixture();
  let countArguments;
  const service = new api.StudyService({
    getUserSettings: async () => ({
      studyDirection: "FA_TO_EN",
      cardOrder: "SEQUENTIAL",
    }),
    getActivePlans: async () => [
      {
        id: "plan",
        dailyNewWords: 10,
        dailyGoal: 30,
        volume: { id: "volume", title: "Volume", book: { title: "Book" } },
      },
    ],
    countReviewsStartedToday: async () => 2,
    getBacklogWords: async () =>
      Array.from({ length: 12 }, (_, i) => ({ id: `word-${i}` })),
    getRepeatTodayWords: async () => [],
    countIntroducedToday: async () => 0,
    getNewWords: async () => [],
    getTodaySessionTotals: async () => {
      throw new Error("Unfinished sessions cannot supply live progress");
    },
    countCompletedTodayWords: async (...args) => {
      countArguments = args;
      return 2;
    },
  });
  const { meta } = await service.getToday("user", new Date());
  assert.equal(meta.reviewedToday, 2);
  assert.equal(meta.dueCount + meta.newCount + meta.reviewedToday, 14);
  assert.equal(countArguments[0], "user");
  assert.equal(countArguments[1], "FA_TO_EN");
  assert.deepEqual(countArguments[2], ["volume"]);
  assert.equal(
    countArguments[3].getTime(),
    new RealDate(2026, 9, 13, 6).getTime(),
  );
  assert.equal(
    countArguments[4].getTime(),
    new RealDate(2026, 9, 14, 6).getTime() - 1,
  );
});

test("dashboard shows ten saved reviews before the session ends, without counting the summary twice", async () => {
  const { api, query } = await fixture();
  assert.equal((await api.getDashboard()).heatmap.at(-1).count, 0);
  for (let i = 1; i <= 10; i++) await api.answerStudy(`word-${i}`, "EASY");
  assert.equal(
    (await query("SELECT COUNT(*) AS c FROM study_sessions")).values[0].c,
    0,
  );
  let dashboard = await api.getDashboard();
  assert.equal(dashboard.stats.reviewsToday, 10);
  assert.equal(dashboard.heatmap.at(-1).count, 10);
  await api.recordStudySession({
    startedAt: new Date().toISOString(),
    endedAt: new Date().toISOString(),
    durationSec: 60,
    reviewedCount: 10,
    correctCount: 10,
    wrongCount: 0,
    hardCount: 0,
    skippedCount: 0,
    newCount: 0,
  });
  dashboard = await api.getDashboard();
  assert.equal(dashboard.stats.reviewsToday, 10);
  assert.equal(dashboard.heatmap.at(-1).count, 10);
});

test("dashboard activity respects direction and the 06:00 boundary, includes AGAIN and excludes SKIP", async () => {
  const { api, database } = await fixture();
  await api.answerStudy("word-1", "AGAIN");
  await api.answerStudy("word-2", "SKIP");
  assert.equal((await api.getDashboard()).heatmap.at(-1).count, 1);
  database.run("UPDATE user_settings SET study_direction='FA_TO_EN'");
  assert.equal((await api.getDashboard()).stats.reviewsToday, 0);
  await api.answerStudy("word-1", "HARD");
  clock = new RealDate(2026, 9, 14, 5, 59).getTime();
  await api.answerStudy("word-2", "EASY");
  assert.equal((await api.getDashboard()).heatmap.at(-1).count, 2);
  clock = new RealDate(2026, 9, 14, 6).getTime();
  let dashboard = await api.getDashboard();
  assert.equal(dashboard.stats.reviewsToday, 0);
  assert.equal(dashboard.heatmap.at(-2).count, 2);
  await api.answerStudy("word-3", "HARD");
  dashboard = await api.getDashboard();
  assert.equal(dashboard.stats.reviewsToday, 1);
  assert.equal(dashboard.heatmap.at(-1).count, 1);
});

test("dashboard retains sessions from before review logging was introduced", async () => {
  const { api, database } = await fixture();
  database.run(
    "INSERT INTO study_sessions (id,started_at,reviewed_count) VALUES ('legacy',?,7)",
    [new RealDate(2026, 9, 12, 12).toISOString()],
  );
  await api.answerStudy("word-1", "EASY");
  const dashboard = await api.getDashboard();
  assert.equal(dashboard.heatmap.at(-2).count, 7);
  assert.equal(dashboard.heatmap.at(-1).count, 1);
});

test("web dashboard uses saved answers for activity with the current user, direction and study window", async () => {
  const { api } = await fixture();
  const reviewedAt = new Date();
  let reviewArguments;
  const sessions = [];
  const service = new api.DashboardService({
    getUserSettings: async () => ({ studyDirection: "FA_TO_EN" }),
    getActivePlans: async () => [],
    countKnown: async () => 0,
    getSessions: async () => sessions,
    getSessionDates: async () => [],
    getReviewHistoryStart: async () => reviewedAt,
    getReviewDates: async (...args) => {
      reviewArguments = args;
      return Array.from({ length: 10 }, () => ({ reviewedAt }));
    },
    getMemoryBuckets: async () => ({ fresh: 0, learning: 0, stable: 0 }),
    getStableReviewDates: async () => [],
    getUpcomingDue: async () => [],
    getHardWords: async () => [],
  });
  let dashboard = await service.getDashboard("user", reviewedAt);
  assert.equal(dashboard.stats.reviewsToday, 10);
  assert.equal(dashboard.heatmap.at(-1).count, 10);
  assert.equal(reviewArguments[0], "user");
  assert.equal(reviewArguments[1], "FA_TO_EN");
  assert.equal(
    reviewArguments[2].getTime(),
    new RealDate(2026, 5, 10, 6).getTime(),
  );
  assert.equal(
    reviewArguments[3].getTime(),
    new RealDate(2026, 9, 14, 6).getTime() - 1,
  );
  sessions.push({
    startedAt: reviewedAt,
    reviewedCount: 10,
    correctCount: 10,
    wrongCount: 0,
    durationSec: 60,
  });
  dashboard = await service.getDashboard("user", reviewedAt);
  assert.equal(dashboard.heatmap.at(-1).count, 10);
  assert.equal(dashboard.stats.reviewsToday, 10);
});

test("an answer is filed under the direction its card was shown in", async () => {
  const { api, database, query } = await fixture();
  database.run("UPDATE user_settings SET study_direction='FA_TO_EN'");
  await api.answerStudy("word-1", "EASY", "EN_TO_FA");
  assert.deepEqual(
    (
      await query(
        "SELECT p.review_mode, p.repetitions, e.review_mode AS event_mode FROM progress p JOIN review_events e ON e.word_id=p.word_id WHERE p.word_id='word-1'",
      )
    ).values,
    [{ review_mode: "EN_TO_FA", repetitions: 1, event_mode: "EN_TO_FA" }],
  );

  const saved = [];
  const service = new api.StudyService({
    wordExists: async () => true,
    getUserSettings: async () => ({ studyDirection: "FA_TO_EN" }),
    getProgressRow: async (_user, _word, mode) => void saved.push(mode),
    saveSchedule: async (_user, _word, mode) => void saved.push(mode),
    recordReviewEvent: async ({ mode }) => void saved.push(mode),
  });
  await service.answer("user", "word-1", "EASY", "EN_TO_FA");
  await service.answer("user", "word-1", "EASY");
  assert.deepEqual(saved, [
    ...Array(3).fill("EN_TO_FA"),
    ...Array(3).fill("FA_TO_EN"),
  ]);
});

test("a session that runs past 06:00 is still in the totals it returns", async () => {
  const { api } = await fixture();
  const { today } = await api.recordStudySession({
    startedAt: new RealDate(2026, 9, 14, 5, 50).toISOString(),
    endedAt: new RealDate(2026, 9, 14, 6, 10).toISOString(),
    durationSec: 1200,
    reviewedCount: 9,
    correctCount: 9,
    wrongCount: 0,
    hardCount: 0,
    skippedCount: 0,
    newCount: 0,
  });
  assert.equal(today.reviewedCount, 9);
});

test("offline word edits keep every field of the form and leave progress alone", async () => {
  const { api, query } = await fixture();
  await api.answerStudy("word-1", "EASY");
  const progress = async () =>
    (await query("SELECT * FROM progress WHERE word_id='word-1'")).values;
  const before = await progress();
  const content = {
    eng: "word 1",
    per: "معنی تازه",
    wordForms: "words",
    synonyms: ["term"],
    antonyms: ["silence"],
    phrases: [
      {
        patternEng: "in a word",
        patternPer: "خلاصه",
        order: 0,
        examples: [
          { engSentence: "In a word, yes.", perTranslation: "بله.", order: 0 },
        ],
      },
    ],
  };
  const check = (word) => {
    assert.equal(word.per, "معنی تازه");
    assert.equal(word.wordForms, "words");
    assert.deepEqual(word.synonyms, ["term"]);
    assert.deepEqual(word.antonyms, ["silence"]);
    assert.equal(word.phrases.length, 1);
    assert.equal(word.phrases[0].examples[0].engSentence, "In a word, yes.");
  };
  check(await api.updateWord("word-1", content));
  // Saving again replaces the phrases instead of duplicating them.
  check(await api.updateWord("word-1", content));
  // A partial update leaves the rest as it was.
  check(await api.updateWord("word-1", { per: "معنی تازه" }));
  check(await api.createWord(content));
  assert.deepEqual(await progress(), before);
  assert.equal(
    (await query("SELECT COUNT(*) AS c FROM word_phrase_examples")).values[0].c,
    2,
  );
});

test("the daily review goal covers the whole day, so a backlog cannot refill today", async () => {
  const { api, database } = await fixture();
  database.run("UPDATE learning_plans SET daily_goal=5 WHERE id='plan'");
  database.run(
    "INSERT INTO words (id,eng,per,lesson_id) VALUES ('new','new','meaning','lesson')",
  );
  const today = async () => (await api.getStudyToday()).meta;
  const ids = async () => (await api.getStudyToday()).due.map((w) => w.id);
  assert.equal((await today()).dueCount, 5);

  const [first, second, ...rest] = await ids();
  await api.answerStudy(first, "EASY");
  assert.equal((await today()).dueCount, 4);
  // A forgotten word keeps its place instead of pulling in another one.
  await api.answerStudy(second, "AGAIN");
  assert.equal((await today()).dueCount, 4);
  assert.ok((await ids()).includes(second));
  // A new word has its own quota, but must still come back today.
  await api.answerStudy("new", "AGAIN");
  assert.equal((await today()).dueCount, 5);
  assert.ok((await ids()).includes("new"));

  for (const id of rest) await api.answerStudy(id, "HARD");
  // Goal used up: only the two words that must return today are left.
  assert.deepEqual((await ids()).sort(), ["new", second].sort());
  assert.equal((await today()).hardTodayCount, 0);
  await api.answerStudy(second, "EASY");
  await api.answerStudy("new", "EASY");
  const done = await today();
  assert.equal(done.dueCount + done.newCount, 0);
  assert.equal(done.reviewedToday, 6);
  assert.ok(done.hardTodayCount > 0, "practice unlocks");

  // Raising the goal offers more today; a new day starts a new allowance.
  database.run("UPDATE learning_plans SET daily_goal=7 WHERE id='plan'");
  assert.equal((await today()).dueCount, 2);
  database.run("UPDATE learning_plans SET daily_goal=5 WHERE id='plan'");
  clock = new RealDate(2026, 9, 14, 6).getTime();
  assert.equal((await today()).dueCount, 5);
});

test("the two directions have separate daily review allowances", async () => {
  const { api, database } = await fixture();
  database.run("UPDATE learning_plans SET daily_goal=5 WHERE id='plan'");
  database.run(`INSERT INTO progress (word_id,review_mode,introduced_at,next_review_at)
    SELECT word_id,'FA_TO_EN',introduced_at,next_review_at FROM progress`);
  for (const word of (await api.getStudyToday()).due)
    await api.answerStudy(word.id, "EASY");
  assert.equal((await api.getStudyToday()).meta.dueCount, 0);
  database.run("UPDATE user_settings SET study_direction='FA_TO_EN'");
  assert.equal((await api.getStudyToday()).meta.dueCount, 5);
});

test("web queue asks the backlog only for what is left of today's goal", async () => {
  const { api } = await fixture();
  const takes = [];
  const today = async (started, repeats) => {
    const service = new api.StudyService({
      getUserSettings: async () => null,
      getActivePlans: async () => [
        {
          id: "plan",
          dailyNewWords: 10,
          dailyGoal: 30,
          volume: { id: "volume", title: "Volume", book: { title: "Book" } },
        },
      ],
      countReviewsStartedToday: async () => started,
      getBacklogWords: async (...args) => {
        takes.push(args.at(-1));
        return Array.from({ length: args.at(-1) }, (_, i) => ({ id: `b${i}` }));
      },
      getRepeatTodayWords: async () => repeats,
      countIntroducedToday: async () => 10,
      getNewWords: async () => [],
      countCompletedTodayWords: async () => started,
      countHardTodayWords: async () => 3,
    });
    return (await service.getToday("user", new Date())).meta;
  };
  assert.equal((await today(0, [])).dueCount, 30);
  assert.equal((await today(28, [{ id: "again" }])).dueCount, 3);
  const done = await today(31, []);
  assert.equal(done.dueCount, 0);
  assert.equal(done.hardTodayCount, 3);
  assert.deepEqual(takes, [30, 2, 0]);
});
