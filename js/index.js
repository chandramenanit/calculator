
function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  document.getElementById('clock').textContent = `${h}:${m}:${s}`;
}
setInterval(updateClock, 1000);
updateClock();

// ── Particles ──────────────────────────────
function spawnParticles() {
  const container = document.getElementById('particles');
  for (let i = 0; i < 35; i++) {
    const p = document.createElement('div');
    p.classList.add('particle');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.width = (Math.random() * 2 + 1) + 'px';
    p.style.height = p.style.width;
    p.style.animationDuration = (Math.random() * 12 + 6) + 's';
    p.style.animationDelay = (Math.random() * 10) + 's';
    p.style.opacity = Math.random() * 0.6;
    // alternate colors
    if (i % 5 === 0) p.style.background = '#00ff9d';
    if (i % 7 === 0) p.style.background = '#ff6b35';
    container.appendChild(p);
  }
}
spawnParticles();

// ── History Log ────────────────────────────
const historyLog = [];

function addHistory(op, equation, value, isAdvanced, isError) {
  historyLog.unshift({ op, equation, value, isAdvanced, isError });
  renderHistory();
}

function renderHistory() {
  const list = document.getElementById('historyList');
  if (historyLog.length === 0) {
    list.innerHTML = '<div class="history-empty">No operations logged yet.</div>';
    return;
  }
  list.innerHTML = historyLog.slice(0, 10).map(item => `
    <div class="history-item ${item.isAdvanced ? 'adv' : ''} ${item.isError ? 'err-hist' : ''}">
      <div class="hist-left">
        <span class="hist-op">${item.op}</span>
        <span class="hist-eq">${item.equation}</span>
      </div>
      <span class="hist-val">${item.value}</span>
    </div>
  `).join('');
}

// ── Display Result ─────────────────────────
function showResult(op, equation, value, note, isError, isAdvanced) {
  const panel       = document.getElementById('resultPanel');
  const resOp       = document.getElementById('resOp');
  const resEquation = document.getElementById('resEquation');
  const resValue    = document.getElementById('result');
  const resStatus   = document.getElementById('resStatus');
  const resNote     = document.getElementById('resNote');

  resOp.textContent       = op;
  resEquation.textContent = equation;
  resValue.textContent    = value;
  resNote.textContent     = note || '';

  panel.classList.remove('active', 'error-state');

  if (isError) {
    panel.classList.add('error-state');
    resStatus.textContent = 'ERROR';
    resStatus.className = 'res-status err';
  } else {
    panel.classList.add('active');
    resStatus.textContent = 'SOLVED';
    resStatus.className = 'res-status ok';

    // Flash animation on result
    resValue.classList.remove('flash');
    void resValue.offsetWidth; // force reflow
    resValue.classList.add('flash');
  }

  addHistory(op, equation, value, isAdvanced || false, isError || false);
}

// ── Get Inputs ─────────────────────────────
function getInputs() {
  const a = parseFloat(document.getElementById('numA').value);
  const b = parseFloat(document.getElementById('numB').value);
  return { a, b };
}

function validateInputs(needBoth = true) {
  const { a, b } = getInputs();
  if (isNaN(a)) {
    showResult('VALIDATION', '—', 'INVALID INPUT', 'Input A is required.', true);
    return null;
  }
  if (needBoth && isNaN(b)) {
    showResult('VALIDATION', '—', 'INVALID INPUT', 'Input B is required.', true);
    return null;
  }
  return { a, b };
}

// ── Format Result ──────────────────────────
function fmt(n) {
  if (!isFinite(n)) return 'OVERFLOW';
  // up to 8 decimal places, trimmed
  return parseFloat(n.toFixed(8)).toString();
}

// ── Basic Operations ───────────────────────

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
  if (b === 0) return null; // signals division by zero
  return a / b;
}

// ── Advanced Operations ────────────────────

function squareRoot(a) {
  if (a < 0) return null;
  return Math.sqrt(a);
}

function cubeRoot(a) {
  return Math.cbrt(a);
}

function power(a, b) {
  return Math.pow(a, b);
}

// ── Main Calculate Dispatcher ──────────────
function calculate(op) {
  let inputs, result, equation, opLabel;

  switch (op) {

    case 'add': {
      inputs = validateInputs(true);
      if (!inputs) return;
      result = add(inputs.a, inputs.b);
      opLabel  = 'ADDITION';
      equation = `${inputs.a} + ${inputs.b}`;
      showResult(opLabel, equation, fmt(result), null, false, false);
      break;
    }

    case 'sub': {
      inputs = validateInputs(true);
      if (!inputs) return;
      result = subtract(inputs.a, inputs.b);
      opLabel  = 'SUBTRACTION';
      equation = `${inputs.a} − ${inputs.b}`;
      showResult(opLabel, equation, fmt(result), null, false, false);
      break;
    }

    case 'mul': {
      inputs = validateInputs(true);
      if (!inputs) return;
      result = multiply(inputs.a, inputs.b);
      opLabel  = 'MULTIPLICATION';
      equation = `${inputs.a} × ${inputs.b}`;
      showResult(opLabel, equation, fmt(result), null, false, false);
      break;
    }

    case 'div': {
      inputs = validateInputs(true);
      if (!inputs) return;
      result = divide(inputs.a, inputs.b);
      opLabel  = 'DIVISION';
      equation = `${inputs.a} ÷ ${inputs.b}`;
      if (result === null) {
        showResult(opLabel, equation, 'DIV/ZERO', 'Cannot divide by zero.', true, false);
      } else {
        showResult(opLabel, equation, fmt(result), null, false, false);
      }
      break;
    }

    case 'sqrt': {
      inputs = validateInputs(false);
      if (!inputs) return;
      result = squareRoot(inputs.a);
      opLabel  = 'SQUARE ROOT';
      equation = `√(${inputs.a})`;
      if (result === null) {
        showResult(opLabel, equation, 'UNDEFINED', 'Cannot take √ of a negative number.', true, true);
      } else {
        showResult(opLabel, equation, fmt(result), 'Operates on Input A only.', false, true);
      }
      break;
    }

    case 'cbrt': {
      inputs = validateInputs(false);
      if (!inputs) return;
      result = cubeRoot(inputs.a);
      opLabel  = 'CUBE ROOT';
      equation = `∛(${inputs.a})`;
      showResult(opLabel, equation, fmt(result), 'Operates on Input A only.', false, true);
      break;
    }

    case 'pow': {
      inputs = validateInputs(true);
      if (!inputs) return;
      result = power(inputs.a, inputs.b);
      opLabel  = 'POWER';
      equation = `${inputs.a} ^ ${inputs.b}`;
      showResult(opLabel, equation, fmt(result), null, false, true);
      break;
    }

    default:
      break;
  }
}

// ── Clear All ──────────────────────────────
function clearAll() {
  document.getElementById('numA').value = '';
  document.getElementById('numB').value = '';

  const panel       = document.getElementById('resultPanel');
  const resOp       = document.getElementById('resOp');
  const resEquation = document.getElementById('resEquation');
  const resValue    = document.getElementById('result');
  const resStatus   = document.getElementById('resStatus');
  const resNote     = document.getElementById('resNote');

  panel.classList.remove('active', 'error-state');
  resOp.textContent       = '—';
  resEquation.textContent = 'awaiting input...';
  resValue.textContent    = '_';
  resStatus.textContent   = 'STANDBY';
  resStatus.className     = 'res-status';
  resNote.textContent     = '';
}

// ── Keyboard Shortcut (Enter) ──────────────
document.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') {
    calculate('add');
  }
});