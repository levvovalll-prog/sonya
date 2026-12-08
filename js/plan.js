// План на тиждень і список покупок.
// plan: { 'РРРР-ММ-ДД': [{ id, rid, name, meal, srv, logged }] }
// shop: { 'понеділок тижня': { done: { продукт: 1 }, extra: [{ id, text, done }] } }
import * as store from './store.js';
import * as recipes from './recipes.js';
import * as foods from './foods.js';

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function dateKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function keyToDate(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
export function shift(k, days) { const d = keyToDate(k); d.setDate(d.getDate() + days); return dateKey(d); }
export function weekStart(k) { const d = keyToDate(k); const wd = (d.getDay() + 6) % 7; return shift(k, -wd); }
export function weekDays(start) { return Array.from({ length: 7 }, (_, i) => shift(start, i)); }

export function plan() { return store.get('plan', {}); }
export function dayItems(d) { return plan()[d] || []; }

function save(p) { store.set('plan', p); }
export function add(d, item) {
  const p = { ...plan() };
  const it = { id: uid(), ...item };
  p[d] = [...(p[d] || []), it];
  save(p);
  return it;
}
export function remove(d, id) {
  const p = { ...plan() };
  p[d] = (p[d] || []).filter(x => x.id !== id);
  if (!p[d].length) delete p[d];
  save(p);
}
export function update(d, id, patch) {
  const p = { ...plan() };
  p[d] = (p[d] || []).map(x => x.id === id ? { ...x, ...patch } : x);
  save(p);
}
export function find(d, id) { return dayItems(d).find(x => x.id === id) || null; }

// Калорії запланованого на день.
export function dayKcal(d) {
  return dayItems(d).reduce((s, it) => {
    const r = recipes.byId(it.rid);
    return s + (r ? recipes.nutrition(r).per.kcal * it.srv : 0);
  }, 0);
}

// ---------- Список покупок ----------
export function shopState(week) {
  const all = store.get('shop', {});
  return all[week] || { done: {}, extra: [] };
}
export function setShopState(week, st) {
  const all = { ...store.get('shop', {}) };
  // Старі тижні (понад 8 тижнів тому) прибираємо, щоб не накопичувались.
  const old = shift(week, -56);
  for (const k of Object.keys(all)) if (k < old) delete all[k];
  all[week] = st;
  store.set('shop', all);
}

// Сума інгредієнтів усіх запланованих страв за дні.
export function shoppingList(days) {
  const map = new Map();
  const extras = new Set();
  for (const d of days) {
    for (const it of dayItems(d)) {
      const r = recipes.byId(it.rid);
      if (!r) continue;
      const k = (it.srv || 1) / (r.srv || 1);
      for (const ing of r.ings) {
        const key = recipes.pantryKey(ing.name);
        const f = recipes.ingFood(ing) || {};
        const cur = map.get(key) || { key, g: 0, l: false, pc: 0, pcName: '', recipes: new Set() };
        cur.g += ing.g * k;
        if (f.l) cur.l = true;
        if (f.pc && !cur.pc) { cur.pc = f.pc; cur.pcName = f.pcName || 'шт'; }
        cur.recipes.add(r.name);
        map.set(key, cur);
      }
      if (r.extra) {
        r.extra.split(',').map(s => s.trim().toLowerCase())
          .filter(s => s && !/за бажанням|для подачі|вказані/.test(s))
          .forEach(s => extras.add(s));
      }
    }
  }
  const items = [...map.values()].sort((a, b) => a.key.localeCompare(b.key, 'uk'));
  return { items, extras: [...extras].sort((a, b) => a.localeCompare(b, 'uk')) };
}

export function amountText(it) {
  const g = it.g >= 100 ? Math.round(it.g / 10) * 10 : Math.round(it.g);
  let s = it.l ? (g >= 1000 ? `${foods.round1(g / 1000).toString().replace('.', ',')} л` : `${g} мл`)
    : (g >= 1000 ? `${foods.round1(g / 1000).toString().replace('.', ',')} кг` : `${g} г`);
  if (it.pc) {
    const n = Math.ceil(it.g / it.pc - 0.15);
    if (n >= 1 && n <= 30) s += ` · ≈ ${n} ${it.pcName}`;
  }
  return s;
}
