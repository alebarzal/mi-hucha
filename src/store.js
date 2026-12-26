// Datos de la app: se guardan solo en el dispositivo (localStorage).

const KEY = 'mihucha.v1';

// Identificador único aunque se creen varios en el mismo milisegundo (p. ej. al importar una captura).
let idSeq = 0;
export const newId = (p) => p + Date.now().toString(36) + (idSeq++ % 1296).toString(36).padStart(2, '0') + Math.random().toString(36).slice(2, 5);

export const CATS = {
  nomina: { name: 'Nómina', icon: 'briefcase', color: '#1f9d6b', income: true },
  ingreso: { name: 'Otros ingresos', icon: 'plus-circle', color: '#3aa6a0', income: true },
  bizum_in: { name: 'Bizum recibido', icon: 'arrow-in', color: '#4f8fd9', income: true },
  super: { name: 'Supermercado', icon: 'cart', color: '#e0863a' },
  resta: { name: 'Bares y restaurantes', icon: 'utensils', color: '#d9577a' },
  gasolina: { name: 'Gasolina', icon: 'fuel', color: '#8a6fd1' },
  compras: { name: 'Compras', icon: 'bag', color: '#d1a13a' },
  salud: { name: 'Salud', icon: 'pill', color: '#3fae8c' },
  mascota: { name: 'Mascota', icon: 'paw', color: '#b07a4a' },
  ocio: { name: 'Ocio', icon: 'gamepad', color: '#5b7fe0' },
  hogar: { name: 'Casa y facturas', icon: 'home', color: '#7c8a99' },
  pellets: { name: 'Pellets', icon: 'flame', color: '#e5603b' },
  transporte: { name: 'Transporte', icon: 'bus', color: '#4aa3c7' },
  bizum_out: { name: 'Bizum enviado', icon: 'send', color: '#c76f5a' },
  ahorro: { name: 'Ahorro', icon: 'piggy', color: '#1f9d6b' },
  otros: { name: 'Otros', icon: 'box', color: '#8d8f96' },
};

const BUILT_IN = new Set(Object.keys(CATS));

// Categorías de gasto creadas por el usuario: { c_xxx: { name, icon, color } }.
export const CUSTOM_ICONS = ['tag', 'gift', 'car', 'globe', 'laptop', 'grad', 'sun', 'diamond', 'cat', 'target', 'suitcase', 'card', 'receipt', 'bolt', 'calendar', 'home', 'bag', 'gamepad', 'utensils', 'pill'];
export const CUSTOM_COLORS = ['#e0863a', '#d9577a', '#8a6fd1', '#d1a13a', '#3fae8c', '#5b7fe0', '#4aa3c7', '#c76f5a', '#b07a4a', '#7c8a99'];
function applyCustomCats(d) {
  for (const k of Object.keys(CATS)) if (!BUILT_IN.has(k)) delete CATS[k];
  const extra = d.customCats || {};
  // «Otros» siempre al final.
  const otros = CATS.otros;
  delete CATS.otros;
  for (const [k, v] of Object.entries(extra)) CATS[k] = { ...v, custom: true };
  CATS.otros = otros;
}
export function addCustomCat({ name, icon, color }) {
  const key = 'c_' + Date.now().toString(36);
  db.customCats = { ...(db.customCats || {}), [key]: { name, icon, color } };
  applyCustomCats(db);
  return key;
}
export function editCustomCat(key, v) {
  db.customCats[key] = { ...db.customCats[key], ...v };
  applyCustomCats(db);
}
// Al borrar una categoría propia, sus gastos vuelven a «Otros».
export function deleteCustomCat(key) {
  for (const m of db.movements) {
    if (m.cat === key) m.cat = 'otros';
    if (m.split) for (const p of m.split) if (p.cat === key) p.cat = 'otros';
  }
  for (const [t, c] of Object.entries(db.rules || {})) if (c === key) delete db.rules[t];
  delete db.budgets[key];
  if (db.settings.budgetMonthly) delete db.settings.budgetMonthly[key];
  if (db.catKeywords) { delete db.catKeywords[key]; setKeywords(db.catKeywords); }
  delete db.customCats[key];
  applyCustomCats(db);
}

