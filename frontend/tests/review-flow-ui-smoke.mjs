// Direction switch, reveal pronunciation and word editing in the real React app
// (Vite + Chromium). The API is an in-memory fixture, not the live backend, and
// speech is recorded instead of played. Starts its own Vite server on a free port.
// Run from frontend/: node --experimental-websocket tests/review-flow-ui-smoke.mjs
import assert from "node:assert/strict";
import { createServer as createHttpServer } from "node:http";
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { createServer as createViteServer } from "vite";

if (typeof WebSocket === "undefined")
  throw new Error(
    "Node 20 needs --experimental-websocket for this browser check.",
  );
const browser =
  process.env.VOCABFLOW_CHROME ??
  [
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  ].find(existsSync);
if (!browser) throw new Error("Set VOCABFLOW_CHROME to an installed Chromium.");
const artifacts = mkdtempSync(join(tmpdir(), "vocabflow-review-flow-"));

// ── Fixture API ──────────────────────────────────────────────────────────────
const lesson = {
  id: "lesson",
  lessonNumber: 1,
  volume: {
    id: "volume",
    volumeNumber: 1,
    title: "جلد ۱",
    book: { id: "book", title: "Oxford Word Skills" },
  },
};
const word = (id, eng, per, extra = {}) => ({
  id,
  eng,
  per,
  pronunciation: "/ˈwɜːd/",
  partOfSpeech: "verb",
  synonyms: [],
  antonyms: [],
  moduleId: "module",
  lessonId: "lesson",
  lesson,
  examples: [1, 2, 3].map((n) => ({
    id: `${id}-example-${n}`,
    wordId: id,
    engSentence: `Example number ${n} for the word ${eng} in a sentence.`,
    perTranslation: `مثال شماره ${n} برای این واژه در یک جمله.`,
    order: n,
  })),
  phrases: [],
  progress: [],
  createdAt: "",
  updatedAt: "",
  ...extra,
});
const words = new Map(
  [
    word("remember", "remember", "به یاد آوردن"),
    word("forget", "forget", "فراموش کردن", { partOfSpeech: undefined }),
    word("achieve", "achieve", "دست یافتن"),
    word("improve", "improve", "بهتر کردن"),
  ].map((w) => [w.id, w]),
);
const queues = {
  EN_TO_FA: ["remember", "forget", "achieve"],
  FA_TO_EN: ["improve", "remember"],
};
const settings = {
  studyDirection: "EN_TO_FA",
  autoPlayAudio: true,
  showPhonetics: true,
  showExamples: true,
  cardOrder: "SEQUENTIAL",
};
const plan = {
  id: "plan",
  volumeId: "volume",
  bookId: "book",
  bookTitle: "Oxford Word Skills",
  volumeTitle: "جلد ۱",
  volumeNumber: 1,
  dailyNewWords: 10,
  dailyGoal: 30,
  isActive: true,
  totalWords: 4,
};
const answers = [];
const sessions = [];
let failSettings = false;

function today() {
  const direction = settings.studyDirection;
  const due = queues[direction].map((id) => words.get(id));
  return {
    due,
    new: [],
    meta: {
      dueCount: due.length,
      newCount: 0,
      dailyGoal: 30,
      reviewedToday: 0,
      introducedToday: 0,
      hardTodayCount: 0,
      hasPlans: true,
      direction,
      plans: [
        {
          planId: "plan",
          volumeId: "volume",
          bookTitle: "Oxford Word Skills",
          volumeTitle: "جلد ۱",
          dailyNewWords: 10,
          dailyGoal: 30,
          currentLesson: 1,
          newToday: 0,
          continueLesson: true,
        },
      ],
    },
  };
}

