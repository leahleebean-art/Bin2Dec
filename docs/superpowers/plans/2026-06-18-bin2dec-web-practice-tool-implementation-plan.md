# Bin2Dec Web Practice Tool Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a plain HTML/CSS/JavaScript single-page binary-to-decimal converter with a binary-to-decimal practice mode.

**Architecture:** Keep the app static and browser-only. Put semantic markup in `index.html`, visual treatment in `styles.css`, and all pure logic plus DOM wiring in `script.js`; pure functions are exported through CommonJS guards so Node's built-in test runner can verify them without a browser.

**Tech Stack:** HTML5, CSS3, vanilla JavaScript, Node.js built-in `node:test`, Git.

---

## File Structure

- Create `index.html`: Single-page app shell with converter and practice sections.
- Create `styles.css`: Responsive learning-tool interface, button groups, result displays, and feedback states.
- Create `script.js`: Pure conversion/practice functions, CommonJS test exports, and browser DOM event wiring.
- Create `tests/logic.test.js`: Node tests for binary conversion, input cleanup, question generation, and answer checking.
- Create `tests/html-smoke.test.js`: Static check that the HTML contains required controls and asset links.
- Create `tests/style-smoke.test.js`: Static check that the stylesheet contains the expected UI selectors and responsive rule.

## Task 1: Core Logic

**Files:**
- Create: `script.js`
- Create: `tests/logic.test.js`

- [ ] **Step 1: Write the failing logic tests**

Create `tests/logic.test.js`:

```js
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  binaryToDecimal,
  sanitizeBinaryInput,
  generateBinaryQuestion,
  checkPracticeAnswer,
} = require("../script.js");

test("binaryToDecimal converts known binary values", () => {
  assert.equal(binaryToDecimal("0"), 0);
  assert.equal(binaryToDecimal("1"), 1);
  assert.equal(binaryToDecimal("1010"), 10);
  assert.equal(binaryToDecimal("11111111"), 255);
});

test("binaryToDecimal rejects invalid binary strings", () => {
  assert.throws(() => binaryToDecimal(""), /Invalid binary input/);
  assert.throws(() => binaryToDecimal("10201"), /Invalid binary input/);
  assert.throws(() => binaryToDecimal("abc"), /Invalid binary input/);
});

test("sanitizeBinaryInput keeps only zeroes and ones", () => {
  assert.deepEqual(sanitizeBinaryInput("1011"), {
    value: "1011",
    changed: false,
  });
  assert.deepEqual(sanitizeBinaryInput("10a201"), {
    value: "1001",
    changed: true,
  });
  assert.deepEqual(sanitizeBinaryInput("abc"), {
    value: "",
    changed: true,
  });
});

test("generateBinaryQuestion creates fixed-length natural binary questions", () => {
  assert.equal(generateBinaryQuestion(4, () => 0), "1000");
  assert.equal(generateBinaryQuestion(4, () => 0.9), "1111");

  const question = generateBinaryQuestion(8, () => 0.4);
  assert.equal(question.length, 8);
  assert.match(question, /^1[01]{7}$/);

  assert.throws(() => generateBinaryQuestion(0), /positive integer/);
});

test("checkPracticeAnswer validates decimal answers", () => {
  assert.deepEqual(checkPracticeAnswer("1010", "10"), {
    status: "correct",
    message: "回答正确",
    correctAnswer: 10,
  });

  assert.deepEqual(checkPracticeAnswer("1010", "9"), {
    status: "incorrect",
    message: "答案不对，正确答案是 10",
    correctAnswer: 10,
  });

  assert.deepEqual(checkPracticeAnswer("1010", ""), {
    status: "invalid",
    message: "请输入十进制答案",
    correctAnswer: 10,
  });

  assert.deepEqual(checkPracticeAnswer("1010", "10.5"), {
    status: "invalid",
    message: "请输入十进制整数",
    correctAnswer: 10,
  });
});
```

- [ ] **Step 2: Run the logic tests and verify they fail**

Run:

```bash
node --test tests/logic.test.js
```

Expected: FAIL because `../script.js` does not exist yet.

- [ ] **Step 3: Implement the pure logic functions**

Create `script.js`:

```js
function binaryToDecimal(binary) {
  if (typeof binary !== "string" || !/^[01]+$/.test(binary)) {
    throw new Error("Invalid binary input");
  }

  return binary.split("").reduce((total, digit) => total * 2 + Number(digit), 0);
}

function sanitizeBinaryInput(value) {
  const original = String(value);
  const cleaned = original.replace(/[^01]/g, "");

  return {
    value: cleaned,
    changed: cleaned !== original,
  };
}

function generateBinaryQuestion(bits, random = Math.random) {
  if (!Number.isInteger(bits) || bits < 1) {
    throw new Error("bits must be a positive integer");
  }

  let question = "1";

  for (let index = 1; index < bits; index += 1) {
    question += random() >= 0.5 ? "1" : "0";
  }

  return question;
}

function checkPracticeAnswer(question, answer) {
  const correctAnswer = binaryToDecimal(question);
  const normalizedAnswer = String(answer).trim();

  if (normalizedAnswer === "") {
    return {
      status: "invalid",
      message: "请输入十进制答案",
      correctAnswer,
    };
  }

  if (!/^\d+$/.test(normalizedAnswer)) {
    return {
      status: "invalid",
      message: "请输入十进制整数",
      correctAnswer,
    };
  }

  if (Number(normalizedAnswer) === correctAnswer) {
    return {
      status: "correct",
      message: "回答正确",
      correctAnswer,
    };
  }

  return {
    status: "incorrect",
    message: `答案不对，正确答案是 ${correctAnswer}`,
    correctAnswer,
  };
}

if (typeof module !== "undefined") {
  module.exports = {
    binaryToDecimal,
    sanitizeBinaryInput,
    generateBinaryQuestion,
    checkPracticeAnswer,
  };
}
```

- [ ] **Step 4: Run the logic tests and verify they pass**

Run:

```bash
node --test tests/logic.test.js
```

Expected: PASS for all 5 tests.

Quality-review follow-up: Task 1 also adds a guard that rejects binary strings longer than
53 bits with `Binary input is too long`, plus a regression test using a 54-character
binary string. This prevents JavaScript `Number` precision loss and must be preserved
by later tasks.

- [ ] **Step 5: Commit the core logic**

Run:

```bash
git add script.js tests/logic.test.js
git commit -m "Add binary conversion logic"
```

Expected: Git creates a commit containing `script.js` and `tests/logic.test.js`.

## Task 2: HTML Structure and DOM Wiring

**Files:**
- Create: `index.html`
- Create: `tests/html-smoke.test.js`
- Modify: `script.js`

- [ ] **Step 1: Write the failing HTML smoke test**

Create `tests/html-smoke.test.js`:

```js
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const htmlPath = path.join(__dirname, "..", "index.html");

test("index.html contains required app controls and assets", () => {
  const html = fs.readFileSync(htmlPath, "utf8");

  assert.match(html, /<link rel="stylesheet" href="styles\.css">/);
  assert.match(html, /<script src="script\.js" defer><\/script>/);

  [
    'id="binary-input"',
    'id="convert-button"',
    'id="decimal-result"',
    'id="conversion-message"',
    'id="difficulty-buttons"',
    'id="practice-question"',
    'id="practice-answer"',
    'id="submit-answer"',
    'id="next-question"',
    'id="practice-feedback"',
  ].forEach((requiredMarkup) => {
    assert.ok(html.includes(requiredMarkup), `Missing ${requiredMarkup}`);
  });
});
```

- [ ] **Step 2: Run the HTML smoke test and verify it fails**

Run:

```bash
node --test tests/html-smoke.test.js
```

Expected: FAIL with `ENOENT` because `index.html` does not exist yet.

- [ ] **Step 3: Create the HTML page**

Create `index.html`:

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>二进制转十进制练习</title>
  <link rel="stylesheet" href="styles.css">
  <script src="script.js" defer></script>