// Movimientos marcados como «no cuentan en el mes» (un regalo, algo puntual): siguen en el saldo
// y en la lista de movimientos, pero no en lo gastado/cobrado del periodo ni en los topes.
// m.skip = true deja fuera todo el movimiento; un número deja fuera solo esa parte
// (p. ej. 500 € de un regalo dentro de una compra de 606 €).
export const skippedAmt = (m) => (!m.skip ? 0 : m.skip === true ? Math.abs(m.amount) : Math.min(+m.skip, Math.abs(m.amount)));
export const countedAmt = (m) => m.amount - Math.sign(m.amount) * skippedAmt(m);

// Gasto partido entre categorías (p. ej. los pellets dentro de la compra del Leclerc):
// m.split = [{ id, cat, amount (positivo), pellet? }]. Lo que no está en split sigue en m.cat.
// Devuelve [[categoría, importe contado (negativo)], …]; la parte que no cuenta en el mes sale de m.cat.
export function catShares(m) {
  const c = countedAmt(m);
  if (m.amount >= 0 || !m.split?.length) return [[m.cat, c]];
  let rest = c;
  const out = [];
  for (const p of m.split) {
    const a = Math.min(p.amount, -rest);
    if (a > 0.004) { out.push([p.cat, -a]); rest += a; }
  }
  return [[m.cat, Math.round(rest * 100) / 100], ...out];
}
export const shareOf = (m, cat) => catShares(m).filter(([k]) => k === cat).reduce((a, [, v]) => a + v, 0);
export const splitTotal = (m) => (m.split || []).reduce((a, p) => a + p.amount, 0);
// Categoría que se ve en la lista: la de la parte mayor.
export const mainCat = (m) => (m.split?.length ? catShares(m).reduce((a, b) => (b[1] < a[1] ? b : a))[0] : m.cat);

const PET =/zooplus|tiendanimal|kiwoko|veterinari|protectora/i;
const RULES = [
  [PET, 'mascota'], // antes que Salud: «Clínica Veterinaria» no es una clínica para ti
  [/mercadona|leclerc|\bdia\b|carrefour|lidl|aldi|alcampo|market|gadis|froiz|eroski|consum|supermerc/i, 'super'],
  [/carbur|gasolin|repsol|cepsa|\bbp\b|galp|shell|petro/i, 'gasolina'],
  [/pizza|tapas|\bbar\b|restaur|cafe|casa vallejo|celi and co|martinica|burger|kebab|mcdonald|telepizza|glovo|just eat|cervec|meson|taberna/i, 'resta'],
  [/farmacia|dietet|clinica|dental|optica|fisio/i, 'salud'],
  [/amazon|tiktok|bazar|aliexpress|shein|zara|decathlon|ikea|primark|corte ingles|mediamarkt|obm/i, 'compras'],
  [/rotmg|steam|playstation|netflix|spotify|hbo|disney|twitch|cine|nintendo|xbox/i, 'ocio'],
  [/renfe|alsa|\bbus\b|taxi|uber|cabify|parking|peaje/i, 'transporte'],
  [/iberdrola|endesa|naturgy|movistar|vodafone|orange|digi|alquiler|comunidad|seguro|agua/i, 'hogar'],
];

// Palabras clave que el usuario añade desde Ajustes: { categoria: ['palabra', ...] }.
let KW = {};
export function setKeywords(k) { KW = k || {}; }
const plain = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const kwMatch = (m, w) => plain((m.desc || '') + ' ' + (m.title || '')).includes(plain(w).trim());
function keywordCat(m) {
  for (const [cat, words] of Object.entries(KW)) if (CATS[cat] && words.some((w) => w && kwMatch(m, w))) return cat;
  return null;
}

// Aviso del banco de un ingreso grande que no es un Bizum («Tu saldo ha cambiado», transferencia…):
// el banco no dice el concepto, pero un cobro así es la nómina. Si no lo era, se cambia a mano.
export const PAY_MIN = 300;
const payNotice = (m) => !!m.pending && m.amount >= PAY_MIN && !/bizum/i.test(`${m.desc || ''} ${m.note || ''}`);

