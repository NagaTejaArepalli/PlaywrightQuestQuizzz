/**
 * Playwright + TypeScript Track (14 Major Topics + 12 Instant Dojo Questions)
 */

export const PLAYWRIGHT_TOPICS = [
  {
    day: 1,
    emoji: "🏗️",
    title: "Architecture & WebSockets",
    shortTitle: "Architecture",
    desc: "How Playwright communicates over persistent WebSockets (CDP/custom protocols), Browser vs BrowserContext vs Page isolation, and async/await essentials.",
    subtopics: ["WebSockets vs HTTP", "Browser vs Context vs Page", "Async/Await Traps", "Multi-Engine Support"]
  },
  {
    day: 2,
    emoji: "🎯",
    title: "Locators & Strict Mode",
    shortTitle: "Locators & Strict",
    desc: "Writing resilient user-facing locators (getByRole, getByLabel, getByTestId), mastering Strict Mode, and precision .filter() & locator chaining.",
    subtopics: ["getByRole & Accessible Names", "Strict Mode Violations", "Chaining & .filter()", "Locator vs ElementHandle"]
  },
  {
    day: 3,
    emoji: "⏱️",
    title: "Auto-Waiting & Web-First Assertions",
    shortTitle: "Auto-Waiting",
    desc: "Actionability checks before clicks, why web-first expect(locator) auto-retries while isVisible() does not, soft assertions, and expect.poll().",
    subtopics: ["Actionability Checks", "Web-First Assertions", "expect.soft & expect.poll", "Banishing waitForTimeout"]
  },
  {
    day: 4,
    emoji: "🧩",
    title: "Fixtures & Worker Scope",
    shortTitle: "Fixtures & Scope",
    desc: "Building composable test.extend() fixtures, automatic teardown after await use(), worker-scoped vs test-scoped fixtures, and auto fixtures.",
    subtopics: ["test.extend()", "Worker vs Test Scope", "Auto Fixtures", "Lifecycle & Teardown"]
  },
  {
    day: 5,
    emoji: "🏛️",
    title: "Page Object Model & TypeScript Generics",
    shortTitle: "POM & Generics",
    desc: "Designing scalable Page Objects and Component Objects with readonly Locator fields, fixture-injected POMs, and TypeScript generic helpers.",
    subtopics: ["Readonly Locator POMs", "Component Objects", "TypeScript Generics", "Fixture-Injected POMs"]
  },
  {
    day: 6,
    emoji: "🔐",
    title: "Auth & storageState",
    shortTitle: "Auth & State",
    desc: "Speeding up suites using setup projects & storageState JSON, testing Admin and Customer simultaneously in separate contexts, and handling SSO flows.",
    subtopics: ["Setup Projects", "storageState & Cookies", "Multi-Role Contexts", "Session Expiry Guards"]
  },
  {
    day: 7,
    emoji: "🕸️",
    title: "Network Interception & Mocking",
    shortTitle: "Network Mocking",
    desc: "Intercepting and mocking requests with page.route(), modifying live responses with route.fetch(), aborting noisy scripts, and HAR replay.",
    subtopics: ["page.route & fulfill", "route.fetch() Patching", "HAR Record & Replay", "context.route vs page.route"]
  },
  {
    day: 8,
    emoji: "⚡",
    title: "API Testing & RequestContext",
    shortTitle: "API Testing",
    desc: "Using the built-in request fixture for fast API assertions, seeding & cleaning up test data via REST/GraphQL, and hybrid UI + API testing flows.",
    subtopics: ["APIRequestContext", "Hybrid UI + API Seeding", "Typed JSON Validation", "Shared Auth Headers"]
  },
  {
    day: 9,
    emoji: "🪟",
    title: "Frames, Shadow DOM & Multi-Tab",
    shortTitle: "Frames & Tabs",
    desc: "Handling nested iframes with frameLocator(), automatic Shadow DOM piercing, multi-tab popups via waitForEvent('popup'), and file downloads.",
    subtopics: ["frameLocator()", "Shadow DOM Piercing", "Popups & Multi-Tab", "Uploads & Downloads"]
  },
  {
    day: 10,
    emoji: "👁️",
    title: "Visual & Aria Snapshots",
    shortTitle: "Visual & Aria",
    desc: "Masking dynamic elements & managing Docker baselines for toHaveScreenshot(), semantic DOM verification with toMatchAriaSnapshot(), and accessibility.",
    subtopics: ["toHaveScreenshot & Masking", "toMatchAriaSnapshot()", "Cross-OS Baselines", "Accessibility Audits"]
  },
  {
    day: 11,
    emoji: "🕵️",
    title: "Trace Viewer & Debugging",
    shortTitle: "Trace & Debug",
    desc: "Time-travel debugging with on-first-retry traces, UI Mode (--ui), Inspector (PWDEBUG), --last-failed workflows, and custom HTML/JUnit reporters.",
    subtopics: ["Trace Viewer", "UI Mode (--ui)", "PWDEBUG & page.pause()", "Custom Reporters"]
  },
  {
    day: 12,
    emoji: "🚀",
    title: "Parallelism, Sharding & CI/CD",
    shortTitle: "Sharding & CI",
    desc: "Scaling test suites with fullyParallel, GitHub Actions matrix sharding (--shard=1/4), merging blob reports, and fast browser caching in CI.",
    subtopics: ["Workers & fullyParallel", "Matrix Sharding", "Blob Report Merging", "CI Pipeline Tuning"]
  },
  {
    day: 13,
    emoji: "🛡️",
    title: "Flakiness Elimination & Retries",
    shortTitle: "Flakiness & Retries",
    desc: "Root-causing race conditions, test data isolation per worker, deterministic clock mocking with page.clock, and smart retry quarantine policies.",
    subtopics: ["Root-Causing Flakes", "Worker Data Isolation", "page.clock API", "Smart Retry Policies"]
  },
  {
    day: 14,
    emoji: "👑",
    title: "Senior SDET Mock Interview & Playwright MCP",
    shortTitle: "Mock & MCP",
    desc: "High-level automation architecture questions, strangler-fig Selenium migration strategies, test pyramid ROI, and AI-assisted testing with Playwright MCP.",
    subtopics: ["Selenium Migration", "Test Pyramid & ROI", "Playwright MCP", "Framework Governance"]
  }
];

