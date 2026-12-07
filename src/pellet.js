// Compras de pellet de la app Pellet Control.
// Mi Hucha entra en el «hogar» de Pellet Control (su sincronización en Supabase) con el mensaje de
// invitación y solo lee las compras: nunca escribe nada allí.
// Cada compra se apunta como parte «Pellets» del gasto del banco que le corresponda (lo eliges tú)
// y esa parte deja de contar en la categoría de la compra (p. ej. Supermercado).

import { db, newId, dayDiff, addManual } from './store.js';

const AUTH_KEY = 'mihucha.pellet.auth'; // sesión de Supabase: no va en las copias de seguridad

// ---------- invitación ----------
// Mismo formato que Pellet Control: «PC1:» + JSON en base64url con la dirección, la clave y el código.
export function decodeInvitation(text) {
  const m = String(text || '').match(/PC1:([A-Za-z0-9_-]+)/);
  if (!m) return null;
  try {
    const b = m[1].replace(/-/g, '+').replace(/_/g, '/');
    const o = JSON.parse(decodeURIComponent(escape(atob(b + '='.repeat((4 - (b.length % 4)) % 4)))));
    if (typeof o.u !== 'string' || typeof o.k !== 'string' || typeof o.c !== 'string') return null;
    return { url: new URL(o.u).origin, key: o.k, code: o.c, name: typeof o.n === 'string' ? o.n : 'Hogar' };
  } catch {
    return null;
  }
}

// ---------- Supabase por REST ----------
const loadAuth = () => { try { return JSON.parse(localStorage.getItem(AUTH_KEY)) || null; } catch { return null; } };
const saveAuth = (a) => { try { a ? localStorage.setItem(AUTH_KEY, JSON.stringify(a)) : localStorage.removeItem(AUTH_KEY); } catch { /* sin almacenamiento */ } };

function explain(status, body) {
  const msg = body?.msg || body?.message || body?.error_description || body?.error || '';
  if (/anonymous sign-ins are disabled/i.test(msg)) return 'El hogar de Pellet Control no admite móviles nuevos ahora mismo.';
  if (/Demasiados intentos/i.test(msg)) return 'Demasiados intentos. Espera una hora y vuelve a probar.';
  if (status === 401 || status === 403) return 'Pellet Control ha rechazado la conexión. Vuelve a conectar con una invitación nueva.';
  return msg || `Error ${status} de Pellet Control.`;
}