</head>
<body>
  <main class="app-shell">
    <header class="app-header">
      <p class="eyebrow">Bin2Dec</p>
      <h1>二进制转十进制练习</h1>
      <p class="intro">输入二进制查看结果，或用随机题目练习换算。</p>
    </header>

    <section class="tool-grid" aria-label="二进制转换和练习工具">
      <article class="panel" aria-labelledby="converter-title">
        <div class="panel-heading">
          <div>
            <p class="section-label">转换器</p>
            <h2 id="converter-title">二进制转十进制</h2>
          </div>
        </div>

        <label class="field-label" for="binary-input">二进制数字</label>
        <div class="input-row">
          <input
            id="binary-input"
            class="text-input"
            type="text"
            inputmode="numeric"
            autocomplete="off"
            placeholder="例如 1010"
            aria-describedby="conversion-message"
          >
          <button id="convert-button" class="primary-button" type="button">转换</button>
        </div>

        <p id="conversion-message" class="message" aria-live="polite"></p>

        <div class="result-box">
          <span class="result-label">十进制结果</span>
          <strong id="decimal-result">等待输入</strong>
        </div>
      </article>

      <article class="panel" aria-labelledby="practice-title">
        <div class="panel-heading">
          <div>
            <p class="section-label">练习模式</p>
            <h2 id="practice-title">随机题目</h2>
          </div>
        </div>

        <div class="difficulty-group" id="difficulty-buttons" aria-label="选择练习难度">
          <button class="difficulty-button active" type="button" data-level="simple" data-bits="4">简单 4 位</button>
          <button class="difficulty-button" type="button" data-level="standard" data-bits="8">标准 8 位</button>
          <button class="difficulty-button" type="button" data-level="challenge" data-bits="12">挑战 12 位</button>
        </div>

        <div class="question-box">
          <span class="result-label">当前题目</span>
          <strong id="practice-question">1000</strong>
        </div>

        <label class="field-label" for="practice-answer">你的十进制答案</label>
        <div class="input-row">
          <input
            id="practice-answer"
            class="text-input"
            type="text"
            inputmode="numeric"
            autocomplete="off"
            placeholder="输入答案"
            aria-describedby="practice-feedback"
          >
          <button id="submit-answer" class="primary-button" type="button">提交</button>
        </div>

        <p id="practice-feedback" class="message" aria-live="polite"></p>

        <button id="next-question" class="secondary-button" type="button">下一题</button>
      </article>
    </section>
  </main>
</body>
</html>
```

- [ ] **Step 4: Replace `script.js` with logic plus DOM wiring**

Preserve the Task 1 quality-review follow-up: `binaryToDecimal` must reject binary
strings longer than 53 bits, and the conversion UI must catch that error and show
`二进制数字太长，请输入 53 位以内` instead of crashing.

Replace `script.js` with:

```js
const DIFFICULTY_BITS = {
  simple: 4,
  standard: 8,
  challenge: 12,
};

function binaryToDecimal(binary) {
  if (typeof binary !== "string" || !/^[01]+$/.test(binary)) {
    throw new Error("Invalid binary input");
  }

  return binary.split("").reduce((total, digit) => total * 2 + Number(digit), 0);
}

function sanitizeBinaryInput(value) {
  const original = String(value);
  const cleaned = original.replace(/[^01]/g, "");

  return {
    value: cleaned,
    changed: cleaned !== original,
  };
}

function generateBinaryQuestion(bits, random = Math.random) {
  if (!Number.isInteger(bits) || bits < 1) {
    throw new Error("bits must be a positive integer");
  }

  let question = "1";

  for (let index = 1; index < bits; index += 1) {
    question += random() >= 0.5 ? "1" : "0";
  }

  return question;
}