export const PLAYWRIGHT_FALLBACK_QUESTIONS = [
  {
    id: "pw-q1",
    type: "Interview Q",
    difficulty: "Senior Interview",
    topicTag: "WebSockets vs WebDriver",
    question: "In a technical interview, you're asked: 'Why is Playwright fundamentally faster and less flaky than classic Selenium WebDriver?' What is the most accurate architectural explanation?",
    codeSnippet: "",
    options: [
      "Playwright runs inside the browser's JavaScript event loop, eliminating network overhead.",
      "Playwright communicates over a persistent bidirectional WebSocket connection (CDP/custom protocols) instead of stateless HTTP request/response per command.",
      "Playwright compiles TypeScript directly into Chrome C++ binaries before executing tests.",
      "Playwright disables browser CSS animations and JavaScript timers globally by default."
    ],
    correctIndex: 1,
    explanation: "Playwright runs out-of-process in Node.js and maintains a persistent, bidirectional WebSocket connection to each browser engine. Classic Selenium WebDriver sends a separate stateless HTTP call for every single command (find element, click, getText). Because Playwright keeps a live WebSocket open, it receives real-time DOM and network events with minimal latency. Option A describes in-browser runners like Cypress, which have cross-origin and multi-tab trade-offs Playwright avoids.",
    bestPracticeCode: `// Multi-tab & cross-origin flows work natively over WebSocket
const popupPromise = page.waitForEvent('popup');
await page.getByRole('link', { name: 'External SSO' }).click();
const popup = await popupPromise;
await popup.waitForLoadState();`,
    proTip: "Contrast three architectural pillars in interviews: out-of-process execution (enabling multi-tab/multi-origin), persistent WebSockets (real-time event listening), and lightweight BrowserContext isolation."
  },
  {
    id: "pw-q2",
    type: "Code Challenge",
    difficulty: "Core",
    topicTag: "Async/Await",
    question: "A teammate wrote this Playwright test, and it mysteriously passes in 15ms even when the 'Pay Now' button doesn't exist! Spot the bug:",
    codeSnippet: `test('submits checkout form', async ({ page }) => {
  await page.goto('/checkout');
  page.getByRole('button', { name: 'Pay Now' }).click();
  expect(page.getByText('Order Confirmed')).toBeVisible();
});`,
    options: [
      "page.goto() requires a full https:// URL and cannot accept relative paths.",
      "Both .click() and expect(...).toBeVisible() return Promises missing the 'await' keyword, so the test exits before they resolve.",
      "getByRole() must be awaited before calling .click().",
      "expect() in Playwright is synchronous and throws immediately if text is missing."
    ],
    correctIndex: 1,
    explanation: "Playwright actions like `.click()` and web-first assertions like `expect(locator).toBeVisible()` are asynchronous and return Promises. Without `await`, Node.js schedules them and immediately exits the test—producing a dangerous false positive! Note that Option C is a trap: creating a Locator with `page.getByRole()` is synchronous, so you only await the action or web-first assertion.",
    bestPracticeCode: `test('submits checkout form', async ({ page }) => {
  await page.goto('/checkout');
  await page.getByRole('button', { name: 'Pay Now' }).click();
  await expect(page.getByText('Order Confirmed')).toBeVisible();
});`,
    proTip: "Enable ESLint's `@typescript-eslint/no-floating-promises` rule in CI so missing `await` bugs fail the build automatically before code review."
  },
  {
    id: "pw-q3",
    type: "Conceptual",
    difficulty: "Core",
    topicTag: "BrowserContext",
    question: "What is the exact relationship between Browser, BrowserContext, and Page in Playwright, and why does Playwright create a new BrowserContext per test?",
    codeSnippet: "",
    options: [
      "BrowserContext is a separate OS process, which is why each test uses ~400MB of RAM.",
      "BrowserContext is an isolated incognito-like session inside a single Browser instance (separate cookies, storage, cache) that spins up in milliseconds.",
      "BrowserContext shares cookies across all tests in the same worker so login only happens once.",
      "Page is the parent of BrowserContext, allowing one tab to spawn multiple browsers."
    ],
    correctIndex: 1,
    explanation: "One Browser instance (OS process) can host many lightweight BrowserContexts. Each BrowserContext behaves like a fresh incognito profile with isolated cookies, localStorage, sessionStorage, and permissions—taking only milliseconds to spin up. Inside a BrowserContext, you can open one or more Pages (tabs) sharing that session. This gives full test isolation without launching a heavy browser process per test.",
    bestPracticeCode: `// Two isolated user sessions in the SAME browser process
const adminContext = await browser.newContext({ storageState: 'admin.json' });
const guestContext = await browser.newContext();
const adminPage = await adminContext.newPage();
const guestPage = await guestContext.newPage();`,
    proTip: "When asked how to test real-time chat or collaborative editing between two users, propose spinning up two separate BrowserContexts in a single test."
  },
  {
    id: "pw-q4",
    type: "Code Challenge",
    difficulty: "Tricky",
    topicTag: "Race Conditions",
    question: "You want to click a link that opens a new tab (popup) and assert its title. Which TypeScript pattern prevents a race condition?",
    codeSnippet: `// Pattern A
await page.getByRole('link', { name: 'Docs' }).click();
const popup = await page.waitForEvent('popup');

// Pattern B
const popupPromise = page.waitForEvent('popup');
await page.getByRole('link', { name: 'Docs' }).click();
const popup = await popupPromise;`,
    options: [
      "Pattern A is safer because clicking first guarantees the popup exists before waiting.",
      "Pattern B is required because registering waitForEvent('popup') BEFORE clicking ensures the listener is active before the event fires.",
      "Both patterns are identical because Playwright buffers past popup events indefinitely.",
      "Neither works; you must use waitForTimeout(2000) and then read context.pages()[1]."
    ],
    correctIndex: 1,
    explanation: "In Pattern A, the popup can open while `.click()` is resolving—before `waitForEvent('popup')` even starts listening—causing a timeout hang. Pattern B attaches the event listener first, performs the click, and then awaits the promise so the popup event is never missed.",
    bestPracticeCode: `const popupPromise = page.waitForEvent('popup');
await page.getByRole('link', { name: 'Docs' }).click();
const popup = await popupPromise;
await expect(popup).toHaveTitle(/Playwright/);`,
    proTip: "Declaring `const popupPromise = page.waitForEvent('popup')` before `await click()` is often cleaner to debug than `Promise.all`, because if the click itself fails you immediately see the click error."
  },
  {
    id: "pw-q5",
    type: "Real-World Scenario",
    difficulty: "Tricky",
    topicTag: "Browser Engines",
    question: "Your team needs to test Safari-like rendering on Linux CI runners (Ubuntu) without paying for macOS cloud VMs. How does Playwright solve this?",
    codeSnippet: "",
    options: [
      "Playwright cannot run WebKit on Linux; it falls back to Chromium with a Safari User-Agent.",
      "Playwright bundles a patched open-source WebKit build that runs natively on Linux, Windows, and macOS.",
      "Playwright requires a remote Selenium Grid hosted on a Mac Mini.",
      "Playwright translates Safari CSS into Firefox Gecko automatically."
    ],
    correctIndex: 1,
    explanation: "Playwright ships patched builds of Chromium, Firefox, and WebKit (the engine powering Safari) compiled for Linux, Windows, and macOS. While it won't replicate macOS-only native features like Apple Pay, it runs the real WebKit layout and JavaScript engine natively on affordable Linux CI containers.",
    bestPracticeCode: `// playwright.config.ts
projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit',   use: { ...devices['Desktop Safari'] } },
]`,
    proTip: "Use Linux WebKit in CI to catch 90%+ of Safari layout and JS regressions cheaply, and reserve real macOS/iOS device clouds for release-gate checks like Apple Pay or Safari media codecs."
  },
  {
    id: "pw-q6",
    type: "Code Challenge",
    difficulty: "Senior Interview",
    topicTag: "Async Array Loops",
    question: "Look at this TypeScript code intended to click every 'Archive' button in a list. Why does it behave unpredictably or fail with 'Target closed'?",
    codeSnippet: `const buttons = await page.getByRole('button', { name: 'Archive' }).all();
buttons.forEach(async (btn) => {
  await btn.click();
});
await expect(page.getByText('All Archived')).toBeVisible();`,
    options: [
      "Locator.all() is deprecated and throws an error on more than 1 element.",
      "Array.prototype.forEach does NOT await async callbacks! All clicks fire concurrently while the test jumps straight to expect().",
      "You cannot call .click() inside an arrow function in TypeScript.",
      "getByRole() cannot return multiple elements."
    ],
    correctIndex: 1,
    explanation: "`Array.prototype.forEach()` ignores returned Promises. Every `btn.click()` starts simultaneously in the background while the test moves immediately to `expect()`—and may even close the page mid-click ('Target closed'). Always use a `for...of` loop for sequential async Playwright actions.",
    bestPracticeCode: `const buttons = page.getByRole('button', { name: 'Archive' });
for (const btn of await buttons.all()) {
  await btn.click();
}
await expect(page.getByText('All Archived')).toBeVisible();`,
    proTip: "If clicking 'Archive' removes that row from the DOM, `buttons.all()` indices will shift! In that case, click `buttons.first()` inside a `while (await buttons.count() > 0)` loop instead."
  },
  {
    id: "pw-q7",
    type: "Conceptual",
    difficulty: "Core",
    topicTag: "Test Runner",
    question: "What is the difference between installing `playwright` vs `@playwright/test` in a TypeScript automation project?",
    codeSnippet: "",
    options: [
      "`playwright` is for JavaScript and `@playwright/test` is only for Python.",
      "`@playwright/test` includes the full Playwright Test Runner (fixtures, parallel workers, web-first expect, retries, reporters, tracing), whereas `playwright` is just the core browser automation library.",
      "They are identical packages published under different names.",
      "`@playwright/test` cannot launch real browsers; it only mocks the DOM."
    ],
    correctIndex: 1,
    explanation: "`playwright` is the lower-level browser automation library (great for scraping or PDF generation). `@playwright/test` is the batteries-included end-to-end testing framework built on top of it—offering parallel worker orchestration, built-in `page`/`context`/`request` fixtures, web-first `expect` matchers, automatic trace capture, retries, and rich reporters.",
    bestPracticeCode: `import { test, expect } from '@playwright/test';

test('homepage loads', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Dojo/);
});`,
    proTip: "Prefer `@playwright/test` over pairing raw `playwright` with Jest or Mocha—the built-in fixture isolation, auto-retrying assertions, and Trace Viewer integration save massive debugging time."
  },
  {
    id: "pw-q8",
    type: "Code Challenge",
    difficulty: "Tricky",
    topicTag: "Context Cleanup",
    question: "What happens if you manually create a `newContext()` inside a test and forget to close it in a `finally` block before an assertion fails?",
    codeSnippet: `test('multi-user flow', async ({ browser }) => {
  const customCtx = await browser.newContext();
  const page = await customCtx.newPage();
  await page.goto('/admin');
  await expect(page.getByText('Dashboard')).toBeVisible(); // fails here!
  await customCtx.close();
});`,
    options: [
      "Playwright automatically saves the video and trace for customCtx with no side effects.",
      "customCtx.close() is skipped on failure, leaking the context until the worker terminates and risking incomplete videos/traces.",
      "TypeScript throws a compile error if close() isn't in a finally block.",
      "The CI pipeline immediately crashes with exit code 137."
    ],
    correctIndex: 1,
    explanation: "Because `customCtx` was created manually instead of via a Playwright fixture, a failed assertion skips `await customCtx.close()`. The context stays open until the worker exits, leaking memory and potentially truncating video/trace artifacts. Wrap manual contexts in `try { ... } finally { await customCtx.close(); }` or move them into a custom `test.extend()` fixture.",
    bestPracticeCode: `const customCtx = await browser.newContext();
try {
  const page = await customCtx.newPage();
  await page.goto('/admin');
  await expect(page.getByText('Dashboard')).toBeVisible();
} finally {
  await customCtx.close();
}`,
    proTip: "Whenever you repeat `try/finally` cleanup across 3 or more tests, refactor it into a custom Playwright fixture so teardown is guaranteed even on test timeouts."
  },
  {
    id: "pw-q9",
    type: "Real-World Scenario",
    difficulty: "Core",
    topicTag: "Load States",
    question: "Why does Playwright strongly discourage using `await page.waitForLoadState('networkidle')` in modern SPAs (React/Angular/Next.js)?",
    codeSnippet: "",
    options: [
      "'networkidle' throws a syntax error in TypeScript 5+.",
      "Modern SPAs constantly send background telemetry, polling, or WebSocket heartbeats, making 'networkidle' slow (minimum 500ms delay) and flaky.",
      "'networkidle' only works in Firefox and is ignored in Chromium.",
      "'networkidle' aborts all pending XHR requests automatically."
    ],
    correctIndex: 1,
    explanation: "`networkidle` waits until zero network connections are active for at least 500ms. In modern apps with analytics beacons, SSE streams, or polling, traffic may never stay silent—or it may pause briefly before the UI finishes rendering. Always wait for a concrete user-visible UI signal using web-first assertions.",
    bestPracticeCode: `// Avoid: await page.waitForLoadState('networkidle');
// Prefer waiting for the actual user-visible UI signal:
await page.goto('/dashboard');
await expect(page.getByRole('heading', { name: 'Revenue Overview' })).toBeVisible();`,
    proTip: "If an interviewer asks how you wait for a React page to finish loading, explicitly reject `networkidle` and `waitForTimeout` in favor of web-first UI assertions."
  },
  {
    id: "pw-q10",
    type: "Interview Q",
    difficulty: "Senior Interview",
    topicTag: "BaseURL & Config",
    question: "How should a scalable Playwright + TypeScript suite manage Dev, Staging, and Prod URLs without hardcoding domains inside test files?",
    codeSnippet: "",
    options: [
      "Define global `window.ENV_URL` variables inside every spec file.",
      "Configure `use.baseURL` in `playwright.config.ts` via environment variables (e.g. `process.env.BASE_URL`) and use relative paths like `await page.goto('/login')`.",
      "Maintain 3 duplicate copies of the `tests/` folder for dev, staging, and prod.",
      "Hardcode Staging URLs and rewrite them to Prod using `page.route()`."
    ],
    correctIndex: 1,
    explanation: "Setting `use: { baseURL: process.env.BASE_URL ?? 'http://localhost:3000' }` in `playwright.config.ts` lets `page.goto('/login')` and `request.get('/api/users')` resolve relative paths cleanly across any environment with zero code edits.",
    bestPracticeCode: `// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
  },
});`,
    proTip: "Watch the leading slash rule! If `baseURL` has a subpath like `https://app.com/v2/`, `page.goto('/login')` strips `/v2/`. Use `page.goto('login')` (no leading slash) when targeting subpaths."
  },
  {
    id: "pw-q11",
    type: "Code Challenge",
    difficulty: "Tricky",
    topicTag: "Web-First Assertions",
    question: "Why is Snippet A flaky on slow CI machines while Snippet B is rock-solid?",
    codeSnippet: `// Snippet A
expect(await page.getByText('Saved!').isVisible()).toBe(true);

// Snippet B
await expect(page.getByText('Saved!')).toBeVisible();`,
    options: [
      "isVisible() only checks CSS opacity and ignores display:none.",
      "isVisible() performs an immediate one-time check with zero auto-retry, whereas await expect(locator).toBeVisible() polls until the element appears or times out.",
      "Snippet A throws a TypeScript error because toBe() cannot accept booleans.",
      "Snippet B automatically refreshes the browser page until 'Saved!' appears."
    ],
    correctIndex: 1,
    explanation: "`locator.isVisible()` returns a boolean snapshot immediately without waiting for the element to appear. If the toast message takes 300ms to animate in after an API response, Snippet A fails immediately. Snippet B uses Playwright's web-first assertion, which automatically re-queries and retries until the condition passes or the assertion timeout expires.",
    bestPracticeCode: `// Always prefer web-first assertions for dynamic UI states
await expect(page.getByRole('status')).toHaveText('Saved!');`,
    proTip: "Treat `expect(await locator.isVisible()).toBe(true)` as a code-review red flag—switch it to `await expect(locator).toBeVisible()`."
  },
  {
    id: "pw-q12",
    type: "Interview Q",
    difficulty: "Senior Interview",
    topicTag: "Strict Mode",
    question: "A page has two buttons labeled 'Delete'. You run `await page.getByRole('button', { name: 'Delete' }).click()`. What happens by default in Playwright?",
    codeSnippet: "",
    options: [
      "Playwright silently clicks the first matching button in DOM order.",
      "Playwright throws a Strict Mode violation error because the locator resolved to 2 elements instead of 1.",
      "Playwright clicks both buttons in parallel.",
      "Playwright clicks whichever button is closest to the center of the viewport."
    ],
    correctIndex: 1,
    explanation: "Playwright locators operate in Strict Mode by default. Any action targeting a locator that matches more than one element throws a Strict Mode violation error instead of silently clicking the wrong button. Narrow the locator using a parent container or `.filter({ hasText: '...' })`.",
    bestPracticeCode: `// Scope to the exact row instead of relying on brittle .nth(1)
const row = page.getByRole('row').filter({ hasText: 'Invoice #1042' });
await row.getByRole('button', { name: 'Delete' }).click();`,
    proTip: "Avoid reaching for `.first()` or `.nth(0)` to silence Strict Mode errors—scope to a semantic container with `.filter()` so your test still targets the intended record if list order changes."
  }
];

