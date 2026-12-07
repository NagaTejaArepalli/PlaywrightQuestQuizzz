/**
 * Manual Testing & QA Engineering Track (14 Major Topics + 12 Instant Dojo Questions)
 */

export const MANUAL_TOPICS = [
  {
    day: 1,
    emoji: "🔄",
    title: "SDLC, STLC & Quality Models",
    shortTitle: "SDLC & STLC",
    desc: "Comparing Agile, Waterfall, and V-Model; STLC phases from requirement analysis to test closure; shift-left testing and verification vs validation.",
    subtopics: ["Verification vs Validation", "STLC Entry/Exit Criteria", "Shift-Left QA", "V-Model & Agile QA"]
  },
  {
    day: 2,
    emoji: "📋",
    title: "Test Plan, Strategy & Estimation",
    shortTitle: "Test Planning",
    desc: "Crafting IEEE-aligned test plans, distinguishing Test Strategy vs Test Plan, WBS/three-point estimation, and risk-based testing matrices.",
    subtopics: ["Strategy vs Plan", "Risk-Based Testing", "Three-Point Estimation", "Suspension & Resumption"]
  },
  {
    day: 3,
    emoji: "🎲",
    title: "Black-Box Test Design Techniques",
    shortTitle: "Test Design",
    desc: "Applying Equivalence Partitioning (EP), Boundary Value Analysis (BVA), Decision Tables, State Transition diagrams, and Pairwise combinations.",
    subtopics: ["Equivalence Partitioning", "Boundary Value Analysis", "Decision Tables", "State Transition"]
  },
  {
    day: 4,
    emoji: "✍️",
    title: "Test Cases, Scenarios & RTM",
    shortTitle: "Test Cases & RTM",
    desc: "Breaking epics into high-signal test scenarios and repeatable test cases, writing clear preconditions/expected results, and building forward/backward RTMs.",
    subtopics: ["Scenario vs Test Case", "Preconditions & Data", "Forward/Backward RTM", "Negative Edge Cases"]
  },
  {
    day: 5,
    emoji: "🐞",
    title: "Defect Lifecycle & Bug Triage",
    shortTitle: "Bug Lifecycle",
    desc: "Mastering bug state workflows (New to Closed/Deferred), Severity vs Priority matrices, writing irreproducible-proof bug reports, and triage negotiations.",
    subtopics: ["Severity vs Priority", "Defect Workflow States", "Reproducible Bug Reports", "Root Cause & Leakage"]
  },
  {
    day: 6,
    emoji: "🔥",
    title: "Smoke, Sanity & Regression Testing",
    shortTitle: "Smoke & Regression",
    desc: "Knowing when to run Smoke vs Sanity builds, designing selective impact-based regression suites, retesting fixed defects, and managing release gates.",
    subtopics: ["Smoke vs Sanity", "Retesting vs Regression", "Impact Analysis", "Build Verification"]
  },
  {
    day: 7,
    emoji: "🧭",
    title: "Exploratory, Ad-Hoc & Session QA",
    shortTitle: "Exploratory QA",
    desc: "Session-Based Test Management (SBTM), test charters, heuristic tours (SFDPOT), error guessing, and uncovering defects missed by scripted checks.",
    subtopics: ["Test Charters & SBTM", "Heuristic Tours", "Error Guessing", "Monkey vs Ad-Hoc"]
  },
  {
    day: 8,
    emoji: "🔌",
    title: "Manual API Testing & Postman",
    shortTitle: "API & Postman",
    desc: "Validating REST contracts manually with HTTP verbs, status codes (2xx/4xx/5xx), headers/auth tokens, idempotency, and DevTools Network tab debugging.",
    subtopics: ["HTTP Verbs & Status Codes", "Auth & CORS Debugging", "Idempotency & Payloads", "DevTools Network Tab"]
  },
  {
    day: 9,
    emoji: "🗄️",
    title: "SQL & Database Validation for QA",
    shortTitle: "SQL & DB QA",
    desc: "Verifying UI-to-DB persistence, ACID transactions, INNER vs LEFT JOIN checks, NULL/constraint validation, and catching orphaned database records.",
    subtopics: ["UI-to-DB Integrity", "JOINs & Aggregations", "Constraints & NULLs", "Data Migration Checks"]
  },
  {
    day: 10,
    emoji: "♿",
    title: "Cross-Browser, UI & Accessibility",
    shortTitle: "UI & A11y QA",
    desc: "Responsive viewport testing, keyboard-only navigation, WCAG 2.1 AA contrast & screen-reader checks, and catching layout overflow bugs.",
    subtopics: ["WCAG 2.1 AA Basics", "Keyboard Navigation", "Responsive Breakpoints", "Localization & RTL"]
  },
  {
    day: 11,
    emoji: "📱",
    title: "Mobile App Testing (Android & iOS)",
    shortTitle: "Mobile QA",
    desc: "Testing native vs hybrid apps under interrupts (calls, notifications, backgrounding), throttled 3G/offline transitions, permissions, and battery/OS fragmentation.",
    subtopics: ["Interrupt & Lifecycle", "Network & Offline Sync", "Permissions & Biometrics", "Emulator vs Real Device"]
  },
  {
    day: 12,
    emoji: "🏃",
    title: "Agile Ceremonies & Shift-Left QA",
    shortTitle: "Agile QA",
    desc: "Three Amigos refinement, Definition of Ready/Done, in-sprint test execution, exploratory pairing with developers, and managing carryover debt.",
    subtopics: ["Three Amigos & Refinement", "DoR vs DoD", "In-Sprint Testing", "Bug Bash Facilitation"]
  },
  {
    day: 13,
    emoji: "🔐",
    title: "Security, Performance & UAT Basics",
    shortTitle: "Security & UAT",
    desc: "Spotting OWASP Top 10 manual risks (IDOR, XSS, broken auth), differentiating Load vs Stress vs Spike tests, and coordinating Alpha, Beta & UAT sign-offs.",
    subtopics: ["IDOR & XSS Checks", "Load vs Stress vs Soak", "Alpha vs Beta vs UAT", "Production Smoke Checks"]
  },
  {
    day: 14,
    emoji: "👑",
    title: "Senior QA Lead Mock Interview & Sign-Off",
    shortTitle: "QA Lead Mock",
    desc: "Making Go/No-Go release decisions under tight deadlines, calculating Defect Leakage & DRE metrics, and defending quality trade-offs to stakeholders.",
    subtopics: ["Go / No-Go Criteria", "DRE & Defect Leakage", "Hotfix Risk Triage", "Stakeholder Communication"]
  }
];