export function guessCat(m, rules = {}) {
  const key = m.title.toLowerCase();
  if (rules[key]) return rules[key];
  const d = m.desc;
  if (m.amount > 0) {
    if (/n[oó]mina/i.test(d)) return m.amount >= 50 ? 'nomina' : 'ingreso';
    if (/^Bizum De/i.test(d)) return 'bizum_in';
    if (payNotice(m)) return 'nomina';
    return 'ingreso';
  }
  if (/^Bizum A Favor/i.test(d)) return 'bizum_out';
  const kw = keywordCat(m);
  if (kw) return kw;
  for (const [re, cat] of RULES) if (re.test(d)) return cat;
  return 'otros';
}

const empty = () => ({ account: { holder: '', iban: '', balance: null, balanceDate: null }, movements: [], payslips: [], goals: [], trips: [], rules: {}, budgets: {}, catKeywords: {}, customCats: {}, pellets: {}, settings: { savePct: 20 } });

export let db = load();
applyCustomCats(db);
setKeywords(db.catKeywords);

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return upgrade129(upgrade127(upgrade110(fixDupIds(fixPending({ ...empty(), ...JSON.parse(raw) })))));
  } catch { /* almacenamiento no disponible */ }
  return upgrade110(empty());
}

// Versión 1.10: categoría Mascota, su tope mensual y el objetivo del arenero (solo si ya había datos).
function upgrade110(d) {
  if (d.settings.v110) return d;
  d.settings.v110 = true;
  if (!d.movements.length && !d.payslips.length) return d;
  d.budgets = d.budgets || {};
  if (d.budgets.mascota == null) d.budgets.mascota = 35;
  d.settings.budgetMonthly = { ...(d.settings.budgetMonthly || {}), mascota: true };
  d.goals = d.goals || [];
  if (!d.goals.some((g) => /arenero/i.test(g.name))) d.goals.push({ id: 'g-arenero', name: 'Arenero automático', target: 225, icon: 'cat', saved: 0, due: '2027-04-13' });
  for (const m of d.movements) {
    if (m.amount < 0 && !m.catSet && !(d.rules || {})[m.title.toLowerCase()] && PET.test(m.desc || '')) m.cat = 'mascota';
  }
  return d;
}

// Versión 1.27: los avisos de ingresos grandes ya guardados como «Otros ingresos» pasan a nómina.
function upgrade127(d) {
  if (d.settings.v127) return d;
  d.settings.v127 = true;
  for (const m of d.movements) if (m.cat === 'ingreso' && !m.catSet && payNotice(m)) m.cat = 'nomina';
  return d;
}

// Versión 1.29: «Pellets» pasa a ser una categoría de la app. Si ya tenías una tuya con ese nombre,
// sus gastos, reglas, tope y palabras clave pasan a la nueva y la tuya desaparece.
function upgrade129(d) {
  d.pellets = d.pellets || {};
  if (d.settings.v129) return d;
  d.settings.v129 = true;
  for (const [k, v] of Object.entries(d.customCats || {})) {
    if (!/^pellets?$/i.test(String(v.name || '').trim())) continue;
    for (const m of d.movements) if (m.cat === k) m.cat = 'pellets';
    for (const [t, c] of Object.entries(d.rules || {})) if (c === k) d.rules[t] = 'pellets';
    if (d.budgets?.[k] != null) { d.budgets.pellets ??= d.budgets[k]; delete d.budgets[k]; }
    if (d.settings.budgetMonthly?.[k] != null) { d.settings.budgetMonthly.pellets ??= d.settings.budgetMonthly[k]; delete d.settings.budgetMonthly[k]; }
    if (d.catKeywords?.[k]) { d.catKeywords.pellets = [...(d.catKeywords.pellets || []), ...d.catKeywords[k]]; delete d.catKeywords[k]; }
    delete d.customCats[k];
  }
  return d;
}

