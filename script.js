const MAX_BINARY_BITS = 53;

const DIFFICULTY_BITS = {
  simple: 4,
  standard: 8,
  challenge: 12,
};

function binaryToDecimal(binary) {
  if (typeof binary !== "string" || !/^[01]+$/.test(binary)) {
    throw new Error("Invalid binary input");
  }

  if (binary.length > MAX_BINARY_BITS) {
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

    try {
      decimalResult.textContent = String(binaryToDecimal(sanitized.value));
    } catch (error) {
      decimalResult.textContent = "等待输入";
      setMessage(
        conversionMessage,
        error.message === "Binary input is too long"
          ? "二进制数字太长，请输入 53 位以内"
          : "请输入二进制数字",
        "error"
      );
    }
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

  practiceAnswer.addEventListener("input", () => {
    setMessage(practiceFeedback, "");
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
