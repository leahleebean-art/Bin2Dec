const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const { initializeApp } = require("../script.js");

const htmlPath = path.join(__dirname, "..", "index.html");

function createFakeElement() {
  const listeners = {};

  return {
    value: "",
    textContent: "",
    className: "",
    dataset: {},
    classList: {
      toggle() {},
    },
    addEventListener(eventName, handler) {
      listeners[eventName] = handler;
    },
    dispatch(eventName, event = {}) {
      if (listeners[eventName]) {
        listeners[eventName](event);
      }
    },
    focus() {},
    querySelectorAll() {
      return [];
    },
  };
}

function createAppElements() {
  return {
    "#binary-input": createFakeElement(),
    "#convert-button": createFakeElement(),
    "#decimal-result": createFakeElement(),
    "#conversion-message": createFakeElement(),
    "#difficulty-buttons": createFakeElement(),
    "#practice-question": createFakeElement(),
    "#practice-answer": createFakeElement(),
    "#submit-answer": createFakeElement(),
    "#next-question": createFakeElement(),
    "#practice-feedback": createFakeElement(),
  };
}

test("index.html contains required app controls and assets", () => {
  const html = fs.readFileSync(htmlPath, "utf8");

  assert.match(html, /<link rel="stylesheet" href="styles\.css">/);
  assert.match(html, /<script src="script\.js" defer><\/script>/);
  assert.doesNotMatch(html, /\sdata-bits="/);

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

test("initializeApp clears practice feedback when answer changes", () => {
  const elements = createAppElements();
  const originalDocument = global.document;

  global.document = {
    querySelector(selector) {
      return elements[selector];
    },
  };

  try {
    initializeApp();

    elements["#practice-feedback"].textContent = "回答正确";
    elements["#practice-feedback"].className = "message success";
    elements["#practice-answer"].dispatch("input");

    assert.equal(elements["#practice-feedback"].textContent, "");
    assert.equal(elements["#practice-feedback"].className, "message");
  } finally {
    if (originalDocument === undefined) {
      delete global.document;
    } else {
      global.document = originalDocument;
    }
  }
});
