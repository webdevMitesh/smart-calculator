/* ========================================
   SMART CALCULATOR
   Features:
   - Basic arithmetic
   - Decimal numbers
   - Negative numbers
   - Percentage
   - Square (x²)
   - Chained calculations
   - Repeated equals
   - Clear and Backspace
   - Mouse and keyboard input
======================================== */

/* ---------- 1. Calculator State ---------- */

let currentInput = "0";
let firstNumber = null;
let operator = null;

let waitingForSecondNumber = false;
let resultDisplayed = false;
let errorState = false;

let lastOperator = null;
let lastOperand = null;

/* ---------- 2. DOM Elements ---------- */

const display = document.querySelector("#display");
const buttons = document.querySelectorAll(".buttons button");

if (!display) {
  throw new Error("Calculator display #display not found.");
}

/* ---------- 3. Display Functions ---------- */

function updateDisplay() {
  display.textContent = currentInput;
}

function formatResult(result) {
  if (typeof result !== "number" || !Number.isFinite(result)) {
    return "Calculation error";
  }

  return String(Number(result.toFixed(10)));
}

function showError(message) {
  currentInput = message;
  errorState = true;

  firstNumber = null;
  operator = null;

  waitingForSecondNumber = false;
  resultDisplayed = true;

  lastOperator = null;
  lastOperand = null;

  updateDisplay();
}

/* ---------- 4. Math Operations ---------- */

function add(a, b) {
  return a + b;
}

function subtract(a, b) {
  return a - b;
}

function multiply(a, b) {
  return a * b;
}

function divide(a, b) {
  if (b === 0) {
    return "Cannot divide by zero";
  }

  return a / b;
}

function percentage(a, b) {
  return (a / 100) * b;
}

function square(a) {
  return a * a;
}

function calculate(a, b, selectedOperator) {
  let result;

  switch (selectedOperator) {
    case "+":
      result = add(a, b);
      break;

    case "-":
      result = subtract(a, b);
      break;

    case "*":
      result = multiply(a, b);
      break;

    case "/":
      result = divide(a, b);
      break;

    default:
      return "Invalid operator";
  }

  if (typeof result === "string") {
    return result;
  }

  if (!Number.isFinite(result)) {
    return "Calculation error";
  }

  return result;
}

/* ---------- 5. Clear Calculator ---------- */

function clearCalculator() {
  currentInput = "0";

  firstNumber = null;
  operator = null;

  waitingForSecondNumber = false;
  resultDisplayed = false;
  errorState = false;

  lastOperator = null;
  lastOperand = null;

  updateDisplay();
}

/* ---------- 6. Fresh Input Handling ---------- */

function startFreshInput() {
  if (errorState) {
    clearCalculator();
  }

  if (resultDisplayed) {
    currentInput = "0";

    resultDisplayed = false;

    firstNumber = null;
    operator = null;

    waitingForSecondNumber = false;

    lastOperator = null;
    lastOperand = null;
  }
}

/* ---------- 7. Number Input ---------- */

function appendNumber(number) {
  startFreshInput();

  if (waitingForSecondNumber) {
    currentInput = number;

    waitingForSecondNumber = false;
  } else if (currentInput === "0") {
    currentInput = number;
  } else if (currentInput === "-0") {
    currentInput = "-" + number;
  } else {
    currentInput += number;
  }

  updateDisplay();
}

/* ---------- 8. Decimal Input ---------- */

function appendDecimal() {
  startFreshInput();

  if (waitingForSecondNumber) {
    currentInput = "0.";

    waitingForSecondNumber = false;
  } else if (!currentInput.includes(".")) {
    currentInput += ".";
  }

  updateDisplay();
}

/* ---------- 9. Negative Number Support ---------- */

function toggleSign() {
  if (errorState) return;

  if (waitingForSecondNumber) {
    currentInput = "-0";

    waitingForSecondNumber = false;
  } else if (currentInput === "0") {
    currentInput = "-0";
  } else if (currentInput === "-0") {
    currentInput = "0";
  } else if (currentInput.startsWith("-")) {
    currentInput = currentInput.slice(1);
  } else {
    currentInput = "-" + currentInput;
  }

  resultDisplayed = false;

  updateDisplay();
}

/* ---------- 10. Operator Handling ---------- */

function chooseOperator(selectedOperator) {
  if (errorState) return;

  const inputNumber = Number(currentInput);

  if (!Number.isFinite(inputNumber)) return;

  // Replace operator if second number hasn't been entered.
  if (firstNumber !== null && operator !== null && waitingForSecondNumber) {
    operator = selectedOperator;

    updateDisplay();
    return;
  }

  // Calculate pending operation before selecting next operator.
  if (firstNumber !== null && operator !== null) {
    const result = calculate(firstNumber, inputNumber, operator);

    if (typeof result === "string") {
      showError(result);
      return;
    }

    currentInput = formatResult(result);
    firstNumber = result;
  } else {
    firstNumber = inputNumber;
  }

  operator = selectedOperator;

  waitingForSecondNumber = true;
  resultDisplayed = false;

  lastOperator = null;
  lastOperand = null;

  updateDisplay();
}