// Avisos guardados por versiones anteriores con "con tu tarjeta" como comercio.
function fixPending(d) {
  for (const m of d.movements) {
    if (m.pending && /^(con tu tarjeta|tu tarjeta)/i.test(m.title)) {
      Object.assign(m, { title: 'Pago con tarjeta', note: 'Pago con tarjeta · pendiente de extracto', generic: true, score: 2 });
    }
  }
  return d;
}


// La 1.23 y la 1.24 podían dar el mismo id a dos retenciones de la misma captura: al cambiar la
// categoría de una se cambiaba la otra. Se les da un id propio y se deshace la categoría que se
// coló en la que no tocaste (la que no coincide con la regla de su comercio).
function fixDupIds(d) {
  setKeywords(d.catKeywords);
  const seen = new Map();
  for (const m of d.movements) {
    const first = seen.get(m.id);
    if (!first) { seen.set(m.id, m); continue; }
    if (!/^[hm]-/.test(m.id)) continue;
    for (const x of [first, m]) {
      const rule = (d.rules || {})[x.title.toLowerCase()];
      if (x.catSet && rule !== x.cat) { x.cat = guessCat(x, d.rules || {}); delete x.catSet; }
    }
    m.id = newId(m.id.slice(0, 2));
  }
  return d;
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* sin almacenamiento */ }
}

// Añade movimientos sin duplicar los que ya estaban (los extractos se solapan).
export function mergeBank(d, bank) {
  const seen = new Set(d.movements.map((m) => m.id));
  let added = 0;
  const stamp = Date.now();
  const fresh = [];
  for (const m of bank.movements) {
    if (seen.has(m.id)) continue;
    seen.add(m.id);
    const n = { ...m, cat: guessCat(m, d.rules), ord: stamp * 1000 - m.ord };
    d.movements.push(n);
    added++;
    fresh.push(n);
  }
  // El dato del extracto sustituye al aviso provisional del banco (y hereda lo que marcaste en él).
  // Un pago retenido puede salir en el extracto con la fecha de la compra o con la de consolidación.
  for (const m of fresh) {
    let i = -1, best = Infinity;
    d.movements.forEach((p, j) => {
      if (!p.pending || Math.abs(p.amount - m.amount) >= 0.005) return;
      const diff = dayDiff(p.date, m.date);
      const after = p.amount < 0 ? Math.max(4, dayDiff(p.date, p.holdUntil || addDays(p.date, HOLD_DAYS)) + 4) : 4;
      if (diff < -4 || diff > after || Math.abs(diff) >= best) return;
      i = j; best = Math.abs(diff);
    });
    if (i < 0) continue;
    const p = d.movements[i];
    if (p.skip) { m.skip = p.skip; if (p.skipFrom) m.skipFrom = p.skipFrom; }
    if (p.catSet) { m.cat = p.cat; m.catSet = true; }
    // Si el aviso ya contaba como nómina, el extracto también (aunque su concepto no lo diga).
    else if (p.cat === 'nomina' && m.amount > 0 && m.cat === 'ingreso') m.cat = 'nomina';
    // Nóminas juntadas: el movimiento del extracto ocupa el sitio del aviso.
    if (p.payWith) m.payWith = p.payWith;
    for (const x of d.movements) if (x.payWith === p.id) x.payWith = m.id;
    // El reparto entre categorías (pellets…) también pasa al movimiento del extracto.
    if (p.split?.length) m.split = p.split;
    for (const x of Object.values(d.pellets || {})) if (x.mov === p.id) x.mov = m.id;
    d.movements.splice(i, 1);
  }
  sortMovs(d);
  if (bank.balanceDate && (!d.settings.lastImport || bank.balanceDate > d.settings.lastImport)) d.settings.lastImport = bank.balanceDate;
  if (bank.balance != null && (!d.account.balanceDate || (bank.balanceDate || '') >= d.account.balanceDate)) {
    d.account = { holder: bank.holder, iban: bank.iban, balance: bank.balance, balanceDate: bank.balanceDate };
  }
  return added;
}

export function sortMovs(d) {
  d.movements.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.ord - a.ord));
}