export const MANUAL_FALLBACK_QUESTIONS = [
  {
    id: "man-q1",
    type: "Conceptual",
    difficulty: "Core",
    topicTag: "Verification vs Validation",
    question: "During sprint refinement, a QA engineer reviews PRDs and Figma wireframes before any code is written, then later executes end-to-end tests on the staging build. Which statement accurately maps these two activities?",
    codeSnippet: "",
    options: [
      "Both activities are Validation because they are performed by QA.",
      "Reviewing PRDs/wireframes is Verification (are we building the product right?), while executing the staging build is Validation (did we build the right product?).",
      "Reviewing PRDs is Validation (static testing), while executing staging is Verification (dynamic testing).",
      "Verification happens only in production, whereas Validation happens only in unit tests."
    ],
    correctIndex: 1,
    explanation: "Verification is static checking of artifacts (requirements reviews, design walkthroughs, static code analysis) to verify compliance with specs ('building the product right'). Validation is dynamic execution of running software to verify it satisfies real user needs ('building the right product'). Option C swaps the two definitions.",
    bestPracticeCode: `// Shift-Left QA Checklist (Verification -> Validation)
1. [Verification] Review Acceptance Criteria for ambiguity & edge cases
2. [Verification] Pair on API contract schema before frontend/backend split
3. [Validation]   Run exploratory charter & regression tests on deployed build`,
    proTip: "Mention 'cost of defects' in interviews: catching a requirement gap during Verification costs 10x–100x less than discovering it during production Validation."
  },
  {
    id: "man-q2",
    type: "Code Challenge",
    difficulty: "Tricky",
    topicTag: "Boundary Value Analysis",
    question: "An e-commerce coupon field accepts integer order quantities from 1 to 100 inclusive (1 <= qty <= 100). Using standard 2-value Boundary Value Analysis + invalid partitions, which minimal test input set covers all boundaries?",
    codeSnippet: `Rule: Discount applies when Quantity is between 1 and 100 (inclusive).
Input type: Integer`,
    options: [
      "0, 50, 100",
      "0, 1, 2, 99, 100, 101",
      "1, 50, 100, 101",
      "-100, 0, 50, 100, 200"
    ],
    correctIndex: 1,
    explanation: "Standard 2-value BVA tests each boundary edge plus its immediate invalid/valid neighbor: lower boundary (0 invalid, 1 valid, 2 valid-inside) and upper boundary (99 valid-inside, 100 valid, 101 invalid). Notice 50 is an interior equivalence partition value rather than a boundary value, and testing 0 & 101 catches off-by-one `<` vs `<=` bugs.",
    bestPracticeCode: `// Boundary Value + Equivalence Partition Matrix
Invalid Low : qty = 0    -> Expect validation error ("Min 1")
Valid Min   : qty = 1, 2 -> Expect discount applied
Valid Mid   : qty = 50   -> Equivalence representative
Valid Max   : qty = 99, 100 -> Expect discount applied
Invalid High: qty = 101  -> Expect validation error ("Max 100")`,
    proTip: "Always clarify whether the interviewer wants 2-value BVA (min-1, min, max, max+1) or 3-value BVA (min-1, min, min+1, max-1, max, max+1) to show ISTQB rigor."
  },
  {
    id: "man-q3",
    type: "Real-World Scenario",
    difficulty: "Core",
    topicTag: "Severity vs Priority",
    question: "A typo appears in your company's brand logo on the main Landing Page and Checkout Header, though payment processing works fine. How should this bug be classified in triage?",
    codeSnippet: `Summary: Brand name misspelled as "PayFastt" on Hero Banner & Checkout Header
Impact: Functional flow works; brand credibility harmed on high-traffic pages.`,
    options: [
      "High Severity, High Priority — every visual bug breaks checkout functionality.",
      "Low Severity, High Priority — minimal functional impact, but urgent business/reputation fix before release.",
      "High Severity, Low Priority — crashes the UI layout so fix next quarter.",
      "Low Severity, Low Priority — cosmetic issues never need urgent fixes."
    ],
    correctIndex: 1,
    explanation: "Severity measures technical/functional impact on the system (a typo does not break workflows or corrupt data, so Severity is Low). Priority measures business urgency to fix (a misspelled company logo on the main landing page hurts customer trust immediately, making Priority High). Classic interview contrast: a rare crash on an obsolete IE11 screen is High Severity / Low Priority.",
    bestPracticeCode: `Severity = System / Functional Impact (Blocker, Critical, Major, Minor)
Priority = Business / Release Urgency  (P0 Immediate, P1 Next Build, P2 Backlog)
Example: Typo in Homepage Logo -> Low Severity + High Priority (P1/P0)`,
    proTip: "Keep a ready real-world pair for both quadrants: High Sev / Low Prio (crash on deprecated legacy report) and Low Sev / High Prio (logo typo or wrong copyright year)."
  },
  {
    id: "man-q4",
    type: "Conceptual",
    difficulty: "Tricky",
    topicTag: "Smoke vs Sanity",
    question: "Development fixed 2 critical bugs in the Tax Calculation module and deployed Build 2.4.1 to staging. You have 45 minutes before UAT opens. Which testing approach fits best?",
    codeSnippet: "",
    options: [
      "Full Regression Testing across all 800 test cases.",
      "Sanity Testing (focused verification of the Tax Calculation fixes and closely related checkout totals) after confirming the build is stable.",
      "Monkey Testing without reading any tickets.",
      "Alpha Testing with external customers."
    ],
    correctIndex: 1,
    explanation: "Sanity Testing is a narrow, deep check performed on a stable build after minor code changes or bug fixes to confirm the specific changed area (Tax Calculation) works and hasn't broken adjacent flows. Smoke Testing is a broad, shallow check ('build verification test') run on every new build to confirm core health (app boots, login works) before deeper testing.",
    bestPracticeCode: `// Quick Rule of Thumb
Smoke Testing  = Wide & Shallow ("Does the new build even boot & login?")
Sanity Testing = Narrow & Deep  ("Did the bugfix/change in Module X truly work?")
Retesting      = Re-running the exact failed test case on the new build`,
    proTip: "Mention that Smoke checks are prime candidates for CI automation, whereas Sanity often mixes targeted automated checks with focused exploratory verification."
  },
  {
    id: "man-q5",
    type: "Code Challenge",
    difficulty: "Tricky",
    topicTag: "HTTP Status Codes",
    question: "While testing a 'Create Coupon' REST endpoint manually in Postman, you send a valid payload without an Authorization header. Which status code indicates a bug in the API contract if returned?",
    codeSnippet: `POST /api/v1/coupons
Headers: Content-Type: application/json
Body: { "code": "SAVE20", "percent": 20 }
Observed Response: 500 Internal Server Error`,
    options: [
      "500 is expected whenever auth headers are omitted.",
      "500 is a server bug—missing authentication should return 401 Unauthorized (or 403 Forbidden if authenticated without permission).",
      "It should return 204 No Content.",
      "It should return 404 Not Found with a created coupon ID."
    ],
    correctIndex: 1,
    explanation: "Any 5xx response (`500 Internal Server Error`) on invalid or unauthenticated client input indicates an unhandled server exception (e.g. NullPointerException on `user.id`). Missing/invalid credentials must return `401 Unauthorized`, while valid credentials lacking role permission must return `403 Forbidden`.",
    bestPracticeCode: `// REST Auth & Validation Contract Cheat Sheet
400 Bad Request   -> Malformed JSON or failed field validation
401 Unauthorized  -> Missing, expired, or invalid token
403 Forbidden     -> Logged in, but lacks role/ownership (e.g. IDOR guard)
409 Conflict      -> Duplicate unique resource (e.g. email already registered)
500 Server Error  -> NEVER acceptable for expected negative client inputs!`,
    proTip: "In Postman, always test negative auth cases: no token (401), expired token (401), and another user's token accessing your resource ID (403 to prevent IDOR)."
  },
  {
    id: "man-q6",
    type: "Real-World Scenario",
    difficulty: "Senior Interview",
    topicTag: "UI-to-DB Validation",
    question: "You update a user's shipping address in the UI and see a green 'Address Updated!' toast, then refresh the page and the OLD address reappears. Where should you inspect first to isolate the root cause?",
    codeSnippet: `UI Action: PUT /profile/address -> Toast shows "Address Updated!"
After F5 Reload: Old address renders again.`,
    options: [
      "Report immediately that the browser cache is permanently broken.",
      "Inspect the DevTools Network tab for the PUT/PATCH request & response body, then query the database directly to see whether the DB write committed or UI state mocked success.",
      "Clear OS DNS cache and reboot the server.",
      "Skip investigation since the green toast appeared."
    ],
    correctIndex: 1,
    explanation: "When UI shows success but reload reverts data, either (a) the frontend displayed an optimistic toast despite a failed/ignored API response, (b) the API returned 200 without committing the DB transaction, or (c) the GET endpoint reads stale cache/wrong column. Checking Network payload + DB table pinpoints frontend vs backend vs persistence in 60 seconds.",
    bestPracticeCode: `-- Verify actual persistence in DB after UI/API call
SELECT id, street_line1, city, updated_at
FROM user_addresses
WHERE user_id = 4821
ORDER BY updated_at DESC;`,
    proTip: "Attaching exact API request/response payloads + SQL query results to your bug ticket cuts developer debugging time in half."
  },
  {
    id: "man-q7",
    type: "Conceptual",
    difficulty: "Core",
    topicTag: "Traceability Matrix (RTM)",
    question: "What critical risk does a bidirectional Requirements Traceability Matrix (RTM) prevent before release?",
    codeSnippet: "",
    options: [
      "It automatically runs unit tests in Jenkins.",
      "Forward tracing prevents untested requirements (coverage gaps), while backward tracing catches gold-plating/orphan test cases that no longer map to valid requirements.",
      "It replaces the need for bug tracking tools like Jira.",
      "It guarantees zero UI styling differences between Chrome and Safari."
    ],
    correctIndex: 1,
    explanation: "A bidirectional RTM maps Requirements <-> Test Cases <-> Defects. Forward traceability (Requirement -> Test Case) ensures every business requirement has test coverage before sign-off. Backward traceability (Test Case -> Requirement) ensures tests tie back to real requirements, avoiding wasted execution on deprecated features.",
    bestPracticeCode: `| Req ID   | Feature Summary        | Linked Test Cases     | Status | Defects |
|----------|------------------------|-----------------------|--------|---------|
| REQ-104  | Apply Promo Discount   | TC-201, TC-202, TC-203| Pass   | BUG-89  |
| REQ-105  | Wallet Partial Refund  | TC-210, TC-211        | Blocked| BUG-94  |`,
    proTip: "Pair the RTM with defect links so leadership can immediately see which business requirement is blocked by open P0/P1 defects."
  },
  {
    id: "man-q8",
    type: "Real-World Scenario",
    difficulty: "Tricky",
    topicTag: "Decision Table Testing",
    question: "A banking app gives Free Wire Transfers only if: (1) Account is 'Premier' OR (2) Balance >= $25,000, AND Account is NOT Frozen. How many unique rule combinations exist in a full Boolean Decision Table before collapsing?",
    codeSnippet: `Conditions:
C1: Is Premier? (T/F)
C2: Balance >= $25,000? (T/F)
C3: Account Frozen? (T/F)`,
    options: [
      "3 combinations (one per condition)",
      "6 combinations (3 x 2)",
      "8 combinations (2^3 = 8 rules)",
      "12 combinations"
    ],
    correctIndex: 2,
    explanation: "A Decision Table with `n` binary (True/False) conditions has `2^n` combinations. Here `n = 3`, so `2^3 = 8` rules. Decision tables excel at exposing overlooked compound business rules (such as a Premier user with $30k whose account is Frozen—Freeze must override Fee Waiver!).",
    bestPracticeCode: `// Sample Collapsed Decision Rules (C3=Frozen overrides C1/C2)
Rule 1: C3=T, C1=Any, C2=Any  -> Action: Block Transfer (Frozen)
Rule 2: C3=F, C1=T,   C2=Any  -> Action: Free Wire Transfer
Rule 3: C3=F, C1=F,   C2=T    -> Action: Free Wire Transfer
Rule 4: C3=F, C1=F,   C2=F    -> Action: Charge $15 Fee`,
    proTip: "Whenever requirements contain multiple 'AND / OR / EXCEPT' rules, draw a quick Decision Table—it almost always reveals an unstated edge case during Three Amigos!"
  },
  {
    id: "man-q9",
    type: "Code Challenge",
    difficulty: "Senior Interview",
    topicTag: "Defect Leakage & DRE",
    question: "During Sprint 12, QA found 45 valid bugs in staging, and customers later reported 5 escaped bugs in production. What is the Defect Removal Efficiency (DRE) and Defect Leakage %?",
    codeSnippet: `Bugs caught pre-release (QA/Dev): 45
Bugs escaped to production (UAT/Prod): 5`,
    options: [
      "DRE = 95%, Defect Leakage = 5%",
      "DRE = 90% (45 / 50), Defect Leakage = 10% (5 / 50)",
      "DRE = 88.9% (40 / 45), Defect Leakage = 11.1%",
      "DRE = 50%, Defect Leakage = 50%"
    ],
    correctIndex: 1,
    explanation: "Total defects = Defects caught before release (45) + Defects escaped to production (5) = 50. `DRE = (45 / 50) * 100 = 90%`, and `Defect Leakage = (5 / 50) * 100 = 10%`. Tracking leaked defects by root cause drives better regression coverage.",
    bestPracticeCode: `DRE (%)            = [Defects Caught Pre-Release / (Pre-Release + Prod Escapes)] * 100
Defect Leakage (%) = [Prod Escapes / (Pre-Release + Prod Escapes)] * 100
-> 45 / (45 + 5) = 90% DRE | 5 / 50 = 10% Leakage`,
    proTip: "Never use defect count alone to judge QA performance—always pair DRE with Defect Leakage root-cause retrospectives (e.g., missing test data, untested device, or late hotfix)."
  },
  {
    id: "man-q10",
    type: "Real-World Scenario",
    difficulty: "Tricky",
    topicTag: "Mobile Interrupt Testing",
    question: "Users report that submitting a Payment in your Android/iOS app charges their card twice if they switch apps for 2FA OTP and return. What manual testing category catches this?",
    codeSnippet: `Scenario: Tap "Pay" -> Incoming Call / Switch to SMS App for OTP -> Return to App -> Double Charge`,
    options: [
      "Static White-Box Testing",
      "Mobile Interrupt & App Lifecycle Testing (combined with API idempotency verification)",
      "SQL Injection Testing",
      "Color Contrast Accessibility Testing"
    ],
    correctIndex: 1,
    explanation: "Mobile Interrupt and Lifecycle testing verifies app state across backgrounding/foregrounding (`onPause`/`onResume`), incoming calls, low-battery warnings, and OS memory pressure. Pairing manual interrupt testing with backend idempotency-key checks prevents duplicate charges.",
    bestPracticeCode: `// Mobile Checkout Interrupt Checklist
1. Background app mid-request -> return after 10s / 2min
2. Switch to SMS/Authenticator app during 3DS/OTP -> verify state preserved
3. Toggle Airplane Mode before submit -> tap Pay -> restore Wi-Fi -> verify 1 charge only`,
    proTip: "Always test 'double-tap on slow 3G' plus 'background & resume' on checkout buttons—those two manual checks catch huge revenue-impacting bugs."
  },
  {
    id: "man-q11",
    type: "Conceptual",
    difficulty: "Core",
    topicTag: "Exploratory QA",
    question: "How does Session-Based Test Management (SBTM) differ from unguided 'Ad-Hoc' testing?",
    codeSnippet: "",
    options: [
      "SBTM requires automating every click before executing manually.",
      "SBTM structures exploratory testing around time-boxed charters (60–90 min), clear mission focus, debrief notes, and defect logs, rather than random unstructured clicking.",
      "Ad-hoc testing uses TestNG, while SBTM uses Cucumber.",
      "SBTM is only done by end customers after production release."
    ],
    correctIndex: 1,
    explanation: "Exploratory testing is simultaneous learning, test design, and test execution. SBTM brings accountability and repeatability to exploratory work through a specific Charter ('Explore Checkout Promo Stacking under network throttling'), a time-box, session notes, and a quick lead debrief—unlike ad-hoc testing which lacks charters or traceability.",
    bestPracticeCode: `// SBTM Test Charter Template
Charter : Explore Promo Code stacking with Gift Cards on Safari Mobile
Area    : Checkout / Payments | Duration: 60 mins
Focus   : Rapid multiple applies, browser back button, expired promo mid-session
Notes   : Found BUG-412 when pressing Back after gift card partial apply`,
    proTip: "When asked how you test a brand-new feature with sparse documentation, outline a 60-minute SBTM exploratory charter to map flows and uncover high-risk areas quickly."
  },
  {
    id: "man-q12",
    type: "Interview Q",
    difficulty: "Senior Interview",
    topicTag: "OWASP IDOR Security",
    question: "While manually testing a SaaS invoice portal as User A, you change `/api/invoices/1001` to `/api/invoices/1002` in Postman using User A's cookie and receive User B's PDF invoice! What vulnerability did you find?",
    codeSnippet: `GET /api/invoices/1002
Cookie: session=user_A_valid_token
Response: 200 OK { "customer": "User B Corp", "total": "$14,200" }`,
    options: [
      "Cross-Site Scripting (XSS)",
      "Insecure Direct Object Reference (IDOR) / Broken Object Level Authorization (BOLA)",
      "Buffer Overflow",
      "Stale Element Reference"
    ],
    correctIndex: 1,
    explanation: "IDOR (Insecure Direct Object Reference, categorized under Broken Access Control in OWASP) happens when an endpoint verifies authentication (User A is logged in) but fails to check ownership/authorization for the requested resource ID (`1002`). Always test cross-account resource IDs manually during feature QA!",
    bestPracticeCode: `// Manual Security Check for Every CRUD Endpoint
1. Authenticate as User A -> note resource ID created by User B
2. Replay GET/PUT/DELETE with User A's token targeting User B's ID
3. Expected: 403 Forbidden or 404 Not Found (NEVER 200 OK!)`,
    proTip: "Checking for IDOR/BOLA on every new REST endpoint takes 2 minutes in Postman or DevTools and makes you stand out immediately as a security-minded QA engineer."
  }
];