export const PLAYWRIGHT_TRACK = {
  id: "playwright",
  name: "Playwright + TS",
  shortName: "Playwright",
  fullTitle: "Playwright + TypeScript Mastery",
  shortTag: "TS",
  emoji: "🎭",
  headerSubtitle: "Daily SDET Dojo • TS",
  badgeBg: "#845EC2",
  badgeText: "#FFFFFF",
  accentBg: "#F3F0FF",
  pillBg: "#FFD93D",
  codeFilename: "snippet.spec.ts",
  codeSectionLabel: "Production TypeScript Example",
  searchPlaceholder: 'Search "storageState", "fixture", "strict mode"...',
  senseiRole: 'Principal SDET and Test Automation Architect specializing in modern Playwright (@playwright/test) and TypeScript',
  promptFocusRule: 'Generate high-signal, technically accurate, realistic multiple-choice questions strictly focused on modern Playwright with TypeScript.',
  promptCodeRule: "A concise 'bestPracticeCode' TypeScript snippet showing the clean production pattern.",
  promptSnippetRule: "Ensure at least 4 questions include a concise TypeScript 'codeSnippet' (3 to 10 lines). For non-code questions, set 'codeSnippet' to an empty string \"\".",
  topics: PLAYWRIGHT_TOPICS,
  fallbackQuestions: PLAYWRIGHT_FALLBACK_QUESTIONS,
  spotlightTips: [
    "Contrast three architectural pillars in interviews: out-of-process execution (enabling multi-tab/multi-origin), persistent WebSockets (real-time event listening), and lightweight BrowserContext isolation.",
    "Avoid reaching for .first() or .nth(0) to silence Strict Mode errors—scope to a semantic container with .filter() so your test still targets the intended record if list order changes.",
    "Enable ESLint's @typescript-eslint/no-floating-promises rule in CI so missing await bugs fail the build automatically before code review.",
    "Always use web-first expect(locator).toBeVisible() over isVisible() because web-first assertions auto-wait and auto-retry until timeout."
  ]
};
