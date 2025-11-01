// Calculator UI controller
// Implements the full calculator logic and binds to the DOM.

/**
 * Calculator class encapsulates all state and behavior for a simple
 * arithmetic calculator. It directly manipulates the DOM elements defined
 * in index.html (display element with id "display" and a container with the
 * class "buttons" containing <button> elements with a data-value attribute).
 */
class Calculator {
    constructor() {
        // Reference to the display element where numbers / errors are shown
        this.displayElement = document.getElementById('display');
        // String that accumulates the current number being entered
        this.currentInput = '';
        // Numeric value stored after an operator is pressed
        this.previousValue = null;
        // Operator awaiting execution: '+', '-', '*', '/'
        this.operator = null;
        // Flag indicating that the next digit entry should clear the current input
        this.shouldResetDisplay = false;
    }

    /**
     * Attach click and keyboard listeners.
     */
    bindEvents() {
        const buttonContainer = document.querySelector('.buttons');
        if (buttonContainer) {
            buttonContainer.addEventListener('click', this.handleButtonClick.bind(this));
        }
        document.addEventListener('keydown', this.handleKeyPress.bind(this));
    }

    /**
     * Click handler for calculator buttons.
     * @param {MouseEvent} event
     */
    handleButtonClick(event) {
        const target = event.target;
        if (!target || target.tagName !== 'BUTTON') return;
        const value = target.dataset.value;
        if (!value) return;
        this.processInput(value);
    }

    /**
     * Keyboard handler – maps keys to calculator actions.
     * @param {KeyboardEvent} event
     */
    handleKeyPress(event) {
        const key = event.key;
        let value = null;
        if (/[0-9]/.test(key)) {
            value = key;
        } else if (key === '.') {
            value = '.';
        } else if (key === 'Enter' || key === '=') {
            value = '=';
        } else if (key === 'Escape' || key.toLowerCase() === 'c') {
            value = 'C';
        } else if (['+', '-', '*', '/'].includes(key)) {
            value = key;
        }
        if (value) {
            event.preventDefault(); // Prevent scrolling etc.
            this.processInput(value);
        }
    }

    /**
     * Central dispatcher for all calculator inputs.
     * @param {string} value
     */
    processInput(value) {
        if (/^[0-9.]$/.test(value)) {
            this.appendNumber(value);
        } else if (['+', '-', '*', '/'].includes(value)) {
            this.chooseOperator(value);
        } else if (value === '=') {
            this.computeResult();
        } else if (value === 'C') {
            this.clearAll();
        }
        this.updateDisplay();
    }

    /**
     * Append a digit or decimal point to the current input.
     * @param {string} num
     */
    appendNumber(num) {
        // If a previous calculation set the flag, start fresh
        if (this.shouldResetDisplay) {
            this.currentInput = '';
            this.shouldResetDisplay = false;
        }
        // Prevent multiple decimal points
        if (num === '.' && this.currentInput.includes('.')) return;
        // Prevent leading multiple zeros (e.g., "00")
        if (this.currentInput === '0' && num === '0') return;
        // If current input is just "0" and a non‑decimal digit is entered, replace it
        if (this.currentInput === '0' && num !== '.') {
            this.currentInput = num;
            return;
        }
        this.currentInput += num;
    }

    /**
     * Store the selected operator and prepare for the next number.
     * @param {string} op
     */
    chooseOperator(op) {
        // If there is a pending number, move it to previousValue (or compute intermediate)
        if (this.currentInput !== '') {
            const inputNumber = parseFloat(this.currentInput);
            if (this.previousValue === null) {
                this.previousValue = inputNumber;
            } else if (this.operator) {
                // Compute intermediate result before storing new operator
                const intermediate = this.performOperation(this.previousValue, inputNumber, this.operator);
                this.previousValue = intermediate;
                this.currentInput = String(intermediate);
            }
        }
        this.operator = op;
        this.shouldResetDisplay = true;
    }

    /**
     * Compute the final result based on stored values and operator.
     */
    computeResult() {
        if (this.operator === null || this.currentInput === '') return;
        const current = parseFloat(this.currentInput);
        // Division by zero handling
        if (this.operator === '/' && current === 0) {
            this.currentInput = 'Error';
            this.previousValue = null;
            this.operator = null;
            this.shouldResetDisplay = true;
            return;
        }
        const result = this.performOperation(this.previousValue, current, this.operator);
        this.currentInput = String(result);
        this.previousValue = null;
        this.operator = null;
        this.shouldResetDisplay = true;
    }

    /**
     * Perform a basic arithmetic operation.
     * @param {number} a
     * @param {number} b
     * @param {string} op
     * @returns {number}
     */
    performOperation(a, b, op) {
        switch (op) {
            case '+':
                return a + b;
            case '-':
                return a - b;
            case '*':
                return a * b;
            case '/':
                return a / b;
            default:
                return b;
        }
    }

    /**
     * Reset the calculator to its initial state.
     */
    clearAll() {
        this.currentInput = '';
        this.previousValue = null;
        this.operator = null;
        this.shouldResetDisplay = false;
    }

    /**
     * Refresh the calculator display.
     */
    updateDisplay() {
        this.displayElement.textContent = this.currentInput || '0';
    }

    /**
     * Initialise the calculator – bind events and set initial display.
     */
    init() {
        this.bindEvents();
        this.updateDisplay();
    }
}

// Bootstrap the calculator once the DOM is ready.
document.addEventListener('DOMContentLoaded', () => {
    const calc = new Calculator();
    calc.init();
});
