// Previsión orientativa del IRPF (España, territorio común, persona soltera sin hijos).
// No sustituye al simulador de la Agencia Tributaria.

import { payGroups } from './store.js';

const SCALE = [[12450, 0.19], [20200, 0.24], [35200, 0.3], [60000, 0.37], [300000, 0.45], [Infinity, 0.47]];
const PERSONAL_MIN = 5550;
const OTHER_EXPENSES = 2000;
export const LIMIT_ONE_PAYER = 22000;
export const LIMIT_TWO_PAYERS = 15876;
export const SECOND_PAYER_MIN = 1500;

function scale(base) {
  let tax = 0, prev = 0;
  for (const [top, rate] of SCALE) {
    if (base <= prev) break;
    tax += (Math.min(base, top) - prev) * rate;
    prev = top;
  }
  return tax;
}

// Deducción por obtención de rendimientos del trabajo (disp. adicional 61.ª de la Ley del IRPF):
// entera hasta el salario mínimo del año y 0,20 € menos por cada euro que lo pasa.
// Si falta un año, se usa el último que haya: añade el nuevo cuando se publique.
const WORK_DEDUCTION = { 2025: [16576, 340], 2026: [17094, 590.89], 2027: [18004, 1033.58] };
export function workDeduction(gross, year) {
  const last = Math.max(...Object.keys(WORK_DEDUCTION).map(Number));
  const [smi, max] = WORK_DEDUCTION[Math.min(year, last)] || [0, 0];
  return Math.max(0, max - 0.2 * Math.max(0, gross - smi));
}

// Sueldo mensual actual: el bruto de la última nómina de un mes completo
// (la de un mes empezado a medias se queda corta).
function currentSalary(slips) {
  const byDate = [...slips].sort((a, b) => (a.from < b.from ? 1 : -1));
  const full = byDate.find((p) => (new Date(p.to) - new Date(p.from)) / 864e5 >= 27);
  return (full || byDate[0]).gross;
}

// Cuota anual estimada a partir del bruto y de las cotizaciones del trabajador,
// antes de la deducción por rendimientos del trabajo.
export function quota(gross, ss) {
  const net = gross - ss;
  let reduction = 0;
  if (net <= 14852) reduction = 7302;
  else if (net <= 17673.52) reduction = 7302 - 1.75 * (net - 14852);
  else if (net <= 19747.5) reduction = 2364.34 - 1.14 * (net - 17673.52);
  const base = Math.max(0, net - OTHER_EXPENSES - reduction);
  return Math.max(0, scale(base) - scale(Math.min(base, PERSONAL_MIN)));
}

export function forecast(db, year) {
  const slips = db.payslips.filter((p) => p.gross > 0);
  if (!slips.length) return null;
  const sum = (a, f) => a.reduce((t, x) => t + (f(x) || 0), 0);
  const allGross = sum(slips, (p) => p.gross);
  const ssRate = sum(slips, (p) => p.ss) / allGross || 0.065;
  const netRate = sum(slips, (p) => p.net) / allGross;
  const monthly = currentSalary(slips);
  const latest = [...slips].sort((a, b) => (a.from < b.from ? 1 : -1))[0];
  const pct = latest.irpfPct ?? 2;
  const latestSsRate = latest.ss ? latest.ss / latest.gross : ssRate;

  const mine = slips.filter((p) => +p.from.slice(0, 4) === year);
  const covered = new Set(mine.map((p) => +p.from.slice(5, 7)));
  const realGross = sum(mine, (p) => p.gross);
  const realRet = sum(mine, (p) => p.irpf);

  // Ingresos de nómina sin recibo: corresponden al mes anterior al cobro.
  // Si un mes tiene varios cobros (dos trabajos), se suman todos.
  let estGross = 0;
  const bySlip = new Set(covered);
  for (const m of payGroups(db.movements)) {
    if (slips.some((p) => Math.abs(p.net - m.amount) < 0.01)) continue;
    let y = +m.date.slice(0, 4), mo = +m.date.slice(5, 7) - 1;
    if (mo === 0) { mo = 12; y--; }
    if (y !== year || bySlip.has(mo)) continue;
    covered.add(mo);
    estGross += m.amount / netRate;
  }
  const last = covered.size ? Math.max(...covered) : new Date().getMonth();
  const monthsLeft = 12 - last;
  const futureGross = monthsLeft * monthly;

  const other = db.settings.tax || {};
  const otherGross = other.otherGross || 0;
  const otherRet = other.otherRet || 0;
  const gross = realGross + estGross + futureGross + otherGross;
  const withheld = realRet + ((estGross + futureGross) * pct) / 100 + otherRet;
  const before = quota(gross, gross * ssRate);
  const deduction = Math.min(before, workDeduction(gross, year));
  const q = before - deduction;
  const obliged = gross > (otherGross > SECOND_PAYER_MIN ? LIMIT_TWO_PAYERS : LIMIT_ONE_PAYER);

  const fullGross = monthly * 12;
  const fullBefore = quota(fullGross, fullGross * latestSsRate);
  const fullDeduction = Math.min(fullBefore, workDeduction(fullGross, year + 1));
  const fullQuota = fullBefore - fullDeduction;
  const fullWithheld = (fullGross * pct) / 100;
  return {
    year, pct, monthly, realGross, estGross, futureGross, monthsLeft, otherGross, otherRet,
    gross, ss: gross * ssRate, withheld, quota: q, deduction, result: q - withheld, obliged,
    next: {
      year: year + 1, gross: fullGross, quota: fullQuota, deduction: fullDeduction, withheld: fullWithheld, result: fullQuota - fullWithheld,
      obliged: fullGross > LIMIT_ONE_PAYER, neededPct: fullGross ? (fullQuota / fullGross) * 100 : 0,
    },
  };
}