// Apunte a mano (efectivo u otros gastos que no salen en el extracto).
export function addManual({ date, title, amount, cat }) {
  db.movements.push({ id: newId('m-'), date, valueDate: date, desc: title, title, note: 'Apunte a mano', amount, balance: null, cat, ord: Date.now() * 1000, manual: true });
  sortMovs(db);
}

// Cambia un apunte a mano o un aviso pendiente.
export function editMov(id, { date, title, amount, cat }) {
  const m = db.movements.find((x) => x.id === id);
  if (!m) return;
  Object.assign(m, { date, valueDate: date, title, amount, cat, catSet: true });
  if (m.manual) m.desc = title;
  sortMovs(db);
}

// Movimiento provisional creado a partir de un aviso del banco.
export function addPending(m) {
  const same = (x) => x.pending && Math.abs(x.amount - m.amount) < 0.005;
  // Segundo aviso del mismo cobro de una retención (llegan «pago con tarjeta» y «saldo cambiado» juntos).
  if (m.amount < 0 && db.movements.some((x) => same(x) && x.doneAt && Math.abs(x.doneAt - m.time) < 180000)) return false;
  // También cuenta como el mismo pago una retención que apuntaste a mano ese día.
  const dup = db.movements.find((x) => x.id === m.id || (same(x) && Math.abs(x.time - m.time) < 180000))
    || (m.hold === true && db.movements.find((x) => same(x) && x.id.startsWith('h-') && x.date === m.date));
  if (dup) {
    if (m.geo && !dup.geo) dup.geo = m.geo;
    // Dos avisos del mismo pago: si alguno dice «retención», lo es; si no, el del banco dice que va directo.
    if (dup.id !== m.id && !dup.holdSet) {
      if (m.hold === true) dup.hold = true;
      else if (m.hold === false && dup.hold !== true) dup.hold = false;
    }
    // El banco manda a veces dos avisos del mismo movimiento: nos quedamos con el más detallado.
    if (dup.id === m.id || (m.score ?? 0) <= (dup.score ?? (dup.generic ? 0 : 4))) return false;
    Object.assign(dup, { title: m.title, desc: m.desc, note: m.note, raw: m.raw, generic: m.generic, score: m.score, geo: dup.geo || m.geo, cat: dup.catSet ? dup.cat : guessCat(m, db.rules) });
    return 'merged';
  }
  // Cobro de una retención: «Tu saldo ha cambiado» (o «Has hecho un pago con tarjeta») con el mismo
  // importe días después. No es un pago nuevo: la retención pasa al saldo real y sale de Retenciones.
  if (m.amount < 0 && m.hold !== true) {
    const shop = (s) => plain(s).replace(/[^a-z0-9]/g, '').slice(0, 5);
    const r = db.movements.find((x) => {
      if (!x.pending || x.hold !== true || x.holdDone || Math.abs(x.amount - m.amount) >= 0.005) return false;
      const ago = m.time - (x.time || 0);
      if (m.saldo) return ago > 180000 && ago < 20 * 864e5;
      // Aviso de pago con tarjeta: al menos un día después, no mucho más tarde de la consolidación
      // y del mismo comercio si el aviso lo dice.
      return dayDiff(x.date, m.date) >= 1 && dayDiff(holdDate(x), m.date) <= 5 && (m.generic || shop(m.title) === shop(x.title));
    });
    if (r) {
      Object.assign(r, { holdDone: true, doneAt: m.time, holdUntil: m.date < r.date ? r.date : m.date });
      return 'consolidated';
    }
  }
  db.movements.push({ ...m, cat: guessCat(m, db.rules), ord: m.time * 1000 });
  sortMovs(db);
  return 'added';
}