function respond(method, path, body) {
  const route = `${method} ${path}`;
  const wordId = /^\/api\/words\/([^/]+)/.exec(path)?.[1];
  if (route === "GET /api/settings") return settings;
  if (route === "PUT /api/settings") return Object.assign(settings, body);
  if (route === "GET /api/plans") return [plan];
  if (route === "GET /api/study/today") return today();
  if (route === "GET /api/study/today-new")
    return {
      words: [...words.values()],
      count: words.size,
      direction: settings.studyDirection,
    };
  if (route === "POST /api/study/answer") {
    answers.push(body);
    return { wordId: body.wordId, skipped: false };
  }
  if (route === "POST /api/study/session") {
    sessions.push(body);
    return { id: "session", today: body };
  }
  if (route === "GET /api/dashboard")
    return {
      stats: {
        watchlistCount: 1,
        totalWordsLearned: 3,
        reviewsToday: 0,
        currentStreak: 3,
        avgStudyMinutes: 4,
        accuracyRate: 80,
      },
      watchlist: [],
      heatmap: [],
      queue: [],
      memory: { total: 4, fresh: 2, learning: 1, stable: 1 },
      upcoming: [],
      hardWords: [],
      growth: [],
    };
  if (route === "GET /api/words/modules")
    return [{ id: "module", name: "Vocabulary", slug: "vocabulary" }];
  if (route === "GET /api/words")
    return {
      data: [...words.values()],
      meta: { page: 1, limit: 500, total: words.size, totalPages: 1 },
    };
  if (route === "GET /api/books/simple" || route === "GET /api/watchlist")
    return [{ id: "book", title: "Oxford Word Skills" }];
  if (method === "POST" && path.endsWith("/examples")) {
    const example = { id: `example-${Date.now()}`, wordId, ...body };
    const current = words.get(wordId);
    words.set(wordId, {
      ...current,
      examples: [...current.examples, example],
    });
    return example;
  }
  if (method === "PUT" && wordId && path === `/api/words/${wordId}`) {
    words.set(wordId, { ...words.get(wordId), ...body, phrases: [] });
    return words.get(wordId);
  }
  if (method === "GET" && wordId) return words.get(wordId);
  return [];
}

const api = createHttpServer(async (request, response) => {
  let raw = "";
  for await (const chunk of request) raw += chunk;
  const { pathname } = new URL(request.url, "http://fixture");
  const failed = failSettings && pathname === "/api/settings";
  const data = failed
    ? null
    : respond(request.method, pathname, raw ? JSON.parse(raw) : undefined);
  response.writeHead(failed ? 503 : 200, {
    "Content-Type": "application/json",
  });
  response.end(JSON.stringify({ success: !failed, data }));
});
await new Promise((resolve) => api.listen(0, "127.0.0.1", resolve));

const vite = await createViteServer({
  logLevel: "error",
  server: {
    host: "127.0.0.1",
    port: 0,
    proxy: { "/api": `http://127.0.0.1:${api.address().port}` },
  },
});
await vite.listen();
const origin = `http://127.0.0.1:${vite.httpServer.address().port}`;

// ── Browser ──────────────────────────────────────────────────────────────────
const child = spawn(
  browser,
  [
    "--headless=new",
    "--no-first-run",
    "--no-default-browser-check",
    "--remote-debugging-port=0",
    `--user-data-dir=${join(artifacts, "profile")}`,
    "about:blank",
  ],
  { windowsHide: true, stdio: "ignore" },
);
let socket;
const pending = new Map();
let sequence = 0;
function send(method, params = {}) {
  const id = ++sequence;
  const result = new Promise((resolve, reject) =>
    pending.set(id, { resolve, reject }),
  );
  socket.send(JSON.stringify({ id, method, params }));
  return result;
}
async function evaluate(expression) {
  const result = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (result.exceptionDetails)
    throw new Error(
      `${expression}\n${JSON.stringify(result.exceptionDetails)}`,
    );
  return result.result.value;
}
async function until(expression, tries = 100) {
  for (let i = 0; i < tries; i++) {
    if (await evaluate(expression)) return;
    await delay(100);
  }
  await screenshot("timeout.png");
  throw new Error(
    `Timed out: ${expression}\n${await evaluate("location.pathname+' '+document.body.innerText.slice(0,600)")}\nScreenshots: ${artifacts}`,
  );
}
async function screenshot(name) {
  await delay(650);
  const result = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(artifacts, name), Buffer.from(result.data, "base64"));
}
const viewport = (width, height) =>
  send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 700,
  });
