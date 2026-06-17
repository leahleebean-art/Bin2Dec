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
