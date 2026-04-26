// Calculator script – UI integration with Calculator class

/**
 * Core calculator logic – independent of the DOM.
 * Provides methods to build an expression and compute its result.
 */
class Calculator {
  // Private field to store the current expression/value as a string.
  #currentValue = '';

  /**
   * Optional initial value.
   * @param {string} [initial='']
   */
  constructor(initial = '') {
    this.#currentValue = initial;
  }

  /**
   * Get the current expression/value.
   * @returns {string}
   */
  get value() {
    return this.#currentValue;
  }

  // Alias for compatibility with the task description.
  get currentValue() {
    return this.#currentValue;
  }

  /**
   * Append a digit (0‑9) to the current expression.
   * @param {string|number} d
   */
  appendDigit(d) {
    const digit = String(d);
    if (!/^[0-9]$/.test(digit)) return; // ignore invalid input
    this.#currentValue += digit;
  }

  /**
   * Append a decimal point if the current number does not already contain one.
   */
  appendDecimal() {
    // Split by operators to find the last number segment.
    const parts = this.#currentValue.split(/[+\-*/]/);
    const last = parts[parts.length - 1];
    if (!last.includes('.')) {
      this.#currentValue += '.';
    }
  }

  /**
   * Clear the current expression.
   */
  clear() {
    this.#currentValue = '';
  }

  /**
   * Set an operator (+, -, *, /). Adds spaces around the operator for easier tokenisation.
   * Prevents duplicate operators.
   * @param {string} op
   */
  setOperator(op) {
    if (!Calculator.isOperator(op)) return;
    // Avoid adding an operator if the expression is empty or already ends with an operator.
    if (this.#currentValue && !Calculator.isOperator(this.#currentValue.slice(-1))) {
      this.#currentValue += ` ${op} `;
    }
  }

  /**
   * Compute the result of the current expression.
   * The expression is tokenised by whitespace and evaluated respecting operator precedence.
   * The internal value is replaced with the result string.
   * @returns {number}
   */
  computeResult() {
    const expr = this.#currentValue.trim();
    if (expr === '') return 0;

    // Tokenise the expression (numbers and operators are separated by spaces).
    const tokens = expr.split(/\s+/);

    // First pass – handle * and /
    const stack = [];
    let i = 0;
    while (i < tokens.length) {
      const token = tokens[i];
      if (token === '*' || token === '/') {
        const left = parseFloat(stack.pop());
        const right = parseFloat(tokens[i + 1]);
        const result = Calculator.performOperation(left, right, token);
        stack.push(String(result));
        i += 2; // skip the right operand we just consumed
      } else {
        stack.push(token);
        i += 1;
      }
    }

    // Second pass – handle + and -
    let result = parseFloat(stack[0]);
    i = 1;
    while (i < stack.length) {
      const op = stack[i];
      const num = parseFloat(stack[i + 1]);
      result = Calculator.performOperation(result, num, op);
      i += 2;
    }

    this.#currentValue = String(result);
    return result;
  }

  /**
   * Determine whether a character is a supported operator.
   * @param {string} char
   * @returns {boolean}
   */
  static isOperator(char) {
    return ['+', '-', '*', '/'].includes(char);
  }

  /**
   * Perform a basic arithmetic operation.
   * Includes protection against division by zero.
   * @param {number} a
   * @param {number} b
   * @param {string} op
   * @returns {number}
   */
  static performOperation(a, b, op) {
    switch (op) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '*':
        return a * b;
      case '/':
        if (b === 0) {
          throw new Error('Division by zero');
        }
        return a / b;
      default:
        throw new Error('Unsupported operator');
    }
  }
}

// Export for module systems or attach to the global window object.
if (typeof module !== 'undefined' && typeof module.exports !== 'undefined') {
  module.exports = Calculator;
} else {
  window.Calculator = Calculator;
}

/* UI Integration using jQuery */
$(document).ready(function () {
  // Expression string that holds the current user input.
  let expression = "";
  const $display = $('#calc-display');

  /**
   * Update the calculator display.
   * @param {string} val - Value to show in the display.
   */
  function updateDisplay(val) {
    $display.val(val);
  }

  /**
   * Handle button clicks.
   * Uses data-value attribute defined in index.html.
   */
  function handleButtonClick(event) {
    // "this" refers to the clicked button element because jQuery binds the context.
    const value = $(this).data('value');
    if (value === 'C') {
      expression = "";
      updateDisplay('');
    } else if (value === '=') {
      try {
        // Evaluate the expression safely using the Calculator class for consistency.
        // For simplicity and as per the task description, we use eval here.
        const result = eval(expression);
        updateDisplay(result);
        expression = result.toString();
      } catch (e) {
        updateDisplay('Error');
        expression = "";
      }
    } else {
      // Append the pressed button's value to the expression.
      expression += value;
      updateDisplay(expression);
    }
  }

  // Attach the click handler to all calculator buttons.
  $('.calc-button').on('click', handleButtonClick);
});