/** In-app navigation: keeps the React state and query cache, like a real tap. */
const go = (path) =>
  evaluate(
    `history.pushState(null,'',${JSON.stringify(path)});dispatchEvent(new PopStateEvent('popstate'))`,
  );
const button = (text, scope = "document") =>
  `[...${scope}.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(text)})`;
const click = async (text, scope) => {
  await until(`!!${button(text, scope)}`);
  await evaluate(`${button(text, scope)}.click()`);
};
const FRONT = "document.querySelector('[data-review-face=front]')";
const BACK = "document.querySelector('[data-review-face=back]')";
const front = () => evaluate(`${FRONT}.querySelector('p').textContent`);
const spoken = () => evaluate("window.spoken.splice(0)");
const flipped = (value) =>
  until(
    `document.querySelector('[data-review-card]')?.dataset.flipped==='${value}'`,
  );
const type = (selector, value) =>
  evaluate(`(()=>{const input=document.querySelector(${JSON.stringify(selector)});
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,${JSON.stringify(value)});
    input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
async function signIn(role, theme = "light") {
  await evaluate(`localStorage.clear();sessionStorage.clear();
    localStorage.setItem('authUser',JSON.stringify({id:'ui',name:'کاربر',role:'${role}'}));
    localStorage.setItem('accessToken','ui');localStorage.setItem('refreshToken','ui');
    localStorage.setItem('eng-theme','${theme}')`);
}
async function load(path) {
  await send("Page.navigate", { url: `${origin}${path}` });
  await until("!!document.querySelector('#app-scroll')", 300);
}

try {
  const portFile = join(artifacts, "profile", "DevToolsActivePort");
  for (let i = 0; i < 100 && !existsSync(portFile); i++) await delay(100);
  const port = readFileSync(portFile, "utf8").split("\n")[0];
  const targets = await (
    await fetch(`http://127.0.0.1:${port}/json/list`)
  ).json();
  socket = new WebSocket(
    targets.find((t) => t.type === "page").webSocketDebuggerUrl,
  );
  await new Promise((resolve) => (socket.onopen = resolve));
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    const waiter = pending.get(message.id);
    if (!waiter) return;
    pending.delete(message.id);
    if (message.error) waiter.reject(new Error(JSON.stringify(message.error)));
    else waiter.resolve(message.result);
  };
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `window.spoken=[];window.uiErrors=[];
      addEventListener('error',e=>uiErrors.push(e.message));
      addEventListener('unhandledrejection',e=>uiErrors.push(String(e.reason)));
      window.SpeechSynthesisUtterance=class extends EventTarget{constructor(text){super();this.text=text}};
      Object.defineProperty(window,'speechSynthesis',{value:{
        speaking:false,pending:false,paused:false,cancel(){},pause(){},resume(){},
        addEventListener(){},removeEventListener(){},
        getVoices:()=>[{name:'Test',lang:'en-US',default:true,localService:true,voiceURI:'test'}],
        speak(u){if(u.text)window.spoken.push(u.text);setTimeout(()=>{const e=new Event('end');u.onend?.(e);u.dispatchEvent(e)},5)}
      }});`,
  });
  await viewport(360, 740);
  await send("Page.navigate", { url: `${origin}/login` });
  await until("document.readyState==='complete'", 300);
  await signIn("ADMIN");

  // ── Home: the switch ───────────────────────────────────────────────────────
  const workload =
    "document.querySelector('.dashboard-hero-workload [aria-hidden=true]')?.textContent";
  const direction =
    "document.querySelector('.dashboard-hero-direction')?.dataset.direction";
  await load("/dashboard");
  await until(`${workload}==='۳'`);
  assert.equal(await evaluate(direction), "EN_TO_FA");
  assert.ok(
    await evaluate(
      "document.querySelector('.dashboard-hero-direction').getBoundingClientRect().height>=44",
    ),
    "44px targets",
  );
  await screenshot("home-en-fa.png");

  // Leave a session unfinished in EN→FA, then switch direction on Home.
  await go("/study");
  await until(`!!${FRONT}`);
  assert.equal(await front(), "remember");
  await until("window.spoken.includes('remember')");
  await spoken();
  await click("نمایش فارسی", FRONT);
  await flipped(true);
  await delay(300);
  assert.deepEqual(await spoken(), [], "EN→FA does not repeat the word");
  await click("بلدم");
  await until(`${FRONT}.querySelector('p').textContent==='forget'`);
  assert.deepEqual(answers.splice(0), [
    { wordId: "remember", answer: "EASY", reviewMode: "EN_TO_FA" },
  ]);
  await go("/dashboard");
  await until(`${workload}==='۳'`);

  failSettings = true;
  await evaluate(
    "document.querySelector('.dashboard-hero-direction').click();true",
  );
  await until("document.body.innerText.includes('جهت مطالعه تغییر نکرد')");
  assert.equal(await evaluate(direction), "EN_TO_FA", "rolled back");
  failSettings = false;
  await evaluate(
    "document.querySelector('.dashboard-hero-direction').click();true",
  );
  await until(`${workload}==='۲'`);
  assert.equal(await evaluate(direction), "FA_TO_EN");
  assert.equal(settings.studyDirection, "FA_TO_EN");
  await screenshot("home-fa-en.png");

  // ── Study FA→EN: not the old queue, and the word is said on reveal ─────────
  await spoken();
  await go("/study");
  await until(`!!${FRONT}`);
  assert.equal(await front(), "بهتر کردن", "the EN→FA queue is not resumed");
  assert.equal(sessions.splice(0).length, 1, "the abandoned session is kept");
  await delay(400);
  assert.deepEqual(await spoken(), [], "the answer is not given away");
  await click("نمایش انگلیسی", FRONT);
  await flipped(true);
  await until("window.spoken.length>0");
  assert.deepEqual(await spoken(), ["improve"]);
  await delay(700);
  assert.ok(
    await evaluate(
      `(()=>{const face=${BACK},row=${button("ویرایش معنی", BACK)}.parentElement.getBoundingClientRect(),eng=[...face.querySelectorAll('p')].find(p=>p.textContent==='improve').getBoundingClientRect();return face.scrollHeight>face.clientHeight&&eng.top>=row.bottom-1})()`,
    ),
    "the edit row does not cover the word on a long card",
  );
  await screenshot("study-back.png");
  await click("نمایش فارسی", BACK);
  await flipped(false);
  await click("نمایش پاسخ");
  await until("window.spoken.length>0");
  assert.deepEqual(await spoken(), ["improve"], "the lower button too");

  // ── Edit from the card and come back to the same, updated card ─────────────
  await click("ویرایش معنی", BACK);
  await until("location.pathname==='/admin/words/improve/edit'");
  await until("document.activeElement?.id==='per'");
  await screenshot("edit-word.png");
  assert.equal(
    await evaluate("document.activeElement.id"),
    "per",
    "the meaning field keeps focus",
  );
  await type("#per", "بهبود دادن");
  // Saving an example must neither submit the word form nor reset its fields.
  await evaluate(
    "[...document.querySelectorAll('button')].find(b=>/Add Example/i.test(b.textContent)).click()",
  );
  await until("!!document.querySelector('#engSentence')");
  await type("#engSentence", "We improve every day.");
  await type("#perTranslation", "هر روز بهتر می‌شویم.");
  await click("Save");
  await until("document.body.innerText.includes('We improve every day.')");
  await delay(300);
  assert.equal(
    await evaluate("location.pathname"),
    "/admin/words/improve/edit",
    "saving an example stays in the editor",
  );
  assert.equal(
    await evaluate("document.querySelector('#per').value"),
    "بهبود دادن",
    "unsaved text survives saving an example",
  );
  await click("ویرایش واژه");
  await until("location.pathname==='/study'");
  await flipped(true);
  assert.equal(await front(), "بهبود دادن");
  await spoken();
  await click("بلدم");
  await until(`${FRONT}.querySelector('p').textContent==='به یاد آوردن'`);
  assert.deepEqual(answers.splice(0), [
    { wordId: "improve", answer: "EASY", reviewMode: "FA_TO_EN" },
  ]);

  // A forgotten last card follows itself and must be said again.
  await click("نمایش انگلیسی", FRONT);
  await until("window.spoken.length>0");
  await spoken();
  await click("بلد نیستم");
  await flipped(false);
  await click("نمایش انگلیسی", FRONT);
  await until("window.spoken.length>0");
  assert.deepEqual(await spoken(), ["remember"]);

  // Muted: no reveal sound.
  await evaluate(
    "document.querySelector('button[title=\"صدا روشن\"]').click()",
  );
  await click("نمایش فارسی", BACK);
  await flipped(false);
  await click("نمایش انگلیسی", FRONT);
  await flipped(true);
  await delay(400);
  assert.deepEqual(await spoken(), [], "muted stays silent");
  await evaluate(
    "document.querySelector('button[title=\"صدا خاموش\"]').click()",
  );

  // ── Today's practice and free review: same reveal, same way back ───────────
  for (const path of ["/review-today", "/vocabulary/review?mode=FA_TO_EN"]) {
    // Via Home: the previous page's card lingers while a lazy page loads.
    await go("/dashboard");
    await until(`!${FRONT}&&${workload}!==undefined`);
    await go(path);
    await until(`!!${FRONT}`);
    const first = await front();
    // Free review also has a "بلدم" filter; the answer is the last one.
    await evaluate(
      "[...document.querySelectorAll('button')].filter(b=>b.textContent.trim()==='بلدم').at(-1).click()",
    );
    await until(
      `${FRONT}.querySelector('p').textContent!==${JSON.stringify(first)}`,
    );
    const second = await front();
    await spoken();
    await click("نمایش انگلیسی", FRONT);
    await until("window.spoken.length>0");
    assert.equal((await spoken()).length, 1, `${path} speaks once on reveal`);
    await screenshot(
      path.startsWith("/review") ? "practice-back.png" : "free-back.png",
    );
    await click("ویرایش معنی", BACK);
    await until("document.activeElement?.id==='per'");
    await type("#per", `${second} ۲`);
    await click("ویرایش واژه");
    await until(`location.pathname===${JSON.stringify(path.split("?")[0])}`);
    await flipped(true);
    assert.equal(await front(), `${second} ۲`, `${path} returns to the card`);
  }

  // Settings off → silent reveal everywhere.
  settings.autoPlayAudio = false;
  await load("/study");
  await until(`!!${FRONT}`);
  await spoken();
  await click("نمایش انگلیسی", FRONT);
  await flipped(true);
  await delay(400);
  assert.deepEqual(await spoken(), [], "auto-play off stays silent");
  settings.autoPlayAudio = true;
  assert.deepEqual(await evaluate("window.uiErrors"), []);

  // ── Users who cannot edit words are not offered it ─────────────────────────
  await signIn("USER");
  for (const path of ["/study", "/vocabulary/review", "/review-today"]) {
    await load(path);
    await until(`!!${BACK}`);
    assert.equal(
      await evaluate("document.body.innerText.includes('ویرایش معنی')"),
      false,
    );
  }

  // ── Layout ─────────────────────────────────────────────────────────────────
  for (const [width, height, theme] of [
    [320, 640, "light"],
    [360, 740, "dark"],
    [360, 740, "study"],
    [1365, 860, "light"],
  ]) {
    await viewport(width, height);
    await signIn("ADMIN", theme);
    await load("/dashboard");
    await until(`${workload}==='۲'`);
    assert.ok(
      await evaluate(
        "document.querySelector('#app-scroll').scrollWidth<=document.querySelector('#app-scroll').clientWidth+1&&[...document.querySelectorAll('.dashboard-hero-direction,.dashboard-hero-cta')].every(b=>b.scrollWidth<=b.clientWidth)",
      ),
      `no overflow at ${width}px`,
    );
    await screenshot(`home-${width}-${theme}.png`);
  }
  console.log(
    "Review flow UI smoke passed: direction switch with rollback, unfinished session kept apart per direction, reveal pronunciation (daily/practice/free, repeated card, mute, setting), edit and return to the updated card, example save without losing the form, admin-only edit, 320/360/1365px.",
  );
  console.log(`Screenshots: ${artifacts}`);
} finally {
  socket?.close();
  child.kill();
  api.close();
  api.closeAllConnections();
  await vite.close();
}
