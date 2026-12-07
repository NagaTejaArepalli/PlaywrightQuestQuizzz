/**
 * Automation Testing Track: Java + Selenium + TestNG + Cucumber BDD
 * (14 Major Topics + 12 Instant Dojo Questions)
 */

export const AUTOMATION_TOPICS = [
  {
    day: 1,
    emoji: "☕",
    title: "Core Java for SDETs: OOP & Immutability",
    shortTitle: "Core Java OOP",
    desc: "Mastering Polymorphism, Abstraction vs Interfaces, String Pool & immutability, final/finally/finalize, and custom checked vs unchecked exceptions.",
    subtopics: ["OOP & Dynamic Dispatch", "String Pool & StringBuilder", "Abstract vs Interface", "Exception Hierarchy"]
  },
  {
    day: 2,
    emoji: "📦",
    title: "Java Collections, Generics & Streams",
    shortTitle: "Collections & Streams",
    desc: "Choosing ArrayList vs LinkedList vs HashMap vs ConcurrentHashMap, equals()/hashCode() contracts, Generics, and Java 8+ Stream API filtering.",
    subtopics: ["List / Set / Map Internals", "equals() & hashCode()", "Java Streams & Lambdas", "ConcurrentHashMap"]
  },
  {
    day: 3,
    emoji: "🕸️",
    title: "Selenium 4 W3C WebDriver Architecture",
    shortTitle: "Selenium Architecture",
    desc: "How W3C WebDriver protocol replaced JSON Wire Protocol, WebDriverManager / Selenium Manager, RemoteWebDriver, and Selenium Grid 4.",
    subtopics: ["W3C WebDriver Protocol", "Selenium Manager", "RemoteWebDriver & Grid 4", "Session & Capabilities"]
  },
  {
    day: 4,
    emoji: "🎯",
    title: "Precision Locators: XPath Axes & CSS",
    shortTitle: "XPath & CSS",
    desc: "Crafting maintainable relative XPath axes (following-sibling, ancestor, contains), CSS selector speed vs XPath power, and dynamic IDs.",
    subtopics: ["XPath Axes", "CSS vs XPath", "Dynamic Attributes", "Shadow DOM in Selenium 4"]
  },
  {
    day: 5,
    emoji: "⏳",
    title: "Waits, Synchronization & Stale Elements",
    shortTitle: "Selenium Waits",
    desc: "Why mixing Implicit and Explicit waits causes unpredictable delays, WebDriverWait + ExpectedConditions, FluentWait polling, and StaleElementReferenceException.",
    subtopics: ["Implicit vs Explicit Trap", "WebDriverWait & FluentWait", "StaleElementReference", "Custom ExpectedConditions"]
  },
  {
    day: 6,
    emoji: "🪟",
    title: "Frames, Windows, Alerts & Actions",
    shortTitle: "Frames & Actions",
    desc: "Switching between nested iframes (parentFrame vs defaultContent), window handles, browser Alerts, Actions chains, and JavascriptExecutor pitfalls.",
    subtopics: ["switchTo().frame()", "Window Handles Set", "Actions Drag & Hover", "JavascriptExecutor"]
  },
  {
    day: 7,
    emoji: "🧪",
    title: "TestNG Core: Lifecycle & testng.xml",
    shortTitle: "TestNG Core",
    desc: "Mastering @BeforeSuite/@BeforeClass/@BeforeMethod order, Hard Assert vs SoftAssert.assertAll(), groups, dependencies, and suite XML configuration.",
    subtopics: ["Annotation Hierarchy", "Assert vs SoftAssert", "dependsOnMethods & Groups", "testng.xml Parameters"]
  },
  {
    day: 8,
    emoji: "⚡",
    title: "TestNG Parallelism, DataProvider & Listeners",
    shortTitle: "TestNG Advanced",
    desc: "Parameterized @DataProvider (including parallel=true), ITestListener hooks, IRetryAnalyzer for flake mitigation, and thread-count tuning.",
    subtopics: ["@DataProvider & Matrices", "ITestListener & IReporter", "IRetryAnalyzer", "Parallel Suite Execution"]
  },
  {
    day: 9,
    emoji: "🏛️",
    title: "Page Object Model & ThreadLocal Drivers",
    shortTitle: "POM & ThreadLocal",
    desc: "ThreadLocal<WebDriver> for parallel execution safety, By locators vs @FindBy PageFactory stale risks, fluent page chaining, and BaseTest hooks.",
    subtopics: ["ThreadLocal<WebDriver>", "By vs @FindBy PageFactory", "Fluent Page Methods", "BasePage Abstractions"]
  },
  {
    day: 10,
    emoji: "🥒",
    title: "Cucumber BDD: Gherkin & Feature Design",
    shortTitle: "Cucumber Gherkin",
    desc: "Writing declarative Given/When/Then scenarios, Scenario Outline + Examples tables, Background, DataTables, and tag expressions (@smoke and not @wip).",
    subtopics: ["Declarative vs Imperative", "Scenario Outline", "DataTables & Background", "Tag Filtering Logic"]
  },
  {
    day: 11,
    emoji: "🔗",
    title: "Cucumber Step Defs, Hooks & PicoContainer",
    shortTitle: "BDD Hooks & DI",
    desc: "Implementing @Before/@After/@BeforeStep hooks, Cucumber Expressions, sharing WebDriver state across Step classes with PicoContainer DI, and TestNG Runner.",
    subtopics: ["Hooks & Ordering", "PicoContainer State DI", "Cucumber Expressions", "AbstractTestNGCucumberTests"]
  },
  {
    day: 12,
    emoji: "📊",
    title: "Data-Driven Config, Excel POI & JSON",
    shortTitle: "Data-Driven QA",
    desc: "Reading test data via Apache POI (Excel), Jackson JSON POJOs, ConfigReader properties vs System.getProperty(-Denv), and Java Faker factories.",
    subtopics: ["Apache POI Streaming", "Jackson POJO Mapping", "Env Properties & -D Flags", "Dynamic Test Data"]
  },
  {
    day: 13,
    emoji: "🚀",
    title: "Maven, Extent/Allure Reports & CI/CD",
    shortTitle: "Maven & CI/CD",
    desc: "Maven Surefire/Failsafe plugin lifecycles, attaching Base64 screenshots on failure to ExtentReports/Allure, Docker Selenoid/Grid, and Jenkins/GitHub Actions.",
    subtopics: ["Maven Surefire Profiles", "Extent & Allure Reporting", "Failure Screenshot Hooks", "CI Headless Execution"]
  },
  {
    day: 14,
    emoji: "👑",
    title: "Senior Java SDET Framework Interview",
    shortTitle: "Java SDET Mock",
    desc: "Architecting an end-to-end hybrid Selenium + RestAssured + TestNG + Cucumber framework, design patterns (Factory, Singleton, Strategy), and code reviews.",
    subtopics: ["DriverFactory Pattern", "Hybrid UI + RestAssured", "Memory Leaks & Threading", "Framework Scalability"]
  }
];

