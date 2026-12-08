// Рецепти: вбудовані + свої, калорійність, «що є вдома», підбір.
import { RECIPES } from './recipes-data.js';
import * as foods from './foods.js';
import * as store from './store.js';

export const CATS = [
  ['breakfast', 'Сніданки'], ['soup', 'Супи'], ['main', 'Основні'],
  ['salad', 'Салати'], ['snack', 'Перекуси'], ['dessert', 'Десерти'],
];
export const catTitle = k => (CATS.find(c => c[0] === k) || ['', 'Інше'])[1];
// Яка їжа дня пасує категорії.
export const CAT_MEAL = { breakfast: 'breakfast', soup: 'lunch', main: 'dinner', salad: 'lunch', snack: 'snack', dessert: 'snack' };
export function mealFor(r, byTime) {
  if (r.cat === 'breakfast' || r.cat === 'snack' || r.cat === 'dessert') return CAT_MEAL[r.cat];
  return byTime === 'lunch' || byTime === 'dinner' ? byTime : CAT_MEAL[r.cat] || 'lunch';
}

function parseIngs(s) {
  return s.split(';').map(part => {
    const i = part.lastIndexOf(':');
    const name = part.slice(0, i).trim();
    return { fid: 'b:' + name, name, g: Number(part.slice(i + 1)) };
  });
}

const BUILTIN = RECIPES.map(([name, cat, min, srv, ings, steps, extra]) => ({
  id: 'r:' + name, src: 'builtin', name, cat, min, srv,
  ings: parseIngs(ings), steps: steps.split('|'), extra: extra || '',
}));

export function myRecipes() { return store.get('myRecipes', {}); }
export function all() {
  const mine = Object.values(myRecipes()).sort((a, b) => a.name.localeCompare(b.name, 'uk'));
  return [...mine, ...BUILTIN];
}
export function byId(id) {
  if (!id) return null;
  if (id.startsWith('u:')) return myRecipes()[id] || null;
  return BUILTIN.find(r => r.id === id) || null;
}

export function saveMy(r) {
  const allMy = { ...myRecipes() };
  if (!r.id) r.id = 'u:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  r.src = 'my';
  allMy[r.id] = r;
  store.set('myRecipes', allMy);
  return r;
}
export function deleteMy(id) {
  const allMy = { ...myRecipes() };
  delete allMy[id];
  store.set('myRecipes', allMy);
}

// Продукт інгредієнта: з бази, свій або збережений знімок.
export function ingFood(ing) { return foods.findById(ing.fid) || ing.food || null; }

// Калорійність: усього, на порцію і на 100 г.
const cache = new Map();
export function nutrition(r) {
  const key = r.id + '|' + (r.t || 0);
  if (cache.has(key)) return cache.get(key);
  const t = { kcal: 0, p: 0, f: 0, c: 0, g: 0 };
  for (const ing of r.ings) {
    const f = ingFood(ing);
    if (!f || !(ing.g > 0)) continue;
    const n = foods.calc(f, ing.g);
    t.kcal += f.kcal * ing.g / 100; t.p += n.p; t.f += n.f; t.c += n.c; t.g += ing.g;
  }
  const srv = r.srv || 1;
  const res = {
    total: t,
    per: { kcal: Math.round(t.kcal / srv), p: foods.round1(t.p / srv), f: foods.round1(t.f / srv), c: foods.round1(t.c / srv), g: Math.round(t.g / srv) },
  };
  cache.set(key, res);
  return res;
}

// Рецепт як «продукт» для щоденника: значення на 100 г + порція.
export function asFood(r) {
  const n = nutrition(r);
  const g = n.total.g || 1;
  const k = 100 / g;
  return {
    id: r.id, src: 'recipe', name: r.name,
    kcal: foods.round1(n.total.kcal * k), p: foods.round1(n.total.p * k), f: foods.round1(n.total.f * k), c: foods.round1(n.total.c * k),
    serving: Math.max(1, n.per.g),
  };
}