async function call(url, key, path, { method = 'GET', body, token } = {}) {
  let r;
  try {
    r = await fetch(url + path, {
      method,
      headers: { apikey: key, Authorization: `Bearer ${token || key}`, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Sin conexión con Pellet Control. Revisa internet.');
  }
  const txt = await r.text();
  let data = null;
  try { data = txt ? JSON.parse(txt) : null; } catch { data = txt; }
  if (!r.ok) throw new Error(explain(r.status, data));
  return data;
}

const asSession = (s) => ({ access: s.access_token, refresh: s.refresh_token, exp: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600) });

// Sesión anónima de este móvil (la misma que usa Pellet Control para cada miembro del hogar).
async function session(cfg, fresh) {
  let a = fresh ? null : loadAuth();
  if (a && a.exp - 60 > Date.now() / 1000) return a.access;
  if (a?.refresh) {
    try {
      a = asSession(await call(cfg.url, cfg.key, '/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: a.refresh } }));
      saveAuth(a);
      return a.access;
    } catch { if (!fresh && cfg.household) throw new Error('La conexión con Pellet Control ha caducado. Vuelve a conectar con una invitación nueva.'); }
  }
  a = asSession(await call(cfg.url, cfg.key, '/auth/v1/signup', { method: 'POST', body: { data: {} } }));
  saveAuth(a);
  return a.access;
}

// Une Mi Hucha al hogar con el mensaje de invitación de Pellet Control.
export async function connect(text) {
  const inv = decodeInvitation(text);
  if (!inv && /\b\d{3}\s?\d{3}\b/.test(text)) throw new Error('Ese es el código corto de Pellet Control. Allí, en Hogar, pulsa «Copiar para Mi Hucha» y pega aquí lo que copie.');
  if (!inv) throw new Error('No encuentro la invitación. Pega el mensaje entero que envía Pellet Control (el que lleva «PC1:»).');
  const cfg = { url: inv.url, key: inv.key };
  const token = await session(cfg, true);
  const h = await call(cfg.url, cfg.key, '/rest/v1/rpc/join_household', { method: 'POST', token, body: { p_code: inv.code, p_device: 'Mi Hucha' } });
  if (!h?.id) throw new Error('El código no es válido o ha caducado. Pide una invitación nueva en Pellet Control.');
  db.settings.pellet = { url: cfg.url, key: cfg.key, household: h.id, name: h.name || inv.name, since: new Date().toISOString() };
  return db.settings.pellet;
}

export function disconnect() {
  delete db.settings.pellet;
  saveAuth(null);
}

// Lee las compras de pellet del hogar y las guarda en db.pellets. Devuelve cuántas son nuevas.
export async function syncPellets() {
  const cfg = db.settings.pellet;
  if (!cfg) return 0;
  const token = await session(cfg);
  const rows = await call(cfg.url, cfg.key, `/rest/v1/items?select=id,data,deleted&household_id=eq.${encodeURIComponent(cfg.household)}&collection=eq.record&data->>kind=eq.purchase`, { token });
  db.pellets = db.pellets || {};
  const first = db.movements.length ? db.movements[db.movements.length - 1].date : null;
  let added = 0;
  const seen = new Set();
  for (const r of rows || []) {
    const p = r.data;
    if (r.deleted || !p || p.kind !== 'purchase' || !(p.totalCost > 0)) continue;
    seen.add(r.id);
    const info = { date: p.date, supplier: String(p.supplier || '').trim(), brand: String(p.brand || '').trim(), bags: p.bags || 0, total: Math.round(p.totalCost * 100) / 100 };
    const cur = db.pellets[r.id];
    if (!cur) {
      // Compras de antes de tus movimientos: no hay gasto con el que cuadrarlas.
      db.pellets[r.id] = { ...info, mov: first && info.date < first ? 'old' : null };
      if (!(first && info.date < first)) added++;
      continue;
    }
    const changed = Math.abs(cur.total - info.total) > 0.004;
    Object.assign(cur, info);
    if (changed && cur.mov && !['old', 'ignored'].includes(cur.mov)) relink(r.id);
  }
  // Compras borradas en Pellet Control: se quita su parte del gasto.
  for (const id of Object.keys(db.pellets)) {
    if (seen.has(id)) continue;
    unlink(id);
    delete db.pellets[id];
  }
  db.settings.pellet.last = new Date().toISOString();
  return added;
}

// ---------- reparto en los gastos ----------
const plainShop = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
const sameShop = (a, b) => { const x = plainShop(a).slice(0, 5), y = plainShop(b); return x.length >= 3 && y.includes(x); };

// Gastos que pueden incluir la compra: de 2 días antes a 7 después, de ese importe o mayores.
// Primero el importe exacto, luego los de la misma tienda y luego los más cercanos en fecha.
export function candidates(pid) {
  const p = db.pellets[pid];
  if (!p) return [];
  return db.movements
    .filter((m) => m.amount < 0 && !m.pellet && dayDiff(p.date, m.date) >= -2 && dayDiff(p.date, m.date) <= 7)
    .filter((m) => -m.amount - (m.split || []).filter((s) => s.pellet !== pid).reduce((a, s) => a + s.amount, 0) >= p.total - 0.004)
    .map((m) => ({ m, exact: Math.abs(-m.amount - p.total) < 0.005, shop: sameShop(p.supplier, `${m.title} ${m.desc}`), d: Math.abs(dayDiff(p.date, m.date)) }))
    .sort((a, b) => b.exact - a.exact || b.shop - a.shop || a.d - b.d)
    .slice(0, 8);
}

// Compras que aún no sabes a qué gasto van.
// (También las que iban en un gasto que ya no existe, como un aviso descartado.)
export const unresolved = () => Object.entries(db.pellets || {})
  .filter(([, p]) => !p.mov || (p.mov !== 'old' && p.mov !== 'ignored' && !db.movements.some((x) => x.id === p.mov)))
  .sort((a, b) => (a[1].date < b[1].date ? 1 : -1));

function unlink(pid) {
  const p = db.pellets[pid];
  if (!p?.mov) return;
  const m = db.movements.find((x) => x.id === p.mov);
  if (m?.pellet === pid) db.movements = db.movements.filter((x) => x !== m); // apunte «lo pagué aparte»
  else if (m?.split) { m.split = m.split.filter((s) => s.pellet !== pid); if (!m.split.length) delete m.split; }
}
function relink(pid) {
  const mov = db.pellets[pid].mov;
  unlink(pid);
  linkPellet(pid, mov === 'cash' || db.movements.every((x) => x.id !== mov) ? 'cash' : mov);
}

// Asigna la compra a un gasto (su id), a un apunte aparte ('cash') o a nada ('ignored').
export function linkPellet(pid, to) {
  const p = db.pellets[pid];
  if (!p) return;
  unlink(pid);
  if (to === 'ignored') { p.mov = 'ignored'; return; }
  if (to === 'cash') {
    addManual({ date: p.date, title: `Pellets${p.supplier ? ' · ' + p.supplier : ''}`, amount: -p.total, cat: 'pellets' });
    const m = db.movements.find((x) => x.manual && x.cat === 'pellets' && !x.pellet && x.date === p.date && Math.abs(x.amount + p.total) < 0.005);
    if (m) { m.pellet = pid; m.note = `Pellet Control · ${p.bags} ${p.bags === 1 ? 'saco' : 'sacos'}`; p.mov = m.id; }
    return;
  }
  const m = db.movements.find((x) => x.id === to);
  if (!m) return;
  const room = -m.amount - (m.split || []).reduce((a, s) => a + s.amount, 0);
  m.split = [...(m.split || []), { id: newId('s-'), cat: 'pellets', amount: Math.round(Math.min(p.total, room) * 100) / 100, pellet: pid }];
  p.mov = m.id;
}
export const unlinkPellet = (pid) => { unlink(pid); if (db.pellets[pid]) db.pellets[pid].mov = null; };