export const AUTOMATION_FALLBACK_QUESTIONS = [
  {
    id: "auto-q1",
    type: "Code Challenge",
    difficulty: "Tricky",
    topicTag: "WebDriver Synchronization",
    question: "A Selenium Java framework sets BOTH `driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(10))` globally AND uses `new WebDriverWait(driver, Duration.ofSeconds(15))` for missing elements. What happens when checking invisibility of an element?",
    codeSnippet: `driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(10));
WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(15));
wait.until(ExpectedConditions.invisibilityOfElementLocated(By.id("spinner")));`,
    options: [
      "Explicit wait completely overrides Implicit wait, returning in 0ms if missing.",
      "Selenium throws an IllegalStateException whenever both waits are configured.",
      "Every internal findElement poll inside WebDriverWait triggers the 10s implicit wait, causing erratic delays up to 20+ seconds!",
      "Implicit wait doubles the timeout to 150 seconds automatically."
    ],
    correctIndex: 2,
    explanation: "Official Selenium documentation strongly warns against mixing Implicit and Explicit waits. When `WebDriverWait` checks whether `#spinner` is absent/invisible, it invokes `findElement` under the hood, which blocks for the entire 10-second implicit wait on each poll cycle—leading to unpredictable wait inflation (e.g. 20s instead of 15s). Always keep Implicit Wait at `0` and rely exclusively on Explicit / Fluent waits.",
    bestPracticeCode: `// Keep implicit wait at 0; use Explicit WebDriverWait consistently
driver.manage().timeouts().implicitlyWait(Duration.ZERO);
WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(15));
wait.until(ExpectedConditions.invisibilityOfElementLocated(By.id("spinner")));`,
    proTip: "If asked in a Senior Java SDET interview how to manage waits, state clearly: 'Implicit wait = ZERO globally; encapsulate Explicit/FluentWait inside BasePage helper methods.'"
  },
  {
    id: "auto-q2",
    type: "Interview Q",
    difficulty: "Senior Interview",
    topicTag: "ThreadLocal Safety",
    question: "You set `parallel=\"methods\" thread-count=\"4\"` in `testng.xml`. Suddenly tests intermittently cross-click each other's tabs or fail with `NoSuchSessionException`! Why?",
    codeSnippet: `public class DriverManager {
    public static WebDriver driver; // shared static field!
    public static void initDriver() { driver = new ChromeDriver(); }
}`,
    options: [
      "TestNG does not support parallel=\"methods\" with ChromeDriver.",
      "A plain `static WebDriver` is shared across all 4 threads, causing race conditions and premature quits; you must isolate instances with `ThreadLocal<WebDriver>`.",
      "ChromeDriver only allows 1 thread per machine.",
      "You forgot to mark `initDriver()` as `final`."
    ],
    correctIndex: 1,
    explanation: "Because `static WebDriver driver` lives once per JVM classloader, all 4 TestNG threads overwrite and call `driver.quit()` on the exact same reference! Wrapping the driver in `private static final ThreadLocal<WebDriver> tlDriver = new ThreadLocal<>();` gives each worker thread its own isolated browser session—and calling `tlDriver.remove()` in `@AfterMethod` prevents memory leaks.",
    bestPracticeCode: `public final class DriverManager {
    private static final ThreadLocal<WebDriver> TL_DRIVER = new ThreadLocal<>();

    public static WebDriver getDriver() { return TL_DRIVER.get(); }
    public static void setDriver(WebDriver d) { TL_DRIVER.set(d); }
    public static void unload() {
        if (TL_DRIVER.get() != null) {
            TL_DRIVER.get().quit();
            TL_DRIVER.remove(); // crucial to prevent memory leak
        }
    }
}`,
    proTip: "Always mention `ThreadLocal.remove()` during teardown (`@AfterMethod` / `@After`)—interviewers love seeing you guard against thread-pool memory leaks!"
  },
  {
    id: "auto-q3",
    type: "Code Challenge",
    difficulty: "Core",
    topicTag: "TestNG SoftAssert",
    question: "Look at this TestNG test verifying a user profile card. Even though the email mismatches, TestNG reports the test as PASSED! Why?",
    codeSnippet: `@Test
public void verifyProfileCard() {
    SoftAssert soft = new SoftAssert();
    soft.assertEquals(profilePage.getName(), "Naga");
    soft.assertEquals(profilePage.getEmail(), "wrong@test.com"); // fails!
}`,
    options: [
      "SoftAssert ignores Strings and only checks integers.",
      "Missing `soft.assertAll()` at the end of the test! Without assertAll(), SoftAssert records failures silently without throwing AssertionError.",
      "TestNG requires `@BeforeTest` to activate SoftAssert.",
      "assertEquals requires 3 arguments in TestNG."
    ],
    correctIndex: 1,
    explanation: "Unlike `Assert.assertEquals(...)` (Hard Assert, which throws immediately), `SoftAssert` buffers assertion failures so remaining checks continue executing. If you forget `soft.assertAll()` at the end of the `@Test` method, TestNG never throws the collected errors and marks the test GREEN! Also create a fresh `new SoftAssert()` inside each `@Test`—never share one across methods.",
    bestPracticeCode: `@Test
public void verifyProfileCard() {
    SoftAssert soft = new SoftAssert();
    soft.assertEquals(profilePage.getName(), "Naga", "Name mismatch");
    soft.assertEquals(profilePage.getEmail(), "naga@test.com", "Email mismatch");
    soft.assertAll(); // Collate and throw all collected assertion errors
}`,
    proTip: "Never declare `SoftAssert` as a class-level field without resetting per test, or an earlier failure will poison every subsequent `@Test` in that class."
  },
  {
    id: "auto-q4",
    type: "Conceptual",
    difficulty: "Core",
    topicTag: "TestNG Lifecycle",
    question: "In TestNG, what is the exact execution order of configuration annotations when a test class has 2 `@Test` methods?",
    codeSnippet: "",
    options: [
      "@BeforeTest -> @BeforeSuite -> @BeforeClass -> @BeforeMethod -> @Test",
      "@BeforeSuite -> @BeforeTest -> @BeforeClass -> @BeforeMethod -> @Test (and @BeforeMethod runs before EACH @Test)",
      "@BeforeClass -> @BeforeMethod -> @BeforeSuite -> @BeforeTest -> @Test",
      "@BeforeMethod runs only once per class, while @BeforeClass runs before every @Test."
    ],
    correctIndex: 1,
    explanation: "TestNG executes outside-in: `@BeforeSuite` (once per XML suite) -> `@BeforeTest` (once per `<test>` tag in `testng.xml`) -> `@BeforeClass` (once per Java class) -> `@BeforeMethod` (before EVERY individual `@Test` method). `@After*` annotations run in exact reverse order.",
    bestPracticeCode: `// Standard Parallel WebDriver Lifecycle
@BeforeSuite  // Load env config / init ExtentReports
@BeforeMethod // Launch isolated ThreadLocal<WebDriver> for this test
@Test         // Execute test logic
@AfterMethod  // Capture screenshot on failure & tlDriver.unload()
@AfterSuite   // Flush ExtentReports / close shared pools`,
    proTip: "Note the key trap: `@BeforeTest` corresponds to the XML `<test>` tag in `testng.xml`, NOT an individual `@Test` method (`@BeforeMethod` does that!)."
  },
  {
    id: "auto-q5",
    type: "Code Challenge",
    difficulty: "Tricky",
    topicTag: "StaleElementReference",
    question: "Your Selenium code finds a table row, clicks 'Refresh Rates' (which re-renders the React DOM table), and then calls `priceCell.getText()`. Why does it throw `StaleElementReferenceException`?",
    codeSnippet: `WebElement priceCell = driver.findElement(By.cssSelector("tr.btc td.price"));
driver.findElement(By.id("refresh-btn")).click(); // React re-renders <table>
String updatedPrice = priceCell.getText(); // BOOM!`,
    options: [
      "getText() cannot read currency values with decimals.",
      "The previously cached DOM element reference was destroyed when React replaced the `<table>` node, making `priceCell` stale.",
      "CSS selectors only work once per WebDriver session.",
      "Clicking a button clears all Java String variables."
    ],
    correctIndex: 1,
    explanation: "`WebElement` stores an internal W3C element ID pointing to a specific DOM node instance. When AJAX/React re-renders that section of the DOM, the old node is detached even if visually identical HTML appears. Fix this by storing `By` locators (not cached `WebElement` references) and re-locating after DOM mutations, or using `ExpectedConditions.refreshed(...)`.",
    bestPracticeCode: `By priceLocator = By.cssSelector("tr.btc td.price");
driver.findElement(By.id("refresh-btn")).click();

WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));
String updatedPrice = wait.until(ExpectedConditions.refreshed(
    ExpectedConditions.visibilityOfElementLocated(priceLocator)
)).getText();`,
    proTip: "This is why many senior Java SDETs prefer `By` fields in Page Objects over `@FindBy` fields—unless wrapped carefully, PageFactory caching makes stale-element handling harder on dynamic SPAs."
  },
  {
    id: "auto-q6",
    type: "Code Challenge",
    difficulty: "Tricky",
    topicTag: "Core Java Strings",
    question: "What does this Core Java snippet print—a classic SDET interview warmup on String Pool vs Heap objects?",
    codeSnippet: `String s1 = "Playwright";
String s2 = "Playwright";
String s3 = new String("Playwright");
System.out.println((s1 == s2) + " " + (s1 == s3) + " " + s1.equals(s3));`,
    options: [
      "true true true",
      "true false true",
      "false false true",
      "true false false"
    ],
    correctIndex: 1,
    explanation: "`s1` and `s2` are string literals referencing the exact same interned object in the JVM String Constant Pool, so `s1 == s2` is `true`. `new String(...)` forces a distinct object on the heap, so reference equality `s1 == s3` is `false`, while content equality `s1.equals(s3)` is `true`.",
    bestPracticeCode: `// Always compare Strings with Objects.equals() or .equals() — NEVER ==
if ("CONFIRMED".equals(orderStatus)) {
    Assert.assertTrue(true);
}`,
    proTip: "Calling `\"EXPECTED\".equals(actual)` (constant on the left) safely avoids `NullPointerException` if `actual` comes back `null` from a WebElement or API!"
  },
  {
    id: "auto-q7",
    type: "Real-World Scenario",
    difficulty: "Tricky",
    topicTag: "Cucumber BDD Design",
    question: "Which Cucumber Gherkin scenario follows BDD best practices for long-term maintainability?",
    codeSnippet: `// Option A
When user enters "alex@qa.io" into "#email_input"
And user clicks "//button[@id='submit_btn']"

// Option B
When Alex signs in with valid customer credentials
Then Alex should see the Account Dashboard`,
    options: [
      "Option A, because exposing CSS/XPath in feature files avoids creating Page Objects.",
      "Option B, because Gherkin should describe declarative business behavior ('what') rather than imperative UI selectors ('how').",
      "Both violate Cucumber syntax because `When` cannot appear without `Given`.",
      "Option A executes twice as fast as Option B in Maven."
    ],
    correctIndex: 1,
    explanation: "Cucumber BDD is a collaboration tool for Three Amigos (PO, Dev, QA). Feature files written imperatively with CSS/XPath locators (Option A) break every time an HTML ID changes and become unreadable noise for stakeholders. Keep Gherkin declarative (Option B) and encapsulate selectors/actions inside Step Definitions + Page Objects.",
    bestPracticeCode: `Feature: Customer Login
  @smoke @auth
  Scenario Outline: Sign in across user roles
    Given the user is on the Sign In page
    When "<role>" signs in with valid credentials
    Then the "<landingPage>" banner should be visible

    Examples:
      | role     | landingPage       |
      | customer | Account Dashboard |
      | admin    | Admin Console     |`,
    proTip: "Wait to introduce Cucumber only if business stakeholders actually read Feature files—for pure engineering API/UI teams, direct TestNG + Allure steps are often leaner!"
  },
  {
    id: "auto-q8",
    type: "Interview Q",
    difficulty: "Senior Interview",
    topicTag: "PicoContainer DI",
    question: "In a Cucumber Java framework with 4 separate Step Definition files (`LoginSteps`, `CartSteps`, `CheckoutSteps`, `OrderSteps`), how do you cleanly share runtime test data (like `orderId` or `WebDriver`) without `static` globals breaking parallel runs?",
    codeSnippet: `// LoginSteps creates an orderId; CheckoutSteps needs to verify that orderId.`,
    options: [
      "Store `orderId` in a `public static String orderId` variable.",
      "Inject a shared `TestContext` / `ScenarioContext` POJO via constructor dependency injection (e.g. `cucumber-picocontainer`), giving each Scenario its own fresh context instance.",
      "Write `orderId` to a shared `temp.txt` file on disk.",
      "Merge all 4,000 lines into a single giant StepDefinitions class."
    ],
    correctIndex: 1,
    explanation: "Adding `cucumber-picocontainer` enables automatic constructor injection per Scenario execution. Creating a `TestContext` class (holding `DriverManager`, `ScenarioContext` map, and Page Objects) and accepting it in each Step Definition constructor keeps parallel scenarios 100% thread-safe with zero static globals.",
    bestPracticeCode: `public class TestContext {
    public WebDriver driver;
    public Map<String, Object> scenarioData = new HashMap<>();
}

public class CheckoutSteps {
    private final TestContext context;
    public CheckoutSteps(TestContext context) { // Injected by PicoContainer!
        this.context = context;
    }
}`,
    proTip: "Mentioning PicoContainer constructor injection is one of the strongest signals of real-world Cucumber BDD architecture experience."
  },
  {
    id: "auto-q9",
    type: "Code Challenge",
    difficulty: "Core",
    topicTag: "XPath Axes",
    question: "A dynamic web table has no unique IDs. You need to click the 'Edit' button in the exact row containing customer text `'Acme Corp'`. Which relative XPath uses axes cleanly?",
    codeSnippet: `<tr>
  <td>Acme Corp</td>
  <td>Active</td>
  <td><button>Edit</button></td>
</tr>`,
    options: [
      "/html/body/div[3]/table/tbody/tr[4]/td[3]/button",
      "//tr[td[normalize-space()='Acme Corp']]//button[normalize-space()='Edit']",
      "//button[1]",
      "//td[@text='Acme Corp']/button"
    ],
    correctIndex: 1,
    explanation: "`//tr[td[normalize-space()='Acme Corp']]//button[normalize-space()='Edit']` (or using `following-sibling::td//button`) anchors to the `<tr>` containing `'Acme Corp'` and locates its `Edit` button regardless of row position or extra whitespace. Absolute XPath (`/html/body/...`) breaks on any layout tweak.",
    bestPracticeCode: `// Or using explicit sibling axis from the target cell:
By editBtn = By.xpath(
  "//td[normalize-space()='Acme Corp']/following-sibling::td//button[normalize-space()='Edit']"
);`,
    proTip: "Prefer `normalize-space()` over `text()` in XPath when buttons or table cells contain padding spaces or newline characters from formatted HTML."
  },
  {
    id: "auto-q10",
    type: "Real-World Scenario",
    difficulty: "Tricky",
    topicTag: "TestNG DataProvider",
    question: "You want a single TestNG `@DataProvider` to run 50 Excel/JSON login cases concurrently across 5 threads without freezing the suite. How do you enable parallel data-provider execution?",
    codeSnippet: `@DataProvider(name = "loginUsers", parallel = ???)
public Object[][] getUsers() { ... }`,
    options: [
      "`@DataProvider(name = \"loginUsers\", parallel = true)` combined with `data-provider-thread-count=\"5\"` in `testng.xml`.",
      "Set `threadPoolSize = 5` without `parallel = true`.",
      "Make `getUsers()` `synchronized`.",
      "TestNG `@DataProvider` can only execute sequentially."
    ],
    correctIndex: 0,
    explanation: "Adding `parallel = true` on `@DataProvider` instructs TestNG to run each returned row concurrently using a thread pool whose size defaults to 10 (configurable via `data-provider-thread-count=\"5\"` at the `<suite>` level in `testng.xml`). Combined with `ThreadLocal<WebDriver>`, data-driven tests scale effortlessly.",
    bestPracticeCode: `// Test Class
@DataProvider(name = "loginUsers", parallel = true)
public Object[][] getUsers() {
    return new Object[][] { {"user1", "pass1"}, {"user2", "pass2"} };
}

// testng.xml
<suite name="Regression" data-provider-thread-count="5">`,
    proTip: "Remember: `@Test(invocationCount = 5, threadPoolSize = 5)` repeats the SAME test 5 times, whereas `@DataProvider(parallel = true)` runs DIFFERENT data rows in parallel!"
  },
  {
    id: "auto-q11",
    type: "Code Challenge",
    difficulty: "Tricky",
    topicTag: "Selenium Grid & Remote",
    question: "Your local Selenium test uploads a file using `fileInput.sendKeys(\"/Users/qa/avatar.png\")`. When run on a remote Docker Selenium Grid container, it fails with `File not found`! What Selenium API fixes remote file uploads?",
    codeSnippet: `WebDriver driver = new RemoteWebDriver(new URL("http://grid:4444"), options);
driver.findElement(By.cssSelector("input[type='file']")).sendKeys("C:\\data\\avatar.png");`,
    options: [
      "Use `Actions.dragAndDrop()` across the OS desktop.",
      "Register `((RemoteWebDriver) driver).setFileDetector(new LocalFileDetector())` so Selenium automatically transfers the local file over the network to the Grid node.",
      "Only SFTP upload works with Selenium Grid.",
      "Switch `implicitlyWait` to 60 seconds."
    ],
    correctIndex: 1,
    explanation: "The remote Grid container cannot see your CI runner's local filesystem path! Setting `LocalFileDetector` on `RemoteWebDriver` tells Selenium to zip and stream the local file to a temporary path inside the Grid node container before passing the path to `<input type=\"file\">`.",
    bestPracticeCode: `if (driver instanceof RemoteWebDriver remoteDriver) {
    remoteDriver.setFileDetector(new LocalFileDetector());
}
driver.findElement(By.cssSelector("input[type='file']"))
      .sendKeys(Paths.get("src/test/resources/avatar.png").toAbsolutePath().toString());`,
    proTip: "Guard `setFileDetector` with `instanceof RemoteWebDriver` (and avoid setting it when running plain local `ChromeDriver` unless checked, or use a clean `DriverFactory`)."
  },
  {
    id: "auto-q12",
    type: "Interview Q",
    difficulty: "Senior Interview",
    topicTag: "Selenium 4 vs Playwright & Retry",
    question: "Your team wants failed Selenium + TestNG tests to retry once automatically in CI, WITHOUT polluting ExtentReports with false-positive failure screenshots for flaky tests that passed on retry. How is this structured?",
    codeSnippet: "",
    options: [
      "Wrap every single test method body in a `while(true)` loop.",
      "Implement TestNG `IRetryAnalyzer` + `IAnnotationTransformer` (to apply retry globally), and listen to `ITestListener.onTestSkipped` vs `onTestFailure` so only final failures attach screenshots.",
      "Use `Thread.sleep(5000)` before every assertion.",
      "Set `alwaysRun = true` on `@Test`."
    ],
    correctIndex: 1,
    explanation: "TestNG's `IRetryAnalyzer` marks failed-then-retried attempts as `SKIP` (or `RETRIED`) and only invokes `onTestFailure` when all retries are exhausted. Pairing `IRetryAnalyzer` with `IAnnotationTransformer` attaches retry logic cleanly across all tests in `testng.xml` without adding `retryAnalyzer = ...` to every `@Test` annotation!",
    bestPracticeCode: `public class RetryTransformer implements IAnnotationTransformer {
    @Override
    public void transform(ITestAnnotation annotation, Class testClass,
                          Constructor testConstructor, Method testMethod) {
        annotation.setRetryAnalyzer(RetryAnalyzer.class);
    }
}`,
    proTip: "Always log retried tests as 'Flaky/Quarantined' in CI metrics—automatic retries should stabilize CI noise temporarily, never hide real race conditions forever!"
  }
];

