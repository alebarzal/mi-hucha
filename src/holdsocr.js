// Lee la pantalla «Retenciones» de la app del banco a partir del texto reconocido en una captura.
// Entrada: { width, lines: [{ text, x, y, r, b }] } (cajas en píxeles, como las da ML Kit).
// Salida: { items: [{ date, until, desc, amount }], total, complete } o null si no es esa pantalla.
//
// Formato del Santander (dic 2026):
//   Retenciones · Total: 260,17€
//   Hoy, 4 dic
//   Compra Tarjeta Debito ****5338 En Leclerc Salamanca -g- Carbajosa De Es      83,07€
//   Consolidación del pago: 12 dic 2026
//   Miércoles, 2 dic
//   …

const MONTHS = { ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6, jul: 7, ago: 8, sep: 9, set: 9, oct: 10, nov: 11, dic: 12 };
const pad = (n) => String(n).padStart(2, '0');
const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const month = (s) => MONTHS[plain(s).slice(0, 3)];

const DAY = /^(hoy|ayer|lunes|martes|miercoles|jueves|viernes|sabado|domingo),?\s*(\d{1,2})\s+([a-z]{3,})/;
const CONS = /consolidacion del pago:?\s*(\d{1,2})\s+([a-z]{3,})\.?\s+(\d{4})/;
// Importe con céntimos más pequeños: el lector puede dar «83,07€», «83 ,07 €» o «83.07€».
const AMT = /^(\d{1,3}(?:\.\d{3})+|\d+)\s*[,.]\s*(\d{2})\s*(?:€|eur)?$/i;
const num = (m) => parseFloat(m[1].replace(/\./g, '') + '.' + m[2]);

export function parseHoldsShot({ width, lines }, today = new Date()) {
  if (!lines?.length) return null;
  const all = lines.map((l) => plain(l.text)).join(' ');
  if (!/retenciones/.test(all) || !/consolidacion del pago/.test(all)) return null;
  const w = width || Math.max(...lines.map((l) => l.r));
  // Filas: trozos cuya altura se solapa (el importe va a la derecha de la primera línea del concepto).
  const sorted = [...lines].sort((a, b) => a.y - b.y || a.x - b.x);
  const rows = [];
  for (const l of sorted) {
    const mid = (l.y + l.b) / 2;
    const row = rows.find((r) => mid > r.y && mid < r.b);
    if (row) { row.parts.push(l); row.y = Math.min(row.y, l.y); row.b = Math.max(row.b, l.b); } else rows.push({ y: l.y, b: l.b, parts: [l] });
  }
  rows.sort((a, b) => a.y - b.y);

  const yearOf = (d, m) => {
    let y = today.getFullYear();
    if (new Date(y, m - 1, d) > today) y--;
    return y;
  };
  let total = null, day = null, cur = null;
  const items = [];
  for (const row of rows) {
    row.parts.sort((a, b) => a.x - b.x);
    const left = row.parts.filter((p) => p.x < w * 0.62).map((p) => p.text.trim()).join(' ').trim();
    // En los importes, una «O» leída es un cero.
    const right = row.parts.filter((p) => p.x >= w * 0.62).map((p) => p.text.trim()).join('').replace(/[Oo]/g, '0');
    const flat = plain(row.parts.map((p) => p.text).join(' ')).replace(/\s+/g, ' ').trim();
    let m;
    if ((m = flat.replace(/\s/g, '').match(/^total:?(\d{1,3}(?:\.\d{3})+|\d+)[,.](\d{2})/))) { total = num(m); continue; }
    if ((m = flat.match(DAY))) {
      const mo = month(m[3]);
      if (mo) { const d = +m[2]; day = `${yearOf(d, mo)}-${pad(mo)}-${pad(d)}`; }
      cur = null;
      continue;
    }
    if (!day) continue;
    if ((m = flat.match(CONS))) {
      const mo = month(m[2]);
      if (cur && mo) {
        cur.until = `${m[3]}-${pad(mo)}-${pad(+m[1])}`;
        if (cur.amount != null && cur.desc) items.push(cur);
      }
      cur = null;
      continue;
    }
    if (/^las retenciones son/.test(flat)) break;
    const amt = right.match(AMT) || (!left && flat.replace(/\s/g, '').match(AMT));
    if (!cur) cur = { date: day, desc: '', amount: null };
    if (left) cur.desc = (cur.desc + ' ' + left).trim();
    if (amt && cur.amount == null) cur.amount = num(amt);
  }
  for (const it of items) it.desc = it.desc.replace(/\s+/g, ' ').replace(/\*\s+(?=\*|\d)/g, '*');
  const sum = +items.reduce((a, i) => a + i.amount, 0).toFixed(2);
  return { items, total, sum, complete: total != null && Math.abs(total - sum) < 0.005 };
}
