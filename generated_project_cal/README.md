# SimpleCalculator

## Overview
SimpleCalculator is a lightweight, browser‑based calculator that provides a clean user interface for basic arithmetic operations. It is built with plain HTML, CSS, and JavaScript, making it easy to run without any build tools or server setup.

---

## Tech Stack
- **HTML** – Structure of the calculator UI.
- **CSS** – Styling and responsive layout.
- **JavaScript** – Core calculation logic, event handling, and keyboard support.

---

## Features
- **Intuitive UI** – Buttons for digits, operations, and a clear function.
- **Responsive Design** – Works on desktop and mobile browsers.
- **Keyboard Support** – Use the keyboard for numbers, operators, `Enter` (equals) and `Esc` (clear).
- **Clear Button** – Resets the current expression.
- **Display Area** – Shows the current input and results.
- **Error Handling** – Gracefully handles invalid input and division‑by‑zero, displaying an error message.

---

## Setup Instructions
1. Clone the repository:
   ```bash
   git clone <repository‑url>
   cd <repo‑folder>
   ```
2. Open the application in any modern browser (no build step required):
   ```bash
   open index.html   # macOS
   # or simply double‑click `index.html` in the file explorer
   ```

---

## Usage Guide
### Button Layout
| Button | Function |
|--------|----------|
| `0‑9`  | Input digits |
| `+`, `-`, `*`, `/` | Arithmetic operations |
| `=`    | Evaluate the expression |
| `C`    | Clear the display |

### Keyboard Shortcuts
| Key | Action |
|-----|--------|
| `0‑9` | Input digit |
| `+`, `-`, `*`, `/` | Select operation |
| `Enter` or `=` | Evaluate |
| `Esc` or `c` | Clear |

### Division by Zero
If a division by zero is attempted, the calculator displays **`Error`** in the display area and resets the current expression, preventing the app from crashing.

---

## File Structure
```
├── index.html      # Markup – defines the calculator layout and includes CSS/JS files
├── styles.css      # Styling – responsive grid, button styles, and display formatting
├── script.js       # Logic – `Calculator` class with all operation handling
└── README.md       # Documentation (this file)
```

- **index.html** – Contains the HTML skeleton, button elements, and links to `styles.css` and `script.js`.
- **styles.css** – Provides visual styling, a responsive grid layout, and hover/focus states for buttons.
- **script.js** – Implements the `Calculator` class that manages state, processes button clicks, handles keyboard input, and performs calculations via the `performOperation` method.
- **README.md** – Project documentation (the file you are reading).

---

## Development Notes
- The core calculation logic lives inside `script.js` within the `Calculator` class. The most important method is `performOperation(operator, a, b)`, which executes the actual arithmetic.
- **Extending the Calculator**: To add more operations (e.g., exponentiation, modulus), update the `performOperation` method in `script.js`:
  ```javascript
  performOperation(operator, a, b) {
    switch (operator) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return b !== 0 ? a / b : NaN; // existing behavior
      // New operation example:
      case '^': return Math.pow(a, b);
      // Add more cases as needed
      default: return NaN;
    }
  }
  ```
- After modifying the logic, simply reload `index.html` in the browser to see the changes—no recompilation required.

---

## License
MIT License (placeholder). See the `LICENSE` file for the full text.

---

*This README was generated to provide clear guidance for developers and users of the SimpleCalculator project.*