export const AUTOMATION_TRACK = {
  id: "automation",
  name: "Java Automation",
  shortName: "Java + Selenium",
  fullTitle: "Automation Testing (Java • Selenium • TestNG • Cucumber BDD)",
  shortTag: "JAVA",
  emoji: "☕",
  headerSubtitle: "Java SDET • Selenium, TestNG & BDD",
  badgeBg: "#E63946",
  badgeText: "#FFFFFF",
  accentBg: "#FFE3E3",
  pillBg: "#FFD93D",
  codeFilename: "AutomationTest.java",
  codeSectionLabel: "Production Java / BDD Example",
  searchPlaceholder: 'Search "ThreadLocal", "SoftAssert", "XPath", "Cucumber"...',
  senseiRole: 'Principal Java SDET and Test Automation Architect specializing in Core Java, Selenium 4 WebDriver, TestNG, and Cucumber BDD',
  promptFocusRule: 'Generate high-signal, technically accurate, realistic multiple-choice questions covering Core Java for SDETs, Selenium WebDriver, TestNG, and Cucumber BDD (Gherkin, Hooks, PicoContainer, Runners).',
  promptCodeRule: "A concise 'bestPracticeCode' snippet in Java, TestNG XML, or Gherkin showing the clean production pattern.",
  promptSnippetRule: "Ensure at least 4 questions include a concise Java, Gherkin, or testng.xml 'codeSnippet' (3 to 10 lines). For non-code questions, set 'codeSnippet' to an empty string \"\".",
  topics: AUTOMATION_TOPICS,
  fallbackQuestions: AUTOMATION_FALLBACK_QUESTIONS,
  spotlightTips: [
    "Keep Implicit Wait at ZERO globally when using Selenium Explicit Waits (WebDriverWait / FluentWait)—mixing the two triggers unpredictable wait inflation.",
    "Wrap WebDriver in ThreadLocal<WebDriver> and call remove() in @AfterMethod so TestNG parallel execution stays 100% isolated and leak-free.",
    "Write Cucumber Gherkin declaratively (business behavior, not XPath/CSS selectors) and share scenario state safely using PicoContainer constructor injection.",
    "Never forget softAssert.assertAll() at the end of TestNG SoftAssert tests—without it, failed checks silently report green!"
  ]
};