export const MANUAL_TRACK = {
  id: "manual",
  name: "Manual Testing",
  shortName: "Manual QA",
  fullTitle: "Manual Testing & QA Engineering",
  shortTag: "QA",
  emoji: "📝",
  headerSubtitle: "Manual QA Dojo • ISTQB & API",
  badgeBg: "#00897B",
  badgeText: "#FFFFFF",
  accentBg: "#E6FCF5",
  pillBg: "#FFD93D",
  codeFilename: "qa-artifact.txt",
  codeSectionLabel: "Reference QA Artifact / Query",
  searchPlaceholder: 'Search "BVA", "Severity", "IDOR", "Smoke"...',
  senseiRole: 'Principal QA Architect and ISTQB Test Lead specializing in Manual Testing, Test Design Techniques, API/Postman QA, SQL Validation, Mobile QA, and Defect Management',
  promptFocusRule: 'Generate high-signal, practical multiple-choice questions strictly focused on Manual Testing, Test Design (EP/BVA/Decision Tables), STLC, Bug Triage, Manual API/DB Testing, Mobile QA, and Agile QA.',
  promptCodeRule: "A concise 'bestPracticeCode' showing a clean QA checklist, test matrix, SQL query, HTTP example, or bug report template.",
  promptSnippetRule: "Include a concise 'codeSnippet' (HTTP request/response, SQL query, boundary rules, or scenario block, 3 to 8 lines) on relevant technical/scenario questions, and empty string \"\" for purely conceptual questions.",
  topics: MANUAL_TOPICS,
  fallbackQuestions: MANUAL_FALLBACK_QUESTIONS,
  spotlightTips: [
    "Catching a requirement ambiguity during static Verification (refinement) costs 10x–100x less than discovering a bug after production Validation.",
    "Always differentiate Severity (technical impact) from Priority (business urgency): a brand-name typo on checkout is Low Severity but High Priority.",
    "Run cross-user IDOR checks on every new REST endpoint using Postman—verify User A gets 403/404 when requesting User B's record ID.",
    "Use Decision Tables whenever requirements combine multiple AND/OR/EXCEPT conditions—it quickly reveals conflicting business rules."
  ]
};
