function binaryToDecimal(binary) {
  if (typeof binary !== "string" || !/^[01]+$/.test(binary)) {
    throw new Error("Invalid binary input");
  }

  if (binary.length > 53) {
    throw new Error("Binary input is too long");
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
