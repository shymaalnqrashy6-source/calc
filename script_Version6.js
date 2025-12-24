const expEl = document.getElementById('expression');
const resEl = document.getElementById('result');
const angleModeBtn = document.getElementById('angle-mode');
const buttons = document.querySelectorAll('.btn');
let expression = "";
let lastAns = 0;
let angleMode = "DEG";

function updateDisplay() {
  expEl.textContent = expression || "";
  resEl.textContent = "0";
  expEl.style.color = "#212915";
  resEl.style.color = "#21a867";
}

function setResult(val, error = false) {
  resEl.textContent = error ? val : (val !== undefined ? val : "0");
  resEl.style.color = error ? "#d22d43" : "#21a867";
  expEl.style.color = error ? "#ac4412" : "#212915";
}

function toRad(x) { return angleMode === "DEG" ? x * Math.PI / 180 : x; }

function calcExpr(exprRaw) {
  let expr = exprRaw.replace(/÷/g, '/').replace(/×/g, '*').replace(/−/g, '-');
  expr = expr.replace(/π/g, Math.PI).replace(/e/g, Math.E);
  expr = expr.replace(/Ans/g, lastAns);
  expr = expr.replace(/%/g, "/100");
  expr = expr.replace(/(\d+(\.\d+)?)\s*\^(\d+(\.\d+)?)/g, 'Math.pow($1,$3)');
  expr = expr.replace(/(\d+(\.\d+)?)²/g, 'Math.pow($1,2)');
  expr = expr.replace(/√\s*\(?([0-9.eE+\-]+)?/g, (m, n) =>
      n ? `Math.sqrt(${n})` : "Math.sqrt(");
  expr = expr.replace(/sin\(/g, "Math.sin(__ang(");
  expr = expr.replace(/cos\(/g, "Math.cos(__ang(");
  expr = expr.replace(/tan\(/g, "Math.tan(__ang(");
  expr = expr.replace(/log\(/g, "Math.log10(");
  expr = expr.replace(/ln\(/g, "Math.log(");
  expr = expr.replace(/(\d|\))\s*\(/g, '$1*(');

  const __ang = (x) => angleMode==='DEG' ? x*Math.PI/180 : x;

  try {
    const result = Function("__ang", "Math", `return (${expr});`)(__ang, Math);
    if (result === Infinity || result === -Infinity)
      throw new Error("قسمة على صفر!");
    if (isNaN(result))
      throw new Error("خطأ في الصياغة!");
    return +parseFloat(result.toPrecision(12)).toString();
  } catch (e) {
    throw new Error(
      /(zero|infinity|divide)/i.test(e.message)
        ? "قسمة على صفر!"
        : "صيغة غير صحيحة!"
    );
  }
}

function handleButton(val, classList) {
  if (classList.contains('on')) {
    expression = "";
    resEl.textContent = "0";
    expEl.textContent = "";
    expEl.style.color = "#212915";
    return;
  }
  if (classList.contains('clear')) {
    expression = "";
    updateDisplay();
    return;
  }
  if (classList.contains('del')) {
    expression = expression.trim().slice(0, -1);
    updateDisplay();
    return;
  }
  if (classList.contains('mode')) {
    // تغيير الوضع (مثلاً من COMP إلى SD)
    const now = document.querySelector('.disp-mode').textContent;
    document.querySelector('.disp-mode').textContent = now === "COMP" ? "SD" : "COMP";
    return;
  }
  if (classList.contains('shift')) {
    angleMode = angleMode === "DEG" ? "RAD" : "DEG";
    angleModeBtn.textContent = angleMode;
    return;
  }
  if (classList.contains('equal')) {
    if (!expression.trim()) return;
    try {
      const ans = calcExpr(expression);
      setResult(ans);
      lastAns = ans;
      expEl.textContent = expression;
      expression = "";
    } catch (e) {
      setResult(e.message, true);
    }
    return;
  }
  if (val === "x²") expression += "²";
  else if (val === "√") expression += "√(";
  else if (val === "^") expression += "^";
  else if (val === "log") expression += "log(";
  else if (val === "ln") expression += "ln(";
  else if (["sin", "cos", "tan"].includes(val)) expression += val + "(";
  else expression += val;

  updateDisplay();
}

buttons.forEach(btn => {
  btn.addEventListener('click', () => handleButton(btn.textContent.trim(), btn.classList));
});

document.addEventListener('keydown', e => {
  if (e.key === "Enter") document.querySelector('.btn.equal').click();
  if (e.key === "Backspace") document.querySelector('.btn.del').click();
  if (e.key === "Escape") document.querySelector('.btn.clear').click();
  const keyMap = {
    '/': '÷', '*': '×', '-': '−', '+': '+', '.': '.',
    '(': '(', ')': ')',
    '^': '^'
  };
  if ((e.key >= '0' && e.key <= '9') || keyMap[e.key]) {
    const text = keyMap[e.key] || e.key;
    const btn = Array.from(buttons).find(b => b.textContent.trim() === text);
    if (btn) btn.click();
  }
});

updateDisplay();