/* ---------- 11. Percentage ---------- */

function applyPercentage() {
  if (errorState) return;

  const currentNumber = Number(currentInput);

  if (!Number.isFinite(currentNumber)) return;

  // Standalone percentage: 50% = 0.5
  if (firstNumber === null || operator === null) {
    currentInput = formatResult(currentNumber / 100);

    resultDisplayed = true;

    updateDisplay();
    return;
  }

  // If waiting for the second number, use zero.
  if (waitingForSecondNumber) {
    currentInput = "0";

    waitingForSecondNumber = false;
  }

  const secondNumber = Number(currentInput);

  // Addition and subtraction:
  // Calculate percentage of the first number.
  if (operator === "+" || operator === "-") {
    currentInput = formatResult(percentage(firstNumber, secondNumber));
  } else {
    // Multiplication and division:
    // Convert percentage to decimal.
    currentInput = formatResult(secondNumber / 100);
  }

  if (currentInput === "Calculation error") {
    showError(currentInput);
    return;
  }

  updateDisplay();
}

/* ---------- 12. Square ---------- */

function calculateSquare() {
  if (errorState) return;

  const number = Number(currentInput);

  if (!Number.isFinite(number)) return;

  const result = square(number);

  if (!Number.isFinite(result)) {
    showError("Calculation error");
    return;
  }

  currentInput = formatResult(result);

  waitingForSecondNumber = false;
  resultDisplayed = true;

  updateDisplay();
}

/* ---------- 13. Backspace ---------- */

function deleteLastCharacter() {
  if (errorState) {
    clearCalculator();
    return;
  }

  if (waitingForSecondNumber || resultDisplayed) {
    return;
  }

  currentInput = currentInput.slice(0, -1);

  if (currentInput === "" || currentInput === "-") {
    currentInput = "0";
  }

  updateDisplay();
}

/* ---------- 14. Equals ---------- */

function calculateResult() {
  if (errorState) return;

  // Calculate pending operation.
  if (firstNumber !== null && operator !== null) {
    if (waitingForSecondNumber) {
      return;
    }

    const secondNumber = Number(currentInput);

    if (!Number.isFinite(secondNumber)) {
      showError("Calculation error");
      return;
    }

    const result = calculate(firstNumber, secondNumber, operator);

    if (typeof result === "string") {
      showError(result);
      return;
    }

    // Store operation for repeated equals.
    lastOperator = operator;
    lastOperand = secondNumber;

    currentInput = formatResult(result);

    firstNumber = null;
    operator = null;

    waitingForSecondNumber = false;
    resultDisplayed = true;

    updateDisplay();
    return;
  }

  // Repeat previous calculation.
  if (lastOperator !== null && lastOperand !== null) {
    const previousResult = Number(currentInput);

    const result = calculate(previousResult, lastOperand, lastOperator);

    if (typeof result === "string") {
      showError(result);
      return;
    }

    currentInput = formatResult(result);

    resultDisplayed = true;

    updateDisplay();
  }
}

/* ---------- 15. Main Input Handler ---------- */

function handleInput(value) {
  // Numbers
  if (/^\d$/.test(value)) {
    appendNumber(value);
    return;
  }

  // Decimal
  if (value === ".") {
    appendDecimal();
    return;
  }

  // Positive / negative
  if (value === "+/-" || value === "±") {
    toggleSign();
    return;
  }

  // Operators
  if (["+", "-", "*", "/"].includes(value)) {
    chooseOperator(value);
    return;
  }

  // Percentage
  if (value === "%") {
    applyPercentage();
    return;
  }

  // Square
  if (value === "x²" || value === "x^2") {
    calculateSquare();
    return;
  }

  // Equals
  if (value === "=") {
    calculateResult();
    return;
  }

  // Clear
  if (value === "C" || value === "AC") {
    clearCalculator();
    return;
  }

  if (value === "⌫" || value === "Backspace") {
    deleteLastCharacter();
    return;
  }
}

/* ---------- 16. Mouse Events ---------- */

buttons.forEach(function (button) {
  button.addEventListener("click", function () {
    const value = button.textContent.trim();

    handleInput(value);
  });
});

/* ---------- 17. Keyboard Events ---------- */

document.addEventListener("keydown", function (event) {
  const key = event.key;

  // Numbers
  if (/^\d$/.test(key)) {
    handleInput(key);
    return;
  }

  // Operators
  if (["+", "-", "*", "/"].includes(key)) {
    handleInput(key);
    return;
  }

  // Decimal
  if (key === ".") {
    handleInput(".");
    return;
  }

  // Percentage
  if (key === "%") {
    handleInput("%");
    return;
  }

  // Equals
  if (key === "Enter" || key === "=") {
    event.preventDefault();

    handleInput("=");
    return;
  }

  // Clear
  if (key === "Escape") {
    handleInput("C");
    return;
  }

  // Backspace
  if (key === "Backspace") {
    event.preventDefault();

    deleteLastCharacter();
    return;
  }

  // Toggle sign
  if (key === "F9") {
    event.preventDefault();

    toggleSign();
  }
});

/* ---------- 18. Initial Display ---------- */

updateDisplay();