// ---------- retenciones ----------
// Como en la app del banco: un pago con tarjeta queda retenido unos días (el Santander
// pone la consolidación 8 días después de la compra) y luego pasa a ser un movimiento normal.
export const HOLD_DAYS = 8;
export function addDays(iso, n) {
  const d = toDate(iso);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
// Fecha de consolidación de un gasto pendiente de extracto, o null si no es una retención.
// Solo es retención si el banco lo dijo («Retención en tu tarjeta») o la marcaste tú:
// «Has hecho un pago con tarjeta» y «Tu saldo ha cambiado» van directos al saldo real.
export function holdDate(m) {
  if (!m.pending || m.amount >= 0 || m.hold !== true) return null;
  return m.holdUntil || addDays(m.date, HOLD_DAYS);
}
// Sigue retenido hasta el día de consolidación incluido.
export const isHeld = (m, today = todayIso()) => { const h = holdDate(m); return !!h && !m.holdDone && h >= today; };
export const holds = () => db.movements.filter((m) => isHeld(m));

// Retención apuntada a mano (lo que se ve en «Retenciones» de la app del banco).
export function addHold({ date, title, desc, amount, until, cat }) {
  // Hora de la compra: si es anterior al último extracto, su saldo ya la descontaba.
  const now = Date.now();
  const t = date >= todayIso() ? now : toDate(date).getTime() + 12 * 36e5;
  db.movements.push({ id: newId('h-'), date, valueDate: date, desc: desc || title, title, note: 'Retención · pendiente de extracto', amount: -Math.abs(amount), balance: null, cat: cat || guessCat({ title, desc: desc || title, amount: -1 }, db.rules), ord: now * 1000, time: t, pending: true, hold: true, holdUntil: until, score: 9 });
  sortMovs(db);
}

// Cuadra las retenciones con la lista leída de la captura del banco.
// Si la lista está completa (su suma coincide con el total), las que ya no salen se dan por consolidadas.
export function syncHolds(list, complete, describeFn) {
  const res = { added: [], updated: [], same: [], done: [], old: [] };
  const used = new Set();
  for (const r of list) {
    const amt = -Math.abs(r.amount);
    const eq = (x) => Math.abs(x.amount - amt) < 0.005;
    // Ya consolidado y en un extracto: no se vuelve a apuntar.
    if (db.movements.some((x) => !x.pending && !x.manual && eq(x) && dayDiff(r.date, x.date) >= -1 && dayDiff(r.date, x.date) <= dayDiff(r.date, r.until) + 4)) { res.old.push(r); continue; }
    const cands = db.movements.filter((x) => x.pending && !used.has(x.id) && eq(x) && Math.abs(dayDiff(x.date, r.date)) <= 1);
    const m = cands.find((x) => isHeld(x)) || cands[0];
    const { title, desc } = describeFn(r.desc);
    if (!m) {
      addHold({ date: r.date, title, desc, amount: r.amount, until: r.until });
      const n = db.movements.find((x) => x.id.startsWith('h-') && eq(x) && x.date === r.date && !used.has(x.id));
      if (n) used.add(n.id);
      res.added.push(r);
      continue;
    }
    used.add(m.id);
    const was = isHeld(m) && holdDate(m) === r.until;
    Object.assign(m, { hold: true, holdSet: true, holdUntil: r.until, date: r.date, valueDate: r.date });
    delete m.holdDone;
    if (m.generic || /^pago con tarjeta$/i.test(m.title)) Object.assign(m, { title, desc, generic: false });
    if (/pendiente de extracto/.test(m.note || '') && !/^Retención/.test(m.note)) m.note = 'Retención con tarjeta · pendiente de extracto';
    (was ? res.same : res.updated).push(r);
  }
  if (complete) {
    for (const m of db.movements) {
      if (!used.has(m.id) && isHeld(m)) { Object.assign(m, { holdDone: true, holdSet: true, holdUntil: todayIso() < m.date ? m.date : todayIso() }); res.done.push(m); }
    }
  }
  sortMovs(db);
  return res;
}

export function replaceDb(next) { db = upgrade129(upgrade127(upgrade110(fixDupIds({ ...empty(), ...next })))); applyCustomCats(db); setKeywords(db.catKeywords); save(); }
export function resetDb() { db = empty(); applyCustomCats(db); save(); }

// ---------- cálculos ----------
export const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export function toDate(iso) { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); }
export function dayDiff(a, b) { return Math.round((toDate(b) - toDate(a)) / 864e5); }

