// Продукти: вбудована база + власні продукти + пошук + одиниці виміру.
import { BASE_FOODS } from './base-foods.js';
import * as store from './store.js';

export const BASE = BASE_FOODS.map(([name, kcal, p, f, c, o = {}]) => ({
  id: 'b:' + name, src: 'base', name, kcal, p, f, c, ...o,
}));

export function norm(s) {
  return (s || '').toLowerCase()
    .replace(/[’ʼ`´]/g, "'")
    .replace(/ё/g, 'е')
    .replace(/[«»"]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function myFoods() { return store.get('myFoods', {}); }

export function saveMyFood(food) {
  const all = { ...myFoods() };
  if (!food.id) food.id = 'm:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  food.src = 'my';
  all[food.id] = food;
  store.set('myFoods', all);
  return food;
}

export function deleteMyFood(id) {
  const all = { ...myFoods() };
  delete all[id];
  store.set('myFoods', all);
}

// Продукти з Open Food Facts, які вже траплялись (щоб працювали без інтернету).
export function rememberFood(food) {
  if (food.src !== 'off') return;
  const all = { ...store.get('offFoods', {}) };
  all[food.id] = food;
  store.set('offFoods', all);
}

export function findById(id) {
  if (!id) return null;
  if (id.startsWith('b:')) return BASE.find(f => f.id === id) || null;
  if (id.startsWith('m:')) return myFoods()[id] || null;
  if (id.startsWith('o:')) return store.get('offFoods', {})[id] || null;
  return null;
}

export function findByBarcode(code) {
  const my = Object.values(myFoods()).find(f => f.barcode === code);
  if (my) return my;
  return store.get('offFoods', {})['o:' + code] || null;
}

function score(nameN, tokens, q) {
  if (nameN === q) return 100;
  if (nameN.startsWith(q)) return 80;
  let s = 0;
  for (const t of tokens) {
    const i = nameN.indexOf(t);
    if (i < 0) return -1;
    s += (i === 0 || nameN[i - 1] === ' ' || nameN[i - 1] === '(') ? 10 : 3;
  }
  return s;
}

export function searchLocal(query, limit = 40) {
  const q = norm(query);
  if (!q) return [];
  const tokens = q.split(' ');
  const pools = [
    [Object.values(myFoods()), 50],
    [Object.values(store.get('offFoods', {})), 5],
    [BASE, 0],
  ];
  const res = [];
  const seen = new Set();
  for (const [list, bonus] of pools) {
    for (const f of list) {
      const n = norm(f.name + (f.brand ? ' ' + f.brand : ''));
      const s = score(n, tokens, q);
      if (s >= 0 && !seen.has(f.id)) { seen.add(f.id); res.push([s + bonus, f]); }
    }
  }
  res.sort((a, b) => b[0] - a[0] || a[1].name.length - b[1].name.length);
  return res.slice(0, limit).map(r => r[1]);
}

// Одиниці виміру для продукту: [{key, label, grams}]
export function unitsFor(food) {
  const u = [{ key: 'g', label: food.l ? 'мл' : 'г', grams: 1 }];
  if (food.pc) u.push({ key: 'pc', label: food.pcName || 'шт', grams: food.pc });
  if (food.serving && !food.pc) u.push({ key: 'srv', label: 'порція', grams: food.serving });
  const sp = food.sp || [15, 5];
  u.push({ key: 'tbsp', label: 'ст. л.', grams: sp[0] });
  u.push({ key: 'tsp', label: 'ч. л.', grams: sp[1] });
  return u;
}

export function defaultQty(food) {
  if (food.pc) return { qty: 1, unit: 'pc' };
  if (food.serving) return { qty: 1, unit: 'srv' };
  return { qty: 100, unit: 'g' };
}

export function calc(food, grams) {
  const k = grams / 100;
  return {
    kcal: Math.round(food.kcal * k),
    p: round1(food.p * k),
    f: round1(food.f * k),
    c: round1(food.c * k),
  };
}

export function round1(x) { return Math.round((x || 0) * 10) / 10; }

// Короткий знімок продукту, який кладемо в запис щоденника.
export function snapshot(food) {
  const { id, src, name, brand, kcal, p, f, c, pc, pcName, l, sp, serving, barcode } = food;
  const o = { id, src, name, kcal, p, f, c };
  for (const [k, v] of Object.entries({ brand, pc, pcName, l, sp, serving, barcode })) if (v != null) o[k] = v;
  return o;
}

// Улюблене і "часто їм"
export function favs() { return store.get('favs', {}); }
export function isFav(id) { return !!favs()[id]; }
export function toggleFav(food) {
  const all = { ...favs() };
  if (all[food.id]) delete all[food.id]; else all[food.id] = snapshot(food);
  store.set('favs', all);
  return !!all[food.id];
}

export function noteUsage(food, qty, unit) {
  const all = { ...store.get('freq', {}) };
  const cur = all[food.id] || { n: 0 };
  all[food.id] = { n: cur.n + 1, t: Date.now(), qty, unit, food: snapshot(food) };
  store.set('freq', all);
}

export function frequent(limit = 30) {
  const all = store.get('freq', {});
  const now = Date.now();
  return Object.values(all)
    .map(x => ({ ...x, s: x.n / (1 + (now - x.t) / (1000 * 60 * 60 * 24 * 14)) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, limit);
}

export function lastUsage(id) { return store.get('freq', {})[id] || null; }
