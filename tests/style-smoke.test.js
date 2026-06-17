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