function checkPracticeAnswer(question, answer) {
  const correctAnswer = binaryToDecimal(question);
  const normalizedAnswer = String(answer).trim();

  if (normalizedAnswer === "") {
    return {
      status: "invalid",
      message: "请输入十进制答案",
      correctAnswer,
    };
  }

  if (!/^\d+$/.test(normalizedAnswer)) {
    return {
      status: "invalid",
      message: "请输入十进制整数",
      correctAnswer,
    };
  }

  if (Number(normalizedAnswer) === correctAnswer) {
    return {
      status: "correct",
      message: "回答正确",
      correctAnswer,
    };
  }

  return {
    status: "incorrect",
    message: `答案不对，正确答案是 ${correctAnswer}`,
    correctAnswer,
  };
}

function setMessage(element, message, type = "") {
  element.textContent = message;
  element.className = type ? `message ${type}` : "message";
}

function initializeApp() {
  const binaryInput = document.querySelector("#binary-input");
  const convertButton = document.querySelector("#convert-button");
  const decimalResult = document.querySelector("#decimal-result");
  const conversionMessage = document.querySelector("#conversion-message");
  const difficultyButtons = document.querySelector("#difficulty-buttons");
  const practiceQuestion = document.querySelector("#practice-question");
  const practiceAnswer = document.querySelector("#practice-answer");
  const submitAnswer = document.querySelector("#submit-answer");
  const nextQuestion = document.querySelector("#next-question");
  const practiceFeedback = document.querySelector("#practice-feedback");

  let currentDifficulty = "simple";
  let currentQuestion = "";

  function updateConversionResult(showEmptyPrompt = false) {
    const sanitized = sanitizeBinaryInput(binaryInput.value);

    if (sanitized.changed) {
      binaryInput.value = sanitized.value;
      setMessage(conversionMessage, "已移除非二进制字符", "info");
    } else if (!showEmptyPrompt) {
      setMessage(conversionMessage, "");
    }

    if (sanitized.value === "") {
      decimalResult.textContent = "等待输入";

      if (showEmptyPrompt) {
        setMessage(conversionMessage, "请输入二进制数字", "error");
      }

      return;
    }

    decimalResult.textContent = String(binaryToDecimal(sanitized.value));
  }

  function createQuestion(shouldFocus = false) {
    const bits = DIFFICULTY_BITS[currentDifficulty];

    currentQuestion = generateBinaryQuestion(bits);
    practiceQuestion.textContent = currentQuestion;
    practiceAnswer.value = "";
    setMessage(practiceFeedback, "");

    if (shouldFocus) {
      practiceAnswer.focus();
    }
  }

  function updateActiveDifficulty(selectedButton) {
    difficultyButtons.querySelectorAll(".difficulty-button").forEach((button) => {
      button.classList.toggle("active", button === selectedButton);
    });
  }

  binaryInput.addEventListener("input", () => updateConversionResult(false));
  convertButton.addEventListener("click", () => updateConversionResult(true));

  difficultyButtons.addEventListener("click", (event) => {
    const selectedButton = event.target.closest(".difficulty-button");

    if (!selectedButton) {
      return;
    }

    currentDifficulty = selectedButton.dataset.level;
    updateActiveDifficulty(selectedButton);
    createQuestion(true);
  });

  submitAnswer.addEventListener("click", () => {
    const result = checkPracticeAnswer(currentQuestion, practiceAnswer.value);

    if (result.status === "correct") {
      setMessage(practiceFeedback, result.message, "success");
      return;
    }

    setMessage(practiceFeedback, result.message, result.status === "invalid" ? "error" : "warning");
  });

  practiceAnswer.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      submitAnswer.click();
    }
  });

  nextQuestion.addEventListener("click", () => createQuestion(true));

  createQuestion(false);
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", initializeApp);
}

