// Simple Calculator Logic
// Implements a Calculator class that handles basic arithmetic operations
// and integrates with the HTML UI defined in index.html.

/**
 * Calculator class encapsulating the state and behavior of the calculator.
 */
class Calculator {
  /**
   * @param {HTMLElement} displayElement - The element where the current value is shown.
   */
  constructor(displayElement) {
    this.displayElement = displayElement;
    this.currentInput = "0"; // start with 0 displayed
    this.previousValue = null; // numeric value before an operator is chosen
    this.operator = null; // '+', '-', '*', '/' or null
    this.shouldResetDisplay = false; // flag to clear display on next number entry
    this.updateDisplay();
  }

  /** Append a digit or decimal point to the current input. */
  appendNumber(num) {
    // Reset display if we just performed an operation
    if (this.shouldResetDisplay) {
      this.currentInput = "";
      this.shouldResetDisplay = false;
    }

    // Prevent multiple leading zeros (except when a decimal follows)
    if (num === "0" && this.currentInput === "0") return;

    // Handle decimal point – allow only one per number
    if (num === ".") {
      if (this.currentInput.includes('.')) return;
      // If the current input is empty, start with "0."
      if (this.currentInput === "" || this.currentInput === null) {
        this.currentInput = "0";
      }
    }

    // Avoid leading zeros before other digits (e.g., "01" -> "1")
    if (this.currentInput === "0" && num !== ".") {
      this.currentInput = num;
    } else {
      this.currentInput += num;
    }
    this.updateDisplay();
  }

  /** Store the operator and prepare for the next number entry. */
  chooseOperator(op) {
    // If there is no current number yet, ignore operator selection
    if (this.currentInput === "" && this.previousValue === null) return;

    // If there is already a pending operation, compute it first
    if (this.operator && this.previousValue !== null && !this.shouldResetDisplay) {
      this.compute();
    }

    this.operator = op;
    this.previousValue = parseFloat(this.currentInput);
    this.shouldResetDisplay = true; // next number should start fresh
  }

  /** Perform the calculation based on the stored operator and values. */
  compute() {
    if (this.operator === null || this.previousValue === null) return;
    const current = parseFloat(this.currentInput);
    if (isNaN(current) || isNaN(this.previousValue)) return;

    let result;
    switch (this.operator) {
      case '+':
        result = this.previousValue + current;
        break;
      case '-':
        result = this.previousValue - current;
        break;
      case '*':
        result = this.previousValue * current;
        break;
      case '/':
        // Guard against division by zero
        result = current === 0 ? 'Error' : this.previousValue / current;
        break;
      default:
        return;
    }

    // If result is an error string, keep it; otherwise format number
    this.currentInput = typeof result === 'number' ? this._formatResult(result) : result;
    this.updateDisplay();

    // Reset state for next operation
    this.previousValue = null;
    this.operator = null;
    this.shouldResetDisplay = true;
  }

  /** Helper to trim unnecessary decimal zeros (e.g., 5.0 -> 5). */
  _formatResult(num) {
    // Use a precision that avoids floating‑point artifacts but keeps reasonable length
    const formatted = Number.isInteger(num) ? num.toString() : parseFloat(num.toFixed(10)).toString();
    return formatted;
  }

  /** Reset the calculator to its initial state. */
  clear() {
    this.currentInput = "0";
    this.previousValue = null;
    this.operator = null;
    this.shouldResetDisplay = false;
    this.updateDisplay();
  }

  /** Render the current input/value to the display element. */
  updateDisplay() {
    if (this.displayElement) {
      this.displayElement.textContent = this.currentInput;
    }
  }
}

// ---------------------------------------------------------------------------
// DOM integration – instantiate the calculator once the page is ready.
// ---------------------------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
  const displayEl = document.getElementById('display');
  const calculator = new Calculator(displayEl);

  // Click handling for all buttons with the .btn class.
  document.querySelectorAll('.btn').forEach(btn => {
    const value = btn.dataset.value;
    btn.addEventListener('click', () => {
      if (!value) return;
      if (value >= '0' && value <= '9' || value === '.') {
        calculator.appendNumber(value);
      } else if (['+', '-', '*', '/'].includes(value)) {
        calculator.chooseOperator(value);
      } else if (value === '=') {
        calculator.compute();
      } else if (value === 'C') {
        calculator.clear();
      }
    });
  });

  // Keyboard support – map keys to the same calculator methods.
  document.addEventListener('keydown', e => {
    const key = e.key;
    if (key >= '0' && key <= '9' || key === '.') {
      e.preventDefault();
      calculator.appendNumber(key);
    } else if (['+', '-', '*', '/'].includes(key)) {
      e.preventDefault();
      calculator.chooseOperator(key);
    } else if (key === 'Enter' || key === '=') {
      e.preventDefault();
      calculator.compute();
    } else if (key === 'Escape' || key === 'c' || key === 'C') {
      e.preventDefault();
      calculator.clear();
    }
  });
});

// Export the Calculator class for potential testing environments (e.g., Node.js).
if (typeof module !== 'undefined' && typeof module.exports !== 'undefined') {
  module.exports = Calculator;
}