// ---------- Що є вдома ----------
// Схожі продукти зводимо до одного пункту: «Молоко 2,5%» і «Молоко 1%» → «Молоко».
const KEY_MAP = {
  'Яйце куряче': 'Яйця', 'Яйце варене': 'Яйця',
  'Олія соняшникова': 'Олія', 'Олія оливкова': 'Олія',
  'Спагеті цільнозернові сухі': 'Макарони', 'Макарони сухі': 'Макарони',
  'Йогурт грецький 2%': 'Грецький йогурт', 'Йогурт грецький 0%': 'Грецький йогурт',
  'Майонез легкий 30%': 'Майонез', 'Майонез 67%': 'Майонез',
  'Картопля сира': 'Картопля', 'Картопля варена': 'Картопля',
  'Буряк сирий': 'Буряк', 'Буряк варений': 'Буряк',
  'Куряче філе сире': 'Куряче філе', 'Куряче філе варене': 'Куряче філе',
  'Індичка, філе сире': 'Індичка (філе)',
  'Сир твердий (гауда)': 'Сир твердий', 'Сир твердий легкий 17%': 'Сир твердий',
  'Масло вершкове 82%': 'Масло вершкове',
  'Рис білий сухий': 'Рис', 'Рис білий варений': 'Рис',
  'Лосось сирий': 'Лосось', 'Свинина пісна (вирізка)': 'Свинина',
  'Яловичина пісна сира': 'Яловичина', 'Фарш домашній (свинина + яловичина)': 'Фарш свино-яловичий', 'Ковбаса варена': 'Ковбаса варена',
  'Куряче стегно без шкіри сире': 'Курячі стегна', 'Курячі гомілки сирі': 'Курячі гомілки',
  'Тунець консервований у власному соку': 'Тунець консервований',
};
export function pantryKey(name) {
  if (KEY_MAP[name]) return KEY_MAP[name];
  return name
    .replace(/\s\d+(,\d+)?%$/, '')
    .replace(/\s(сирий|сира|сире|сирі|сухий|суха|сухе|варений|варена|варене|варені)$/, '')
    .trim();
}
export function recipeKeys(r) { return [...new Set(r.ings.map(i => pantryKey(i.name)))]; }

export function pantry() { return store.get('pantry', {}); }
export function hasKey(k) { return !!pantry()[k]; }
export function togglePantry(k) {
  const p = { ...pantry() };
  if (p[k]) delete p[k]; else p[k] = 1;
  store.set('pantry', p);
  return !!p[k];
}
export function addPantry(keys) {
  const p = { ...pantry() };
  keys.forEach(k => { p[k] = 1; });
  store.set('pantry', p);
}
export function clearPantry() { store.set('pantry', {}); }

// Усі пункти для списку «що є вдома» (з усіх рецептів), за алфавітом.
export function allPantryKeys() {
  const s = new Set();
  for (const r of all()) for (const k of recipeKeys(r)) s.add(k);
  return [...s].sort((a, b) => a.localeCompare(b, 'uk'));
}

export function missing(r, p = pantry()) { return recipeKeys(r).filter(k => !p[k]); }

// Підбір: рецепти, де бракує не більше maxMissing продуктів.
export function suggest(list, maxMissing = 2) {
  const p = pantry();
  return list
    .map(r => ({ r, miss: missing(r, p), total: recipeKeys(r).length }))
    .filter(x => x.miss.length <= maxMissing && x.total - x.miss.length > 0)
    .sort((a, b) => a.miss.length - b.miss.length || (b.total - b.miss.length) - (a.total - a.miss.length));
}

export function search(list, q) {
  const n = foods.norm(q);
  if (!n) return list;
  const tokens = n.split(' ');
  return list.filter(r => {
    const hay = foods.norm(r.name + ' ' + r.ings.map(i => i.name).join(' '));
    return tokens.every(t => hay.includes(t));
  });
}