if (typeof module !== "undefined") {
  module.exports = {
    binaryToDecimal,
    sanitizeBinaryInput,
    generateBinaryQuestion,
    checkPracticeAnswer,
    initializeApp,
  };
}
```

- [ ] **Step 5: Run HTML and logic tests**

Run:

```bash
node --test tests/logic.test.js tests/html-smoke.test.js
```

Expected: PASS for all logic tests and the HTML smoke test.

- [ ] **Step 6: Commit the HTML and DOM wiring**

Run:

```bash
git add index.html script.js tests/html-smoke.test.js
git commit -m "Add Bin2Dec page interactions"
```

Expected: Git creates a commit containing the page structure, DOM behavior, and HTML smoke test.

## Task 3: Styling and Responsive Layout

**Files:**
- Create: `styles.css`
- Create: `tests/style-smoke.test.js`

- [ ] **Step 1: Write the failing style smoke test**

Create `tests/style-smoke.test.js`:

```js
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const cssPath = path.join(__dirname, "..", "styles.css");

test("styles.css contains expected app selectors and responsive rule", () => {
  const css = fs.readFileSync(cssPath, "utf8");

  [
    ".app-shell",
    ".tool-grid",
    ".panel",
    ".input-row",
    ".difficulty-group",
    ".message.success",
    ".message.error",
    "@media",
  ].forEach((selector) => {
    assert.ok(css.includes(selector), `Missing ${selector}`);
  });
});
```

- [ ] **Step 2: Run the style smoke test and verify it fails**

Run:

```bash
node --test tests/style-smoke.test.js
```

Expected: FAIL with `ENOENT` because `styles.css` does not exist yet.

- [ ] **Step 3: Create the stylesheet**

Create `styles.css`:

```css
:root {
  --bg: #f4f7fb;
  --surface: #ffffff;
  --surface-soft: #eef4f8;
  --ink: #17202a;
  --muted: #607080;
  --line: #d8e1ea;
  --primary: #1f7a68;
  --primary-dark: #15594d;
  --accent: #b85c38;
  --success: #147a42;
  --warning: #9a6500;
  --error: #b42318;
  --shadow: 0 18px 45px rgba(23, 32, 42, 0.12);
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  color: var(--ink);
  background:
    linear-gradient(120deg, rgba(31, 122, 104, 0.12), transparent 34%),
    linear-gradient(240deg, rgba(184, 92, 56, 0.11), transparent 32%),
    var(--bg);
  font-family: Arial, "Microsoft YaHei", sans-serif;
}

button,
input {
  font: inherit;
}

.app-shell {
  width: min(1120px, calc(100% - 32px));
  margin: 0 auto;
  padding: 48px 0;
}

.app-header {
  max-width: 720px;
  margin-bottom: 28px;
}

.eyebrow,
.section-label,
.result-label {
  margin: 0;
  color: var(--accent);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: uppercase;
}

h1,
h2 {
  margin: 0;
  line-height: 1.15;
}

h1 {
  margin-top: 8px;
  font-size: 2.4rem;
}

h2 {
  margin-top: 6px;
  font-size: 1.25rem;
}

.intro {
  margin: 14px 0 0;
  color: var(--muted);
  font-size: 1rem;
  line-height: 1.7;
}

.tool-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  align-items: start;
}

.panel {
  min-width: 0;
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  box-shadow: var(--shadow);
}

.panel-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 22px;
}

.field-label {
  display: block;
  margin-bottom: 8px;
  color: var(--ink);
  font-weight: 700;
}

.input-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px;
}

.text-input {
  width: 100%;
  min-height: 46px;
  padding: 0 14px;
  border: 1px solid var(--line);
  border-radius: 8px;
  color: var(--ink);
  background: #fbfdff;
  outline: none;
}

.text-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(31, 122, 104, 0.16);
}

.primary-button,
.secondary-button,
.difficulty-button {
  min-height: 46px;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 700;
}

.primary-button {
  padding: 0 18px;
  color: #ffffff;
  background: var(--primary);
}

.primary-button:hover {
  background: var(--primary-dark);
}

.secondary-button {
  width: 100%;
  margin-top: 16px;
  color: var(--primary);
  background: var(--surface-soft);
}

.secondary-button:hover {
  background: #dcebe6;
}

.message {
  min-height: 22px;
  margin: 10px 0 14px;
  color: var(--muted);
  font-size: 0.92rem;
  line-height: 1.45;
}