// Nóminas, de la más antigua a la más reciente. Los cobros que juntaste en una sola nómina
// (m.payWith = id del primero) salen como uno: la fecha del primero y la suma de todos en amount.
export function payGroups(movs) {
  const all = movs.filter((m) => m.cat === 'nomina').sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const ids = new Set(all.map((m) => m.id));
  return all.filter((m) => !(m.payWith && ids.has(m.payWith))).map((m) => {
    const parts = all.filter((x) => x === m || x.payWith === m.id);
    if (parts.length < 2) return m;
    return { ...m, amount: Math.round(parts.reduce((a, x) => a + x.amount, 0) * 100) / 100, parts };
  });
}
export const paydays = () => payGroups(db.movements);

// Junta dos nóminas en una (p. ej. el finiquito del trabajo anterior y la primera del nuevo).
export function joinPays(aId, bId) {
  const group = (id) => db.movements.filter((m) => m.id === id || m.payWith === id);
  const parts = [...group(aId), ...group(bId)].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const main = parts[0];
  delete main.payWith;
  for (const m of parts.slice(1)) m.payWith = main.id;
}
export function splitPay(id) {
  for (const m of db.movements) if (m.payWith === id) delete m.payWith;
}

// Dinero que ha entrado sin ser nómina (bizums, devoluciones…): se descuenta de lo pagado para saber el gasto real.
export const otherIncome = (movs) => movs.filter((m) => m.amount > 0 && m.cat !== 'nomina').reduce((a, m) => a + countedAmt(m), 0);

// Periodos de nómina a nómina (el más reciente primero).
export function periods() {
  const pays = paydays();
  const list = [];
  if (!db.movements.length) return list;
  const firstDate = db.movements[db.movements.length - 1].date;
  if (!pays.length) list.push({ from: firstDate, to: null, pay: null });
  else {
    if (firstDate < pays[0].date) list.push({ from: firstDate, to: pays[0].date, pay: null });
    pays.forEach((p, i) => list.push({ from: p.date, to: pays[i + 1]?.date || null, pay: p }));
  }
  for (const p of list) {
    p.movs = db.movements.filter((m) => m.date >= p.from && (!p.to || m.date < p.to));
    p.income = p.movs.filter((m) => m.amount > 0).reduce((a, m) => a + countedAmt(m), 0);
    p.spent = -p.movs.filter((m) => m.amount < 0 && m.cat !== 'ahorro').reduce((a, m) => a + countedAmt(m), 0);
    p.saved = p.income - p.spent;
    p.skipped = p.movs.filter((m) => m.amount < 0).reduce((a, m) => a + skippedAmt(m), 0);
    p.byCat = {};
    for (const m of p.movs) if (m.amount < 0) for (const [k, a] of catShares(m)) if (a < 0) p.byCat[k] = (p.byCat[k] || 0) - a;
  }
  return list.reverse();
}

// Fecha estimada de la próxima nómina según los días de cobro anteriores.
export function nextPayday() {
  const pays = paydays();
  if (!pays.length) return null;
  const day = Math.round(pays.reduce((a, p) => a + toDate(p.date).getDate(), 0) / pays.length);
  const last = toDate(pays[pays.length - 1].date);
  const n = new Date(last.getFullYear(), last.getMonth() + 1, day);
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
}

// Gasto de una categoría en un mes natural (AAAA-MM).
export function monthSpent(cat, ym = todayIso().slice(0, 7)) {
  return -db.movements.filter((m) => m.amount < 0 && m.date.startsWith(ym)).reduce((a, m) => a + shareOf(m, cat), 0);
}

// Estado de un tope: por mes natural o desde la última nómina.
export function budgetUse(k) {
  const b = db.budgets[k];
  if (!b) return null;
  const monthly = !!db.settings.budgetMonthly?.[k];
  let spent = 0, key = '';
  if (monthly) { key = todayIso().slice(0, 7); spent = monthSpent(k, key); }
  else { const p = periods()[0]; if (p) { key = p.from; spent = p.byCat[k] || 0; } }
  return { b, monthly, spent, key, r: spent / b };
}

export const goalsTotal = () => db.goals.reduce((a, g) => a + g.saved, 0);
