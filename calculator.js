// ============================================
// TODO 1: الحصول على عناصر DOM
// ============================================
const currentDisplay = document.getElementById("currentDisplay");
const previousDisplay = document.getElementById("previousDisplay");
const numberButtons = document.querySelectorAll("[data-number]");
const operatorButtons = document.querySelectorAll("[data-operator]");
const parenButtons = document.querySelectorAll("[data-paren]");
const clearBtn = document.getElementById("clearBtn");
const backspaceBtn = document.getElementById("backspaceBtn");
const equalsBtn = document.getElementById("equalsBtn");


// ============================================
// TODO 2: إنشاء متغيرات حالة الآلة الحاسبة
// ============================================
let currentValue = "0";
let previousValue = "";
let operator = null;
let shouldResetDisplay = false;
let expression = "";
let justCalculated = false;



function clearActiveOperators() {
    operatorButtons.forEach(btn => btn.classList.remove("active"));
}

function isOperatorChar(ch) {
    return ["+", "-", "*", "/", "%"].includes(ch);
}

function getLastNumberToken(expr) {
    const parts = expr.split(/[+\-*/()%]/);
    return parts[parts.length - 1] || "";
}


// ============================================
// TODO 3: معالج النقر على أزرار الأرقام
// ============================================
function appendNumber(number) {
    if (!number) return;

    if (expression === "خطأ" || justCalculated) {
        expression = "";
        justCalculated = false;
    }

    if (number === ".") {
        const currentToken = getLastNumberToken(expression);
        if (currentToken.includes(".")) return;

        if (expression === "" || isOperatorChar(expression.slice(-1)) || expression.slice(-1) === "(") {
            expression += "0.";
            updateDisplay();
            return;
        }
    }

    const lastChar = expression.slice(-1);
    if (lastChar === ")" && number !== ".") {
        expression += `*${number}`;
        updateDisplay();
        return;
    }

    const currentToken = getLastNumberToken(expression);
    if (currentToken === "0" && number !== ".") {
        expression = expression.slice(0, -1) + number;
        updateDisplay();
        return;
    }

    expression += number;
    updateDisplay();
}

numberButtons.forEach(button => {
    button.addEventListener("click", () => {
        appendNumber(button.dataset.number);
    });
});


function appendParenthesis(paren) {
    if (paren !== "(" && paren !== ")") return;

    if (expression === "خطأ" || justCalculated) {
        expression = "";
        justCalculated = false;
    }

    const openCount = (expression.match(/\(/g) || []).length;
    const closeCount = (expression.match(/\)/g) || []).length;
    const lastChar = expression.slice(-1);

    if (paren === "(") {
        if (expression === "" || isOperatorChar(lastChar) || lastChar === "(") {
            expression += "(";
        } else if (/[0-9).]/.test(lastChar)) {
            expression += `*(`;
        }
    } else if (paren === ")") {

        if (openCount > closeCount && /[0-9)]/.test(lastChar)) {
            expression += ")";
        } else {
            return;
        }
    }

    updateDisplay();
}

parenButtons.forEach(button => {
    button.addEventListener("click", () => {
        appendParenthesis(button.dataset.paren);
    });
});


// ============================================
// TODO 4: معالج النقر على أزرار العمليات
// ============================================
function chooseOperator(op) {
    if (!op) return;
    if (expression === "خطأ") return;

    if (justCalculated) {
        justCalculated = false;
    }

    if (expression === "") {
        if (op === "-") {
            expression = "-";
            updateDisplay();
        }
        return;
    }

    const lastChar = expression.slice(-1);
    if (isOperatorChar(lastChar)) {
        expression = expression.slice(0, -1) + op;
    } else if (lastChar !== "(") {
        expression += op;
    }

    clearActiveOperators();
    operatorButtons.forEach(btn => {
        if (btn.dataset.operator === op) {
            btn.classList.add("active");
        }
    });

    updateDisplay();
}

operatorButtons.forEach(button => {
    button.addEventListener("click", () => {
        chooseOperator(button.dataset.operator);
    });
});


// ============================================
// TODO 5: دالة الحساب
// ============================================
function calculate() {
    if (expression === "" || expression === "خطأ") return;

    let expr = expression.replace(/[+\-*/%]+$/, "");
    if (!expr) return;

    const openCount = (expr.match(/\(/g) || []).length;
    const closeCount = (expr.match(/\)/g) || []).length;
    if (closeCount > openCount) {
        expression = "خطأ";
        justCalculated = true;
        clearActiveOperators();
        updateDisplay();
        return;
    }

    for (let i = 0; i < openCount - closeCount; i++) {
        expr += ")";
    }

    expr = expr
        .replace(/\)\s*\(/g, ")*(")
        .replace(/(\d|\.)\s*\(/g, "$1*(")
        .replace(/\)\s*(\d|\.)/g, ")*$1");

    if (/\/\s*0(?![0-9.])/.test(expr) || !/^[0-9+\-*/().%\s]+$/.test(expr)) {
        expression = "خطأ";
        justCalculated = true;
        clearActiveOperators();
        updateDisplay();
        return;
    }

    try {
        const result = new Function(`"use strict"; return (${expr});`)();
        if (typeof result !== "number" || Number.isNaN(result) || !Number.isFinite(result)) {
            expression = "خطأ";
        } else {
            expression = Number(result.toFixed(8)).toString();
        }
    } catch {
        expression = "خطأ";
    }

    previousValue = "";
    operator = null;
    shouldResetDisplay = false;
    justCalculated = true;
    clearActiveOperators();
    updateDisplay();
}

equalsBtn.addEventListener("click", calculate);


// ============================================
// TODO 6: التعامل مع الحالات الخاصة
// ============================================

function clearCalculator() {
    currentValue = "0";
    previousValue = "";
    operator = null;
    shouldResetDisplay = false;
    expression = "";
    justCalculated = false;
    clearActiveOperators();
    updateDisplay();
}

function backspace() {
    if (expression === "خطأ" || justCalculated) {
        clearCalculator();
        return;
    }

    if (expression.length <= 1) {
        clearCalculator();
        return;
    }

    expression = expression.slice(0, -1);
    updateDisplay();
}

clearBtn.addEventListener("click", clearCalculator);
backspaceBtn.addEventListener("click", backspace);


// ============================================
// TODO 7: دعم لوحة المفاتيح
// ============================================
document.addEventListener("keydown", function (event) {
    const key = event.key;

    if ((key >= "0" && key <= "9") || key === ".") {
        event.preventDefault();
        appendNumber(key);
        return;
    }

    if (key === "(" || key === ")") {
        event.preventDefault();
        appendParenthesis(key);
        return;
    }

    if (key === "+" || key === "-" || key === "*" || key === "/" || key === "%") {
        event.preventDefault();
        chooseOperator(key);
        return;
    }

    if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
        return;
    }

    if (key === "Escape") {
        event.preventDefault();
        clearCalculator();
        return;
    }

    if (key === "Backspace") {
        event.preventDefault();
        backspace();
    }
});


// ============================================
// دالة مساعدة: تحديث الشاشة
// ============================================
function updateDisplay() {
    currentValue = expression === "" ? "0" : expression;
    let displayValue = currentValue;

    if (displayValue !== "خطأ" && displayValue.length > 12) {
        const numeric = Number(displayValue);
        if (!Number.isNaN(numeric) && Number.isFinite(numeric)) {
            displayValue = numeric.toExponential(6);
        }
    }

    currentDisplay.textContent = displayValue;

    if (previousDisplay) {
        previousDisplay.textContent = "";
    }
}

updateDisplay();