.message.info {
  color: var(--primary);
}

.message.success {
  color: var(--success);
}

.message.warning {
  color: var(--warning);
}

.message.error {
  color: var(--error);
}

.result-box,
.question-box {
  display: grid;
  gap: 8px;
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface-soft);
}

#decimal-result,
#practice-question {
  overflow-wrap: anywhere;
  font-size: 2rem;
  line-height: 1.1;
}

.difficulty-group {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 18px;
}

.difficulty-button {
  padding: 0 10px;
  color: var(--muted);
  background: var(--surface-soft);
}

.difficulty-button.active {
  color: #ffffff;
  background: var(--accent);
}

.question-box {
  margin-bottom: 18px;
}

@media (max-width: 760px) {
  .app-shell {
    width: min(100% - 24px, 560px);
    padding: 28px 0;
  }

  h1 {
    font-size: 1.9rem;
  }

  .tool-grid {
    grid-template-columns: 1fr;
  }

  .panel {
    padding: 18px;
  }

  .input-row,
  .difficulty-group {
    grid-template-columns: 1fr;
  }

  .primary-button {
    width: 100%;
  }
}
```

- [ ] **Step 4: Run all automated tests**

Run:

```bash
node --test tests/logic.test.js tests/html-smoke.test.js tests/style-smoke.test.js
```

Expected: PASS for all tests.

- [ ] **Step 5: Commit the styling**

Run:

```bash
git add styles.css tests/style-smoke.test.js
git commit -m "Style Bin2Dec practice tool"
```

Expected: Git creates a commit containing the stylesheet and style smoke test.

## Task 4: Final Verification

**Files:**
- Modify only if verification exposes a defect.

- [ ] **Step 1: Run the full automated test suite**

Run:

```bash
node --test tests/*.test.js
```

Expected: PASS for all automated tests.

- [ ] **Step 2: Open the app locally**

Run on macOS:

```bash
open index.html
```

Expected: The default browser opens the app from the local file.

- [ ] **Step 3: Manually verify conversion behavior**

In the browser:

1. Enter `0`; expected decimal result is `0`.
2. Enter `1`; expected decimal result is `1`.
3. Enter `1010`; expected decimal result is `10`.
4. Enter `11111111`; expected decimal result is `255`.
5. Paste `10a201`; expected input becomes `1001`, message says `已移除非二进制字符`, and decimal result is `9`.
6. Clear the input and click `转换`; expected message says `请输入二进制数字`.

- [ ] **Step 4: Manually verify practice behavior**

In the browser:

1. Confirm the default question is 4 bits and starts with `1`.
2. Click `标准 8 位`; expected question is 8 bits and starts with `1`.
3. Click `挑战 12 位`; expected question is 12 bits and starts with `1`.
4. Type a correct decimal answer and click `提交`; expected feedback says `回答正确`.
5. Click `下一题`; expected a new question and empty answer input.
6. Type an incorrect decimal answer and click `提交`; expected feedback includes the correct answer.
7. Clear the answer and click `提交`; expected feedback says `请输入十进制答案`.
8. Type `10.5` and click `提交`; expected feedback says `请输入十进制整数`.

- [ ] **Step 5: Check mobile layout**

Use the browser's responsive mode or resize the window below 760px.

Expected:

- Converter and practice panels stack vertically.
- Input rows stack so text does not overlap buttons.
- Difficulty buttons stack vertically.
- Result text wraps within its panel.

- [ ] **Step 6: Fix any defects found during manual verification**

If a defect is found, edit the smallest affected file, then run:

```bash
node --test tests/*.test.js
```

Expected: PASS for all automated tests after the fix.

- [ ] **Step 7: Commit verification fixes if any were made**

If files changed during verification, run:

```bash
git add index.html styles.css script.js tests
git commit -m "Fix Bin2Dec verification issues"
```

Expected: Git creates a commit only when verification produced file changes.

- [ ] **Step 8: Confirm final repository status**

Run:

```bash
git status --short --branch
```

Expected: The branch has no uncommitted changes.
