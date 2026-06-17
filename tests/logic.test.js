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

test("binaryToDecimal rejects binary strings longer than 53 bits", () => {
  const longBinary = "1".repeat(54);

  assert.throws(() => binaryToDecimal(longBinary), /too long/);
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
