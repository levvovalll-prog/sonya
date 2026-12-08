import * as store from './store.js';
import * as foods from './foods.js';
import * as off from './off.js';
import { startScanner, decodeImageFile } from './scanner.js';
import * as cloud from './cloud.js';
import * as recipes from './recipes.js';
import * as plan from './plan.js';

export const APP_VERSION = '1.6';

// ---------- Налаштування за замовчуванням ----------
const DEFAULT_SETTINGS = {
  name: 'Сонечко',
  goal: { kcal: 1850, p: 120, f: 60, c: 210 },
  water: { goal: 2000, unit: 'ml', step: 250 },
  profile: null,
};

const MEALS = [
  { key: 'breakfast', title: 'Сніданок', to: 'сніданку' },
  { key: 'lunch', title: 'Обід', to: 'обіду' },
  { key: 'dinner', title: 'Вечеря', to: 'вечері' },
  { key: 'snack', title: 'Перекуси', to: 'перекусів' },
];
const mealOf = k => MEALS.find(m => m.key === k) || MEALS[0];

const MONTHS = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
const WEEKDAYS = ['Неділя', 'Понеділок', 'Вівторок', 'Середа', 'Четвер', 'Пʼятниця', 'Субота'];

const ICON = {
  gear: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
  back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  prev: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  scan: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 9v6M11 9v6M14 9v6M17 9v6"/></svg>',
  plus: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  drop: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>',
  heart: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  heartFull: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  home: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
  bowl: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M12 7c0-2 1-3 3-4"/></svg>',
  cal: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
  chart: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18l5-6 4 3 7-8"/></svg>',
  close: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  repeat: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/></svg>',
  camera: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  share: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
};

// ---------- Допоміжне ----------
const $ = (sel, root = document) => root.querySelector(sel);
const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const fmt = x => String(foods.round1(x)).replace('.', ',');
const parseNum = s => { const n = parseFloat(String(s).replace(',', '.').replace(/\s/g, '')); return Number.isFinite(n) ? n : 0; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function dateKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function keyToDate(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
function shiftKey(k, days) { const d = keyToDate(k); d.setDate(d.getDate() + days); return dateKey(d); }
function dayLabel(k) {
  const today = dateKey();
  if (k === today) return 'Сьогодні';
  if (k === shiftKey(today, -1)) return 'Вчора';
  if (k === shiftKey(today, 1)) return 'Завтра';
  const d = keyToDate(k);
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}
function fullDate(k) {
  const d = keyToDate(k);
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}
function greeting() {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return 'Доброго ранку';
  if (h >= 11 && h < 17) return 'Гарного дня';
  if (h >= 17 && h < 23) return 'Доброго вечора';
  return 'Привіт';
}
function mealByTime() {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return 'breakfast';
  if (h >= 11 && h < 16) return 'lunch';
  if (h >= 16 && h < 21) return 'dinner';
  return 'snack';
}

function settings() {
  const s = store.get('settings', null);
  return s ? { ...DEFAULT_SETTINGS, ...s, goal: { ...DEFAULT_SETTINGS.goal, ...s.goal }, water: { ...DEFAULT_SETTINGS.water, ...s.water } } : DEFAULT_SETTINGS;
}
function saveSettings(patch) { store.set('settings', { ...settings(), ...patch }); }

function getDay(k) { return store.get('day:' + k, { entries: [], water: 0 }); }
function saveDay(k, day) { store.set('day:' + k, day); }

function totals(entries) {
  return entries.reduce((t, e) => ({ kcal: t.kcal + e.kcal, p: t.p + e.p, f: t.f + e.f, c: t.c + e.c }), { kcal: 0, p: 0, f: 0, c: 0 });
}

function qtyLabel(e) {
  const food = e.food || {};
  const u = foods.unitsFor(food).find(x => x.key === e.unit);
  if (!u || e.unit === 'g') return `${fmt(e.qty)} ${food.l ? 'мл' : 'г'}`;
  return `${fmt(e.qty)} ${u.label}`;
}

function waterText(ml, unit) {
  return unit === 'l' ? `${fmt(ml / 1000)} л` : `${Math.round(ml)} мл`;
}

// ---------- Стан ----------
const state = {
  date: dateKey(),
  addTab: 'freq',
  query: '',
  offFor: '',
  offStatus: '',
  offResults: [],
  sheet: null,
  stopScan: null,
  expanded: {},
};

// ---------- Тост ----------
let toastTimer = null;
function toast(text, undo) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(text)}</span>${undo ? '<button data-act="undo">Скасувати</button>' : ''}`;
  t.classList.add('show');
  toast.undo = undo || null;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), undo ? 4500 : 2500);
}

// ---------- Записи ----------
function addEntry(food, qty, unit, meal, date = state.date) {
  const u = foods.unitsFor(food).find(x => x.key === unit) || foods.unitsFor(food)[0];
  const grams = qty * u.grams;
  const n = foods.calc(food, grams);
  const entry = { id: uid(), meal, qty, unit: u.key, grams, ...n, food: foods.snapshot(food), t: Date.now() };
  const day = getDay(date);
  saveDay(date, { ...day, entries: [...day.entries, entry] });
  foods.noteUsage(food, qty, u.key);
  if (food.src === 'off') foods.rememberFood(food);
  return entry;
}
function removeEntry(id, date = state.date) {
  const day = getDay(date);
  saveDay(date, { ...day, entries: day.entries.filter(e => e.id !== id) });
}
function updateEntry(id, patch, date = state.date) {
  const day = getDay(date);
  saveDay(date, { ...day, entries: day.entries.map(e => e.id === id ? { ...e, ...patch } : e) });
}

function quickAdd(food, meal) {
  const last = foods.lastUsage(food.id);
  const { qty, unit } = last ? { qty: last.qty, unit: last.unit } : foods.defaultQty(food);
  const entry = addEntry(food, qty, unit, meal);
  const date = state.date;
  toast(`Додано: ${food.name} · ${entry.kcal} ккал`, () => { removeEntry(entry.id, date); render(); });
}

// ---------- Екрани ----------
function ring(eaten, goal) {
  const C = 414.69;
  const ratio = goal > 0 ? Math.min(eaten / goal, 1) : 0;
  const over = eaten > goal;
  return `<svg width="140" height="140" viewBox="0 0 160 160" role="img" aria-label="З'їдено ${Math.round(eaten)} з ${goal} ккал">
    <circle cx="80" cy="80" r="66" fill="none" stroke="#FFE6DA" stroke-width="16"/>
    ${ratio > 0 ? '' : '<!--'}<circle cx="80" cy="80" r="66" fill="none" stroke="${over ? '#C9779A' : 'var(--accent)'}" stroke-width="16" stroke-linecap="round"
      stroke-dasharray="${(ratio * C).toFixed(1)} ${C}" transform="rotate(-90 80 80)" class="ring-bar"/>${ratio > 0 ? '' : '-->'}
  </svg>`;
}

function macroBar(label, val, goal, color, bg) {
  const pct = goal > 0 ? Math.min(100, (val / goal) * 100) : 0;
  return `<div class="macro">
    <div class="macro-name">${label}</div>
    <div class="bar" style="background:${bg}"><div style="width:${pct}%;background:${color}"></div></div>
    <div class="muted small">${fmt(val)} / ${Math.round(goal)} г</div>
  </div>`;
}

function backupNag() {
  const DAY = 1000 * 60 * 60 * 24;
  if (cloud.status.email) return false; // дані й так у хмарі
  const last = Math.max(store.get('lastBackup', 0), store.get('backupNag', 0));
  const hasData = store.keys().filter(k => k.startsWith('day:')).length >= 5;
  if (!hasData) return false;
  if (!store.get('firstSeen', 0)) store.set('firstSeen', Date.now());
  return Date.now() - Math.max(last, store.get('firstSeen', 0)) > 14 * DAY;
}

function isStandalone() {
  return window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
}

function viewToday() {
  const s = settings();
  const day = getDay(state.date);
  const t = totals(day.entries);
  const left = Math.round(s.goal.kcal - t.kcal);
  const isToday = state.date === dateKey();
  const showInstall = !isStandalone() && !store.get('hideInstall', false) && /iphone|ipad|ipod/i.test(navigator.userAgent);

  const meals = MEALS.map(m => {
    const list = day.entries.filter(e => e.meal === m.key);
    const kcal = Math.round(totals(list).kcal);
    const items = list.map(e => `
      <button class="entry" data-act="edit-entry" data-id="${e.id}">
        <span class="entry-name">${esc(e.food.name)}</span>
        <span class="entry-meta">${qtyLabel(e)} · ${e.kcal} ккал</span>
      </button>`).join('');
    return `<section class="card meal">
      <div class="meal-head">
        <div class="meal-title-wrap">
          <h2 class="meal-title">${m.title}${kcal ? ` <span class="muted">· ${kcal} ккал</span>` : ''}</h2>
          ${list.length ? '' : '<div class="muted small">Ще нічого не додано</div>'}
        </div>
        <a class="round-btn accent" href="#/add/${m.key}" aria-label="Додати до ${m.to}">${ICON.plus}</a>
      </div>
      ${items ? `<div class="entries">${items}</div>` : ''}
    </section>`;
  }).join('');

  return `
  <main class="screen with-tabs">
    <header class="top">
      <div>
        <div class="day-nav">
          <button class="icon-btn small-btn" data-act="day" data-d="-1" aria-label="Попередній день">${ICON.prev}</button>
          <button class="day-label" data-act="today">${isToday ? fullDate(state.date) : dayLabel(state.date)}</button>
          <button class="icon-btn small-btn" data-act="day" data-d="1" aria-label="Наступний день">${ICON.next}</button>
        </div>
        <h1>${isToday ? `${greeting()}, ${esc(s.name)}` : 'Щоденник'}</h1>
      </div>
      <a class="icon-btn" href="#/settings" aria-label="Налаштування">${ICON.gear}</a>
    </header>

    ${showInstall ? `<div class="card hint">
      <div><b>Додай мене на головний екран</b><br><span class="small">Натисни ${ICON.share} «Поділитися» внизу Safari → «На початковий екран».</span></div>
      <button class="icon-btn" data-act="hide-install" aria-label="Сховати">${ICON.close}</button>
    </div>` : ''}

    ${backupNag() ? `<div class="card hint">
      <div><b>Час зберегти копію даних</b><br><span class="small">Щоб нічого не загубилось при зміні телефона.</span></div>
      <div class="hint-btns"><button class="pill-btn accent-bg" data-act="export">Зберегти</button><button class="text-btn small" data-act="backup-later">Пізніше</button></div>
    </div>` : ''}

    <section class="card summary">
      <div class="summary-top">
        <div class="ring">
          ${ring(t.kcal, s.goal.kcal)}
          <div class="ring-center">
            <div class="ring-num">${Math.abs(left)}</div>
            <div class="muted small b">${left >= 0 ? 'лишилось' : 'понад ціль'}</div>
          </div>
        </div>
        <div class="summary-nums">
          <div><div class="muted small b">З'їдено</div><div class="big">${Math.round(t.kcal)} <span class="muted unit">ккал</span></div></div>
          <a href="#/settings" class="goal-link"><div class="muted small b">Ціль</div><div class="big">${s.goal.kcal} <span class="muted unit">ккал</span></div></a>
        </div>
      </div>
      <div class="macros">
        ${macroBar('Білки', t.p, s.goal.p, '#D9705A', '#FBE7E1')}
        ${macroBar('Жири', t.f, s.goal.f, '#E9A93A', '#FCEFD6')}
        ${macroBar('Вуглеводи', t.c, s.goal.c, '#C9779A', '#F7E3EC')}
      </div>
    </section>

    <section class="card water">
      <button class="water-main" data-act="water-sheet">
        <span class="water-icon">${ICON.drop}</span>
        <span><span class="b">Вода</span><br><span class="muted small b">${waterText(day.water || 0, s.water.unit)} з ${waterText(s.water.goal, s.water.unit)}</span></span>
      </button>
      <button class="pill-btn water-btn" data-act="water-add">+ ${waterText(s.water.step, s.water.unit)}</button>
    </section>

    ${meals}
  </main>
  ${tabBar('today')}`;
}

function tabBar(active) {
  const tab = (key, href, icon, label) => `<a href="${href}" class="tab ${active === key ? 'active' : ''}">${icon}<span>${label}</span></a>`;
  return `<nav class="tabbar">
    ${tab('today', '#/', ICON.home, 'Сьогодні')}
    ${tab('recipes', '#/recipes', ICON.bowl, 'Рецепти')}
    <a href="#/scan/${mealByTime()}" class="tab-scan" aria-label="Сканувати штрих-код"><span>${ICON.scan}</span></a>
    ${tab('plan', '#/plan', ICON.cal, 'План')}
    ${tab('weight', '#/weight', ICON.chart, 'Вага')}
  </nav>`;
}

function foodRow(food, meal, extra = '') {
  const per = food.l ? '100 мл' : '100 г';
  const brand = food.brand ? `${esc(food.brand)} · ` : '';
  return `<div class="row">
    <button class="row-main" data-act="open-food" data-fid="${esc(food.id)}">
      <span class="row-name">${esc(food.name)}</span>
      <span class="muted small b">${extra || `${brand}${fmt(food.kcal)} ккал на ${per}`}</span>
    </button>
    <button class="round-btn soft" data-act="quick-add" data-fid="${esc(food.id)}" aria-label="Додати одним натиском">${ICON.plus}</button>
  </div>`;
}

// Тимчасове сховище продуктів, показаних на екрані (щоб знайти за id при натисканні).
const shown = new Map();
function remember(list) { list.forEach(f => shown.set(f.id, f)); return list; }
function foodFromId(id) { return shown.get(id) || foods.findById(id); }

function viewAdd(meal) {
  const m = mealOf(meal);
  return `
  <main class="screen">
    <header class="top-bar">
      <a class="icon-btn" href="#/" aria-label="Назад">${ICON.back}</a>
      <h1>Додати до ${m.to}</h1>
    </header>
    <label class="search">
      ${ICON.search}
      <input id="q" type="search" placeholder="Пошук: сир, гречка, банан…" value="${esc(state.query)}" autocomplete="off" enterkeyhint="search" aria-label="Пошук продукту">
      ${state.query ? `<button class="icon-btn tiny" data-act="clear-q" aria-label="Очистити">${ICON.close}</button>` : ''}
    </label>
    <div id="add-body">${addBody(meal)}</div>
  </main>`;
}

function addBody(meal) {
  if (state.query.trim()) return searchResults(meal);
  const yesterday = getDay(shiftKey(state.date, -1)).entries.filter(e => e.meal === meal);
  const tabs = [['freq', 'Часто їм'], ['fav', 'Улюблене'], ['my', 'Мої продукти']];
  let list = [];
  let empty = '';
  if (state.addTab === 'freq') {
    list = remember(foods.frequent().map(x => foods.findById(x.food.id) || x.food));
    empty = 'Тут зʼявляться продукти, які ти додаєш найчастіше.';
  } else if (state.addTab === 'fav') {
    list = remember(Object.values(foods.favs()).map(f => foods.findById(f.id) || f));
    empty = 'Натисни сердечко біля продукту, і він буде тут.';
  } else {
    list = remember(Object.values(foods.myFoods()).sort((a, b) => a.name.localeCompare(b.name, 'uk')));
    empty = 'Тут будуть продукти, які ти додаси сама.';
  }
  const rows = list.map(f => {
    const last = foods.lastUsage(f.id);
    let extra = '';
    if (last) {
      const u = foods.unitsFor(f).find(x => x.key === last.unit) || foods.unitsFor(f)[0];
      extra = `${fmt(last.qty)} ${u.label} · ${foods.calc(f, last.qty * u.grams).kcal} ккал`;
    }
    return foodRow(f, meal, extra);
  }).join('');
  return `
    <div class="big-btns">
      <a class="big-btn accent" href="#/scan/${meal}">${ICON.scan}<span>Сканувати</span></a>
      <a class="big-btn" href="#/food/new?meal=${meal}">${ICON.plus}<span>Свій продукт</span></a>
    </div>
    ${yesterday.length ? `<button class="repeat-btn" data-act="repeat" data-meal="${meal}">${ICON.repeat} Повторити як учора · ${Math.round(totals(yesterday).kcal)} ккал</button>` : ''}
    <div class="chips" role="tablist">
      ${tabs.map(([k, l]) => `<button role="tab" aria-selected="${state.addTab === k}" class="chip ${state.addTab === k ? 'on' : ''}" data-act="add-tab" data-tab="${k}">${l}</button>`).join('')}
    </div>
    <div class="list">${rows || `<div class="empty">${empty}</div>`}</div>`;
}

function searchResults(meal) {
  const q = state.query.trim();
  const local = remember(foods.searchLocal(q));
  let offHtml = '';
  if (state.offFor === q) {
    if (state.offStatus === 'loading') offHtml = '<div class="empty">Шукаю в Open Food Facts…</div>';
    else if (state.offStatus === 'error') offHtml = `<div class="empty">Не вдалося зʼєднатися з інтернет-базою. <button class="link" data-act="search-off">Спробувати ще</button></div>`;
    else if (state.offStatus === 'done') {
      const ids = new Set(local.map(f => f.id));
      const list = remember(state.offResults.filter(f => !ids.has(f.id)));
      offHtml = list.length ? list.map(f => foodRow(f, meal)).join('') : '<div class="empty">В інтернет-базі нічого не знайшлося.</div>';
    }
  } else if (q.length >= 2) {
    offHtml = `<button class="repeat-btn" data-act="search-off">${ICON.search} Шукати в інтернет-базі</button>`;
  }
  return `
    <div class="list">
      ${local.map(f => foodRow(f, meal)).join('') || '<div class="empty">У моїй базі такого немає.</div>'}
    </div>
    <h3 class="section-title">З інтернет-бази (Open Food Facts)</h3>
    <div class="list" id="off-list">${offHtml}</div>
    <a class="repeat-btn" href="#/food/new?meal=${meal}&name=${encodeURIComponent(q)}">${ICON.plus} Немає потрібного? Додати свій продукт</a>`;
}

let offTimer = null;
function scheduleOffSearch() {
  clearTimeout(offTimer);
  const q = state.query.trim();
  if (q.length < 3 || !navigator.onLine) return;
  offTimer = setTimeout(() => runOffSearch(q), 900);
}
async function runOffSearch(q) {
  state.offFor = q; state.offStatus = 'loading'; state.offResults = [];
  refreshAddBody();
  try {
    const res = await off.search(q);
    if (state.offFor !== q) return;
    state.offResults = res; state.offStatus = 'done';
  } catch (e) {
    if (state.offFor !== q) return;
    state.offStatus = 'error';
  }
  refreshAddBody();
}
function refreshAddBody() {
  const body = $('#add-body');
  const meal = currentRoute().arg;
  if (body) body.innerHTML = addBody(meal);
}

// ---------- Сканер ----------
function viewScan(meal) {
  return `
  <main class="scan">
    <video id="video" playsinline muted autoplay></video>
    <div class="scan-frame"></div>
    <div class="scan-top">
      <a class="icon-btn dark" href="#/add/${meal}" aria-label="Закрити">${ICON.close}</a>
      <div class="scan-status" id="scan-status" role="status">Вмикаю камеру…</div>
    </div>
    <div class="scan-tip">Тримай телефон на відстані 15–25 см, щоб штрих-код був чітким</div>
    <form class="scan-bottom" data-form="manual-code">
      <div class="scan-actions">
        <label class="pill-btn soft-pill" data-act="photo-start">${ICON.camera}<span>Сфотографувати штрих-код</span><input type="file" accept="image/*" capture="environment" data-act-change="photo" hidden></label>
        <button class="pill-btn soft-pill" type="button" data-act="scan-retry" aria-label="Перезапустити камеру">${ICON.repeat}</button>
      </div>
      <label class="small b" for="code">Або введи цифри з-під штрих-коду</label>
      <div class="scan-input">
        <input id="code" inputmode="numeric" pattern="[0-9]*" placeholder="4820000000000" autocomplete="off">
        <button class="pill-btn accent-bg" type="submit">Знайти</button>
      </div>
    </form>
  </main>`;
}

async function initScan(meal) {
  const status = $('#scan-status');
  try {
    state.stopScan = await startScanner($('#video'), code => handleCode(code, meal));
    if (status) status.textContent = 'Наведи камеру на штрих-код';
    const myStop = state.stopScan;
    setTimeout(() => {
      const st = $('#scan-status');
      if (st && state.stopScan === myStop && currentRoute().name === 'scan') {
        st.textContent = 'Не виходить? Відсунь телефон трохи далі, тримай рівно або натисни «Сфотографувати».';
      }
    }, 9000);
  } catch (e) {
    const name = e && e.name ? e.name : 'Error';
    if (status) status.textContent = name === 'NotAllowedError'
      ? 'Немає дозволу на камеру. Натисни ↻ і дозволь доступ, або сфотографуй штрих-код.'
      : `Живе відео не вмикається (${name}). Сфотографуй штрих-код або введи цифри.`;
  }
}

async function scanPhoto(file, meal) {
  const status = $('#scan-status');
  if (status) status.textContent = 'Розпізнаю фото…';
  try {
    const code = await decodeImageFile(file);
    if (code) return handleCode(code, meal);
    if (status) status.textContent = 'Не вдалося прочитати штрих-код. Сфотографуй рівно і чіткіше або введи цифри.';
  } catch (e) {
    if (status) status.textContent = 'Не вдалося відкрити фото. Спробуй ще раз.';
  }
}

function stopScan() {
  if (state.stopScan) { state.stopScan(); state.stopScan = null; }
}

async function handleCode(code, meal) {
  code = code.trim();
  if (!code) return;
  if (navigator.vibrate) navigator.vibrate(60);
  const status = $('#scan-status');
  const local = foods.findByBarcode(code);
  if (local) return openFoundFood(local, meal);
  if (!navigator.onLine) {
    if (status) status.textContent = 'Немає інтернету, а в збережених цього коду немає.';
    return;
  }
  if (status) status.textContent = 'Шукаю продукт…';
  try {
    const food = await off.byBarcode(code);
    if (food && food.kcal != null) {
      foods.rememberFood(food);
      return openFoundFood(food, meal);
    }
    const name = food ? food.name : '';
    location.hash = `#/food/new?meal=${meal}&barcode=${encodeURIComponent(code)}${name ? '&name=' + encodeURIComponent(name) : ''}&missing=1`;
  } catch (e) {
    if (status) status.textContent = 'Не вдалося зʼєднатися з базою. Спробуй ще раз.';
  }
}

function openFoundFood(food, meal) {
  stopScan();
  location.hash = `#/add/${meal}`;
  setTimeout(() => openSheet({ food, meal }), 50);
}

// ---------- Свій продукт ----------
function viewFoodForm(params, editId) {
  const f = editId ? foods.findById(editId) : null;
  const meal = params.get('meal') || '';
  const num = k => f && f[k] != null ? fmt(f[k]) : '';
  let vals = {
    name: f ? f.name : (params.get('name') || ''),
    brand: f ? f.brand || '' : '',
    l: f && f.l ? '1' : '0',
    kcal: num('kcal'), p: num('p'), f: num('f'), c: num('c'), pc: num('pc'),
    barcode: f ? (f.barcode || '') : (params.get('barcode') || ''),
  };
  // Незбережена чернетка (якщо випадково вийшла або закрила застосунок)
  const draft = store.get('foodDraft', null);
  let restored = false;
  if (draft && (draft.editId || '') === (editId || '') && draft.values &&
      (!params.get('barcode') || !draft.values.barcode || draft.values.barcode === params.get('barcode'))) {
    vals = { ...vals, ...draft.values };
    restored = true;
  }
  state.formDirty = restored;
  state.formBack = meal ? '#/add/' + meal : (f ? '#/add/' + mealByTime() : '#/');
  const v = k => esc(vals[k] ?? '');
  return `
  <main class="screen">
    <header class="top-bar">
      <button class="icon-btn" data-act="food-back" aria-label="Назад">${ICON.back}</button>
      <h1>${f ? 'Редагувати продукт' : 'Свій продукт'}</h1>
    </header>
    ${restored ? `<div class="card hint"><div><b>Нічого не загубилось</b> 💛<br><span class="small">Можна продовжити з того ж місця.</span></div><button class="pill-btn soft-pill" data-act="draft-clear">Почати заново</button></div>` : ''}
    ${params.get('missing') ? `<div class="card hint"><div>${params.get('name') ? 'Продукт знайшовся, але без калорійності.' : 'Цього продукту ще немає в базі.'} Додай його один раз з етикетки, і наступного разу він знайдеться сам.</div></div>` : ''}
    <form class="card form" data-form="food" data-edit="${esc(editId || '')}" data-meal="${esc(meal)}">
      <label>Назва<input name="name" required value="${v('name')}" placeholder="Напр.: Сирок «Ніжний»"></label>
      <label><span>Бренд <span class="muted">(необовʼязково)</span></span><input name="brand" value="${v('brand')}"></label>
      <div class="field-label">Значення на</div>
      <div class="chips">
        <label class="chip-radio"><input type="radio" name="l" value="0" ${vals.l === '1' ? '' : 'checked'}><span>100 г</span></label>
        <label class="chip-radio"><input type="radio" name="l" value="1" ${vals.l === '1' ? 'checked' : ''}><span>100 мл</span></label>
      </div>
      <div class="grid2">
        <label>Калорії, ккал<input name="kcal" inputmode="decimal" required value="${v('kcal')}" placeholder="0"></label>
        <label>Білки, г<input name="p" inputmode="decimal" value="${v('p')}" placeholder="0"></label>
        <label>Жири, г<input name="f" inputmode="decimal" value="${v('f')}" placeholder="0"></label>
        <label>Вуглеводи, г<input name="c" inputmode="decimal" value="${v('c')}" placeholder="0"></label>
      </div>
      <label><span>Вага 1 штуки, г <span class="muted">(якщо рахуєш штуками)</span></span><input name="pc" inputmode="decimal" value="${v('pc')}" placeholder="напр. 45"></label>
      <label><span>Штрих-код <span class="muted">(необовʼязково)</span></span><input name="barcode" inputmode="numeric" value="${v('barcode')}"></label>
      <button class="main-btn" type="submit">Зберегти</button>
      ${f ? `<button class="text-btn danger" type="button" data-act="delete-food" data-fid="${esc(f.id)}">Видалити продукт</button>` : ''}
    </form>
  </main>`;
}

function submitFood(form) {
  const d = new FormData(form);
  const name = String(d.get('name') || '').trim();
  if (!name) return toast('Введи назву');
  const editId = form.dataset.edit;
  const old = editId ? foods.findById(editId) : null;
  const food = {
    ...(old || {}),
    id: editId || undefined,
    name,
    brand: String(d.get('brand') || '').trim() || undefined,
    kcal: Math.round(parseNum(d.get('kcal'))),
    p: foods.round1(parseNum(d.get('p'))),
    f: foods.round1(parseNum(d.get('f'))),
    c: foods.round1(parseNum(d.get('c'))),
    l: d.get('l') === '1' ? 1 : undefined,
    pc: parseNum(d.get('pc')) || undefined,
    barcode: String(d.get('barcode') || '').trim() || undefined,
  };
  Object.keys(food).forEach(k => food[k] === undefined && delete food[k]);
  const saved = foods.saveMyFood(food);
  store.del('foodDraft');
  state.formDirty = false;
  const meal = form.dataset.meal;
  toast('Продукт збережено');
  if (meal) {
    location.hash = `#/add/${meal}`;
    setTimeout(() => openSheet({ food: saved, meal }), 50);
  } else {
    location.hash = state.formBack || '#/';
  }
}

function saveFoodDraft(form) {
  const d = new FormData(form);
  const values = {};
  for (const k of ['name', 'brand', 'l', 'kcal', 'p', 'f', 'c', 'pc', 'barcode']) values[k] = String(d.get(k) ?? '');
  store.set('foodDraft', { editId: form.dataset.edit || '', meal: form.dataset.meal || '', values, t: Date.now() });
  state.formDirty = true;
}

function openLeaveConfirm() {
  const root = $('#sheet');
  root.innerHTML = `
    <div class="backdrop" data-act="close-sheet"></div>
    <div class="sheet" role="alertdialog" aria-modal="true" aria-label="Продукт не збережено">
      <div class="handle"></div>
      <h2>Продукт ще не збережено</h2>
      <div class="muted">Зберегти його перед виходом?</div>
      <button class="main-btn" data-act="leave-save">Зберегти продукт</button>
      <button class="main-btn soft-bg" data-act="close-sheet">Продовжити заповнювати</button>
      <button class="text-btn danger" data-act="leave-discard">Вийти без збереження</button>
    </div>`;
  openRoot(root);
}

// ---------- Порція (нижня шторка) ----------
function openSheet({ food, meal, entry }) {
  const d = entry ? { qty: entry.qty, unit: entry.unit } : (() => {
    const last = foods.lastUsage(food.id);
    return last ? { qty: last.qty, unit: last.unit } : foods.defaultQty(food);
  })();
  if (!foods.unitsFor(food).some(u => u.key === d.unit)) Object.assign(d, foods.defaultQty(food));
  state.sheet = { food, meal: entry ? entry.meal : meal, entryId: entry ? entry.id : null, qty: d.qty, unit: d.unit };
  renderSheet();
}

function sheetGrams() {
  const s = state.sheet;
  const u = foods.unitsFor(s.food).find(x => x.key === s.unit);
  return s.qty * (u ? u.grams : 1);
}

function renderSheet() {
  const root = $('#sheet');
  const s = state.sheet;
  if (!s) { root.innerHTML = ''; root.classList.remove('open', 'anim'); return; }
  const f = s.food;
  const fav = foods.isFav(f.id);
  const units = foods.unitsFor(f);
  const n = foods.calc(f, sheetGrams());
  root.innerHTML = `
    <div class="backdrop" data-act="close-sheet"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(f.name)}">
      <div class="handle"></div>
      <div class="sheet-head">
        <div>
          <h2>${esc(f.name)}</h2>
          <div class="muted small b">${f.brand ? esc(f.brand) + ' · ' : ''}на 100 ${f.l ? 'мл' : 'г'}: ${fmt(f.kcal)} ккал · Б ${fmt(f.p)} · Ж ${fmt(f.f)} · В ${fmt(f.c)}</div>
        </div>
        <button class="icon-btn" data-act="close-sheet" aria-label="Закрити">${ICON.close}</button>
      </div>
      <div class="stepper">
        <button class="step" data-act="step" data-d="-1" aria-label="Менше">−</button>
        <input id="qty" inputmode="decimal" value="${fmt(s.qty)}" aria-label="Кількість">
        <button class="step" data-act="step" data-d="1" aria-label="Більше">+</button>
      </div>
      <div class="chips units" role="radiogroup" aria-label="Одиниця">
        ${units.map(u => `<button role="radio" aria-checked="${s.unit === u.key}" class="chip ${s.unit === u.key ? 'on' : ''}" data-act="unit" data-unit="${u.key}">${u.label}</button>`).join('')}
      </div>
      ${s.unit !== 'g' ? `<div class="muted small b center" id="grams-hint">≈ ${fmt(sheetGrams())} ${f.l ? 'мл' : 'г'}</div>` : '<div id="grams-hint"></div>'}
      <div class="totals">
        <div><div class="t-num accent-text" id="t-kcal">${n.kcal}</div><div class="muted small b">ккал</div></div>
        <div><div class="t-num" id="t-p">${fmt(n.p)}</div><div class="muted small b">білки, г</div></div>
        <div><div class="t-num" id="t-f">${fmt(n.f)}</div><div class="muted small b">жири, г</div></div>
        <div><div class="t-num" id="t-c">${fmt(n.c)}</div><div class="muted small b">вуглев., г</div></div>
      </div>
      <div class="chips meals-chips">
        ${MEALS.map(m => `<button class="chip small-chip ${s.meal === m.key ? 'on' : ''}" data-act="sheet-meal" data-meal="${m.key}">${m.title}</button>`).join('')}
      </div>
      <div class="sheet-actions">
        <button class="round-btn big soft ${fav ? 'fav-on' : ''}" data-act="fav" aria-label="${fav ? 'Прибрати з улюбленого' : 'В улюблене'}">${fav ? ICON.heartFull : ICON.heart}</button>
        <button class="main-btn grow" data-act="save-sheet">${s.entryId ? 'Зберегти' : `Додати до ${mealOf(s.meal).to}`}</button>
      </div>
      ${s.entryId ? '<button class="text-btn danger" data-act="delete-entry">Видалити запис</button>' : ''}
      ${f.src === 'my' ? `<a class="text-btn" href="#/food/edit/${encodeURIComponent(f.id)}" data-act="close-sheet-link">Редагувати продукт</a>` : ''}
    </div>`;
  openRoot(root);
}

function openRoot(root) {
  root.classList.toggle('anim', !root.classList.contains('open'));
  root.classList.add('open');
}

function updateSheetTotals() {
  const s = state.sheet;
  if (!s) return;
  const n = foods.calc(s.food, sheetGrams());
  $('#t-kcal').textContent = n.kcal;
  $('#t-p').textContent = fmt(n.p);
  $('#t-f').textContent = fmt(n.f);
  $('#t-c').textContent = fmt(n.c);
  const gh = $('#grams-hint');
  if (gh && s.unit !== 'g') gh.textContent = `≈ ${fmt(sheetGrams())} ${s.food.l ? 'мл' : 'г'}`;
}

function closeSheet() { state.sheet = null; renderSheet(); }

function saveSheet() {
  const s = state.sheet;
  if (!s || !(s.qty > 0)) return toast('Вкажи кількість');
  if (s.entryId) {
    const grams = sheetGrams();
    updateEntry(s.entryId, { qty: s.qty, unit: s.unit, grams, meal: s.meal, ...foods.calc(s.food, grams) });
    foods.noteUsage(s.food, s.qty, s.unit);
    closeSheet();
    render();
    toast('Збережено');
  } else {
    const entry = addEntry(s.food, s.qty, s.unit, s.meal);
    const date = state.date;
    closeSheet();
    state.query = '';
    location.hash = '#/';
    render();
    toast(`Додано: ${s.food.name} · ${entry.kcal} ккал`, () => { removeEntry(entry.id, date); render(); });
  }
}

// ---------- Вода ----------
function openWaterSheet() {
  const s = settings();
  const day = getDay(state.date);
  const root = $('#sheet');
  const amounts = [100, 200, 250, 330, 500];
  root.innerHTML = `
    <div class="backdrop" data-act="close-sheet"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Вода">
      <div class="handle"></div>
      <div class="sheet-head"><h2>Вода</h2><button class="icon-btn" data-act="close-sheet" aria-label="Закрити">${ICON.close}</button></div>
      <div class="water-big">${waterText(day.water || 0, s.water.unit)} <span class="muted">з ${waterText(s.water.goal, s.water.unit)}</span></div>
      <div class="water-grid">
        ${amounts.map(a => `<button class="chip" data-act="water-plus" data-ml="${a}">+ ${waterText(a, s.water.unit)}</button>`).join('')}
        <button class="chip" data-act="water-plus" data-ml="-${s.water.step}">− ${waterText(s.water.step, s.water.unit)}</button>
      </div>
      <a class="text-btn" href="#/settings" data-act="close-sheet-link">Налаштувати ціль і одиниці</a>
    </div>`;
  openRoot(root);
}
function addWater(ml) {
  const day = getDay(state.date);
  saveDay(state.date, { ...day, water: Math.max(0, (day.water || 0) + ml) });
}

// ---------- Хмара ----------
function timeText(ts) {
  const d = new Date(ts);
  const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return dateKey(d) === dateKey() ? `сьогодні о ${hm}` : `${d.getDate()} ${MONTHS[d.getMonth()]} о ${hm}`;
}

function cloudCard() {
  const st = cloud.status;
  if (st.email) {
    const line = {
      loading: 'Підключаюсь…',
      syncing: 'Синхронізую…',
      ok: st.lastSync ? `Усе збережено ✓ · ${timeText(st.lastSync)}` : 'Усе збережено ✓',
      offline: 'Немає інтернету — збережу, щойно зʼявиться звʼязок',
      error: 'Не вдалося синхронізувати. Спробуй ще раз трохи пізніше.',
    }[st.state] || '';
    return `
      <h2 class="form-title">Хмарне збереження ☁️</h2>
      <div class="cloud-user"><span class="muted small b">Акаунт</span><br><b>${esc(st.email)}</b></div>
      <div class="muted small b" role="status">${line}</div>
      <div class="muted small">Щоденник, вага, свої продукти й налаштування зберігаються в хмарі. Увійди з тим самим email на новому телефоні — і все зʼявиться.</div>
      <button class="main-btn soft-bg" data-act="cloud-sync">Синхронізувати зараз</button>
      <button class="text-btn danger" data-act="cloud-signout">Вийти з акаунта</button>`;
  }
  const busy = state.cloudBusy;
  return `
    <h2 class="form-title">Хмарне збереження ☁️</h2>
    <div class="muted small">Увійди, щоб дані зберігались у хмарі: тоді нічого не загубиться, навіть якщо зміниш телефон.</div>
    <form class="cloud-form" data-form="cloud">
      <label>Email<input name="email" type="email" autocomplete="username" inputmode="email" autocapitalize="off" required value="${esc(state.cloudEmail || '')}"></label>
      <label>Пароль<input name="password" type="password" autocomplete="current-password" minlength="6" required placeholder="щонайменше 6 символів"></label>
      ${state.cloudMsg ? `<div class="small b cloud-msg">${esc(state.cloudMsg)}</div>` : ''}
      <button class="main-btn" type="submit" name="mode" value="in" ${busy ? 'disabled' : ''}>${busy ? 'Зачекай…' : 'Увійти'}</button>
      <button class="main-btn soft-bg" type="submit" name="mode" value="up" ${busy ? 'disabled' : ''}>Створити акаунт</button>
      <button class="text-btn" type="button" data-act="cloud-reset">Забула пароль?</button>
    </form>`;
}

function refreshCloudCard() {
  const el = $('#cloud-card');
  if (el) el.innerHTML = cloudCard();
}

async function submitCloud(form, mode) {
  const email = form.email.value.trim();
  const password = form.password.value;
  state.cloudEmail = email;
  state.cloudBusy = true; state.cloudMsg = '';
  refreshCloudCard();
  try {
    if (mode === 'up') await cloud.signUp(email, password);
    else await cloud.signIn(email, password);
    state.cloudMsg = '';
    toast(mode === 'up' ? 'Акаунт створено 💛' : 'Вхід виконано 💛');
  } catch (e) {
    state.cloudMsg = cloud.errorText(e);
  }
  state.cloudBusy = false;
  refreshCloudCard();
}

// ---------- Налаштування ----------
function viewSettings() {
  const s = settings();
  const macroKcal = Math.round(s.goal.p * 4 + s.goal.f * 9 + s.goal.c * 4);
  const wUnit = s.water.unit;
  const wv = ml => wUnit === 'l' ? fmt(ml / 1000) : Math.round(ml);
  return `
  <main class="screen">
    <header class="top-bar">
      <a class="icon-btn" href="#/" aria-label="Назад">${ICON.back}</a>
      <h1>Налаштування</h1>
    </header>
    <form class="card form" data-form="settings">
      <label>Як до тебе звертатись<input name="name" value="${esc(s.name)}"></label>
      <h2 class="form-title">Денна ціль</h2>
      <div class="grid2">
        <label>Калорії, ккал<input name="kcal" inputmode="numeric" value="${s.goal.kcal}"></label>
        <label>Білки, г<input name="p" inputmode="numeric" value="${s.goal.p}"></label>
        <label>Жири, г<input name="f" inputmode="numeric" value="${s.goal.f}"></label>
        <label>Вуглеводи, г<input name="c" inputmode="numeric" value="${s.goal.c}"></label>
      </div>
      <div class="muted small">Б/Ж/В у сумі дають ≈ ${macroKcal} ккал.</div>
      <a class="repeat-btn" href="#/goal">Порахувати ціль за вагою, зростом і віком</a>
      <h2 class="form-title">Вода</h2>
      <div class="chips">
        <label class="chip-radio"><input type="radio" name="wunit" value="ml" ${wUnit === 'ml' ? 'checked' : ''}><span>мілілітри</span></label>
        <label class="chip-radio"><input type="radio" name="wunit" value="l" ${wUnit === 'l' ? 'checked' : ''}><span>літри</span></label>
      </div>
      <div class="grid2">
        <label>Ціль на день, ${wUnit === 'l' ? 'л' : 'мл'}<input name="wgoal" inputmode="decimal" value="${wv(s.water.goal)}"></label>
        <label>Кнопка «+», ${wUnit === 'l' ? 'л' : 'мл'}<input name="wstep" inputmode="decimal" value="${wv(s.water.step)}"></label>
      </div>
      <button class="main-btn" type="submit">Зберегти</button>
    </form>

    <section class="card form" id="cloud-card">${cloudCard()}</section>

    <section class="card form">
      <h2 class="form-title">Резервна копія</h2>
      <div class="muted small">${cloud.status.email ? 'Дані вже зберігаються в хмарі, але копія у файл теж не завадить.' : 'Усі дані зберігаються на цьому телефоні. Раз на якийсь час збережи копію у «Файли» або iCloud: так нічого не загубиться навіть при зміні телефона.'}</div>
      <button class="main-btn soft-bg" data-act="export">Зберегти копію у файл</button>
      <label class="main-btn soft-bg file-btn">Відновити з файлу<input type="file" accept="application/json,.json" data-act-change="import" hidden></label>
    </section>
    <p class="muted small center about">Дані про продукти: вбудована база та Open Food Facts (openfoodfacts.org, ODbL).<br>Зроблено з любовʼю для Соні 💛<br>Версія ${APP_VERSION}</p>
  </main>`;
}

function submitSettings(form) {
  const d = new FormData(form);
  const unit = d.get('wunit') === 'l' ? 'l' : 'ml';
  const prev = settings();
  // якщо одиниця змінилась — значення в полях ще в старих одиницях
  const fieldUnit = prev.water.unit;
  const toMl = v => fieldUnit === 'l' ? parseNum(v) * 1000 : parseNum(v);
  saveSettings({
    name: String(d.get('name') || '').trim() || 'Сонечко',
    goal: {
      kcal: Math.round(parseNum(d.get('kcal'))) || prev.goal.kcal,
      p: Math.round(parseNum(d.get('p'))),
      f: Math.round(parseNum(d.get('f'))),
      c: Math.round(parseNum(d.get('c'))),
    },
    water: { unit, goal: Math.round(toMl(d.get('wgoal'))) || 2000, step: Math.round(toMl(d.get('wstep'))) || 250 },
  });
  toast('Збережено');
  render();
}

// ---------- Розрахунок цілі ----------
const ACTIVITY = [
  [1.2, 'Мінімальна', 'сидяча робота, майже без спорту'],
  [1.375, 'Легка', '1–3 тренування на тиждень'],
  [1.55, 'Середня', '3–5 тренувань на тиждень'],
  [1.725, 'Висока', '6–7 тренувань на тиждень'],
  [1.9, 'Дуже висока', 'щоденні інтенсивні тренування або фізична робота'],
];
const TARGETS = [['cut', 'Схуднення', -0.15], ['keep', 'Підтримка', 0], ['gain', 'Набір', 0.1]];

function calcGoal(p) {
  const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'm' ? 5 : -161);
  const tdee = bmr * p.activity;
  const t = TARGETS.find(x => x[0] === p.target) || TARGETS[1];
  const kcal = Math.round(tdee * (1 + t[2]) / 10) * 10;
  const protein = Math.round(p.weight * (p.target === 'cut' ? 2 : 1.8));
  const fat = Math.round(p.weight * 0.9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { kcal, p: protein, f: fat, c: carbs, bmr: Math.round(bmr), tdee: Math.round(tdee) };
}

function viewGoal() {
  const p = settings().profile || { sex: 'f', age: 25, height: 165, weight: 58, activity: 1.55, target: 'keep' };
  const r = calcGoal(p);
  return `
  <main class="screen">
    <header class="top-bar">
      <a class="icon-btn" href="#/settings" aria-label="Назад">${ICON.back}</a>
      <h1>Розрахунок цілі</h1>
    </header>
    <form class="card form" data-form="goal" id="goal-form">
      <div class="chips">
        <label class="chip-radio"><input type="radio" name="sex" value="f" ${p.sex !== 'm' ? 'checked' : ''}><span>Жінка</span></label>
        <label class="chip-radio"><input type="radio" name="sex" value="m" ${p.sex === 'm' ? 'checked' : ''}><span>Чоловік</span></label>
      </div>
      <div class="grid3">
        <label>Вік<input name="age" inputmode="numeric" value="${p.age}"></label>
        <label>Зріст, см<input name="height" inputmode="numeric" value="${p.height}"></label>
        <label>Вага, кг<input name="weight" inputmode="decimal" value="${fmt(p.weight)}"></label>
      </div>
      <div class="field-label">Активність</div>
      <div class="radio-list">
        ${ACTIVITY.map(([v, t, d]) => `<label class="radio-row"><input type="radio" name="activity" value="${v}" ${p.activity === v ? 'checked' : ''}><span><b>${t}</b><br><span class="muted small">${d}</span></span></label>`).join('')}
      </div>
      <div class="field-label">Мета</div>
      <div class="chips">
        ${TARGETS.map(([k, l]) => `<label class="chip-radio"><input type="radio" name="target" value="${k}" ${p.target === k ? 'checked' : ''}><span>${l}</span></label>`).join('')}
      </div>
      <div class="result" id="goal-result">${goalResult(r)}</div>
      <button class="main-btn" type="submit">Зробити це моєю ціллю</button>
      <p class="muted small">Формула Міффліна — Сан Жеора. Білки ${p.target === 'cut' ? '2' : '1,8'} г і жири 0,9 г на кг ваги, решта — вуглеводи. Це орієнтир: цифри завжди можна підправити вручну.</p>
    </form>
  </main>`;
}
function goalResult(r) {
  return `<div class="big accent-text">${r.kcal} ккал</div>
    <div class="muted small b">Б ${r.p} г · Ж ${r.f} г · В ${r.c} г</div>
    <div class="muted small">Обмін у спокої ≈ ${r.bmr} ккал, з активністю ≈ ${r.tdee} ккал</div>`;
}
function readGoalForm(form) {
  const d = new FormData(form);
  return {
    sex: d.get('sex') === 'm' ? 'm' : 'f',
    age: parseNum(d.get('age')) || 25,
    height: parseNum(d.get('height')) || 165,
    weight: parseNum(d.get('weight')) || 58,
    activity: parseFloat(d.get('activity')) || 1.55,
    target: d.get('target') || 'keep',
  };
}

// ---------- Вага ----------
const RANGES = [['week', 'Тиждень', 7], ['month', 'Місяць', 31], ['3m', '3 місяці', 92], ['year', 'Рік', 366], ['all', 'Усе', 0]];

function weights() { return store.get('weights', {}); }
function weightList() {
  return Object.entries(weights()).map(([d, kg]) => ({ d, kg })).sort((a, b) => a.d < b.d ? -1 : 1);
}
function kgText(x) { return `${fmt(x)} кг`; }
function shortDate(k) { const d = keyToDate(k); return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`; }

function weightChart(points, goal) {
  const W = Math.min(window.innerWidth - 32, 488) - 32;
  const H = 210, padL = 40, padR = 12, padT = 14, padB = 28;
  if (!points.length) return `<div class="empty">Тут зʼявиться графік, щойно ти запишеш вагу.</div>`;
  const t0 = keyToDate(points[0].d).getTime();
  const t1 = keyToDate(points[points.length - 1].d).getTime();
  const span = Math.max(t1 - t0, 1000 * 60 * 60 * 24);
  let lo = Math.min(...points.map(p => p.kg)), hi = Math.max(...points.map(p => p.kg));
  if (goal) { lo = Math.min(lo, goal); hi = Math.max(hi, goal); }
  const pad = Math.max(0.5, (hi - lo) * 0.15);
  lo = Math.floor((lo - pad) * 2) / 2; hi = Math.ceil((hi + pad) * 2) / 2;
  const x = t => padL + (points.length === 1 ? (W - padL - padR) / 2 : ((t - t0) / span) * (W - padL - padR));
  const y = v => padT + (1 - (v - lo) / (hi - lo)) * (H - padT - padB);
  const step = [0.5, 1, 2, 5, 10].find(s => (hi - lo) / s <= 4) || 10;
  let grid = '';
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) {
    grid += `<line x1="${padL}" x2="${W - padR}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${padL - 6}" y="${y(v) + 4}" class="axis" text-anchor="end">${fmt(v)}</text>`;
  }
  const xs = points.map(p => ({ ...p, cx: x(keyToDate(p.d).getTime()), cy: y(p.kg) }));
  const labelIdx = xs.length === 1 ? [0] : [0, xs.length - 1];
  const xLabels = labelIdx.map((i, j) => `<text x="${xs[i].cx}" y="${H - 8}" class="axis" text-anchor="${xs.length === 1 ? 'middle' : (j === 0 ? 'start' : 'end')}">${shortDate(xs[i].d)}</text>`).join('');
  const line = xs.length > 1 ? `<polyline points="${xs.map(p => `${p.cx.toFixed(1)},${p.cy.toFixed(1)}`).join(' ')}" class="wline"/>` : '';
  const dots = xs.length <= 60 ? xs.map(p => `<circle cx="${p.cx}" cy="${p.cy}" r="4.5" class="wdot"/>`).join('') : '';
  const last = xs[xs.length - 1];
  const goalLine = goal ? `<line x1="${padL}" x2="${W - padR}" y1="${y(goal)}" y2="${y(goal)}" class="goal-line"/><text x="${W - padR}" y="${y(goal) - 6}" class="axis" text-anchor="end">ціль ${fmt(goal)}</text>` : '';
  state.chartPts = xs;
  return `<div class="chart-wrap">
    <svg id="wchart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Графік ваги: від ${kgText(points[0].kg)} до ${kgText(last.kg)}">
      ${grid}${goalLine}${line}${dots}
      <circle cx="${last.cx}" cy="${last.cy}" r="6" class="wdot last"/>
      ${xLabels}
      <g id="wtip" style="display:none"><line class="cross" y1="${padT}" y2="${H - padB}"/><circle r="6" class="wdot last"/></g>
    </svg>
    <div class="chart-tip" id="wtip-box" hidden></div>
  </div>`;
}

function chartHover(clientX) {
  const svg = $('#wchart');
  const pts = state.chartPts;
  if (!svg || !pts || !pts.length) return;
  const r = svg.getBoundingClientRect();
  const px = clientX - r.left;
  let best = pts[0];
  for (const p of pts) if (Math.abs(p.cx - px) < Math.abs(best.cx - px)) best = p;
  const g = $('#wtip');
  g.style.display = '';
  g.querySelector('line').setAttribute('x1', best.cx); g.querySelector('line').setAttribute('x2', best.cx);
  g.querySelector('circle').setAttribute('cx', best.cx); g.querySelector('circle').setAttribute('cy', best.cy);
  const box = $('#wtip-box');
  box.hidden = false;
  box.innerHTML = `<b>${kgText(best.kg)}</b><br><span class="muted small b">${fullDate(best.d)}</span>`;
  box.style.left = Math.max(0, Math.min(best.cx - 70, r.width - 140)) + 'px';
}

function viewWeight() {
  const all = weightList();
  const range = RANGES.find(r => r[0] === (state.wRange || 'month')) || RANGES[1];
  const from = range[2] ? shiftKey(dateKey(), -range[2] + 1) : '0000';
  const pts = all.filter(p => p.d >= from);
  const goal = store.get('weightGoal', null);
  const last = all[all.length - 1];
  let change = '';
  if (pts.length > 1) {
    const diff = foods.round1(pts[pts.length - 1].kg - pts[0].kg);
    change = diff === 0 ? 'без змін' : `${diff > 0 ? '+' : '−'}${fmt(Math.abs(diff))} кг`;
  }
  const rows = all.slice().reverse().slice(0, 60).map((p, i, arr) => {
    const prev = arr[i + 1];
    const diff = prev ? foods.round1(p.kg - prev.kg) : null;
    return `<button class="entry" data-act="weight-edit" data-d="${p.d}">
      <span class="entry-name">${fullDate(p.d)}</span>
      <span class="entry-meta"><b class="w-val">${kgText(p.kg)}</b>${diff ? ` · ${diff > 0 ? '+' : '−'}${fmt(Math.abs(diff))}` : ''}</span>
    </button>`;
  }).join('');
  return `
  <main class="screen with-tabs">
    <header class="top"><h1>Вага</h1></header>
    <section class="card weight-head">
      <div>
        <div class="muted small b">Зараз</div>
        <div class="w-now">${last ? kgText(last.kg) : '—'}</div>
        <div class="muted small b">${change ? `${change} за ${range[1] === 'Усе' ? 'весь час' : range[1].toLowerCase()}` : (last ? fullDate(last.d) : 'Ще немає записів')}</div>
      </div>
      <button class="main-btn" data-act="weight-add">+ Записати</button>
    </section>
    <section class="card chart-card">
      <div class="chips range-chips">
        ${RANGES.map(([k, l]) => `<button class="chip small-chip ${range[0] === k ? 'on' : ''}" data-act="w-range" data-r="${k}">${l}</button>`).join('')}
      </div>
      ${weightChart(pts, goal)}
      <button class="text-btn" data-act="weight-goal">${goal ? `Ціль: ${kgText(goal)}${last ? ` · ${last.kg > goal ? 'лишилось' : last.kg < goal ? 'до цілі' : 'досягнуто 🎉'} ${last.kg !== goal ? kgText(Math.abs(foods.round1(last.kg - goal))) : ''}` : ''} · змінити` : 'Поставити ціль ваги (необовʼязково)'}</button>
    </section>
    ${rows ? `<section class="card"><h2 class="form-title">Записи</h2><div class="entries w-list">${rows}</div></section>` : ''}
  </main>
  ${tabBar('weight')}`;
}

function openWeightSheet(d) {
  const w = weights();
  const editing = d && w[d] != null;
  const date = d || dateKey();
  const last = weightList().pop();
  const val = editing ? w[d] : (last ? last.kg : '');
  const root = $('#sheet');
  root.innerHTML = `
    <div class="backdrop" data-act="close-sheet"></div>
    <form class="sheet" role="dialog" aria-modal="true" aria-label="Вага" data-form="weight" data-orig="${editing ? d : ''}">
      <div class="handle"></div>
      <div class="sheet-head"><h2>${editing ? 'Змінити запис' : 'Записати вагу'}</h2><button type="button" class="icon-btn" data-act="close-sheet" aria-label="Закрити">${ICON.close}</button></div>
      <div class="stepper">
        <button type="button" class="step" data-act="w-step" data-d="-1" aria-label="Менше">−</button>
        <input id="wval" name="kg" inputmode="decimal" value="${val === '' ? '' : fmt(val)}" placeholder="кг" aria-label="Вага, кг">
        <button type="button" class="step" data-act="w-step" data-d="1" aria-label="Більше">+</button>
      </div>
      <label class="date-row">Дата<input type="date" name="d" value="${date}" max="${dateKey()}"></label>
      <button class="main-btn" type="submit">Зберегти</button>
      ${editing ? '<button type="button" class="text-btn danger" data-act="weight-del">Видалити запис</button>' : ''}
    </form>`;
  openRoot(root);
}

function openWeightGoalSheet() {
  const goal = store.get('weightGoal', null);
  const root = $('#sheet');
  root.innerHTML = `
    <div class="backdrop" data-act="close-sheet"></div>
    <form class="sheet" role="dialog" aria-modal="true" aria-label="Ціль ваги" data-form="weight-goal">
      <div class="handle"></div>
      <div class="sheet-head"><h2>Ціль ваги</h2><button type="button" class="icon-btn" data-act="close-sheet" aria-label="Закрити">${ICON.close}</button></div>
      <div class="stepper"><input name="goal" inputmode="decimal" value="${goal ? fmt(goal) : ''}" placeholder="кг" aria-label="Ціль, кг"></div>
      <div class="muted small center">На графіку зʼявиться пунктирна лінія.</div>
      <button class="main-btn" type="submit">Зберегти</button>
      ${goal ? '<button type="button" class="text-btn danger" data-act="weight-goal-del">Прибрати ціль</button>' : ''}
    </form>`;
  openRoot(root);
}

// ---------- Рецепти ----------
function recipeMeta(r) {
  const n = recipes.nutrition(r).per;
  return `${n.kcal} ккал на порцію · ${r.min} хв`;
}

function recipeRow(r, extra = '', pick = null) {
  const inner = `<span class="row-name">${esc(r.name)}</span>
      <span class="muted small b">${recipeMeta(r)}</span>
      ${extra ? `<span class="small b miss">${extra}</span>` : ''}`;
  if (pick) {
    return `<div class="row"><button class="row-main" data-act="plan-pick" data-rid="${esc(r.id)}">${inner}</button>
      <a class="round-btn soft" href="#/recipe/${encodeURIComponent(r.id)}" aria-label="Відкрити рецепт">${ICON.next}</a></div>`;
  }
  return `<div class="row"><a class="row-main" href="#/recipe/${encodeURIComponent(r.id)}">${inner}</a></div>`;
}

function viewRecipes(params) {
  const pick = params.get('pick');
  const pantryN = Object.keys(recipes.pantry()).length;
  if (!state.rTab) state.rTab = pantryN ? 'have' : 'all';
  const tabs = [['have', 'З того, що є'], ['all', 'Усі'], ['mine', 'Мої']];
  return `
  <main class="screen ${pick ? '' : 'with-tabs'}">
    ${pick ? `<header class="top-bar">
      <a class="icon-btn" href="#/plan" aria-label="Назад">${ICON.back}</a>
      <h1>Обери рецепт</h1>
    </header>
    <div class="muted small b">Для плану: ${esc(fullDate(pick))}</div>` : `<header class="top">
      <h1>Рецепти</h1>
      <a class="pill-btn soft-pill" href="#/recipe-new">${ICON.plus}<span>Свій</span></a>
    </header>`}
    <a class="card pantry-card" href="#/pantry${pick ? '?back=' + encodeURIComponent('#/recipes?pick=' + pick) : ''}">
      <span><b>Що є вдома</b><br><span class="muted small b">${pantryN ? `${pantryN} ${plural(pantryN, 'продукт', 'продукти', 'продуктів')} відмічено` : 'Відміть продукти — і я підкажу, що з них приготувати'}</span></span>
      ${ICON.next}
    </a>
    <label class="search">
      ${ICON.search}
      <input id="rq" type="search" placeholder="Пошук: курка, сирники…" value="${esc(state.rQuery || '')}" autocomplete="off" enterkeyhint="search" aria-label="Пошук рецепта">
    </label>
    <div class="chips" role="tablist">
      ${tabs.map(([k, l]) => `<button role="tab" aria-selected="${state.rTab === k}" class="chip ${state.rTab === k ? 'on' : ''}" data-act="r-tab" data-tab="${k}">${l}</button>`).join('')}
    </div>
    <div class="chips cat-chips">
      <button class="chip small-chip ${!state.rCat ? 'on' : ''}" data-act="r-cat" data-cat="">Усе</button>
      ${recipes.CATS.map(([k, l]) => `<button class="chip small-chip ${state.rCat === k ? 'on' : ''}" data-act="r-cat" data-cat="${k}">${l}</button>`).join('')}
    </div>
    <div id="r-body">${recipesBody(pick)}</div>
  </main>
  ${pick ? '' : tabBar('recipes')}`;
}

function plural(n, one, few, many) {
  const a = n % 10, b = n % 100;
  if (a === 1 && b !== 11) return one;
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return few;
  return many;
}

function recipesBody(pick = currentRoute().params.get('pick')) {
  let list = recipes.all();
  if (state.rCat) list = list.filter(r => r.cat === state.rCat);
  if (state.rQuery) list = recipes.search(list, state.rQuery);
  if (state.rTab === 'mine') {
    list = list.filter(r => r.src === 'my');
    return `<a class="repeat-btn" href="#/recipe-new">${ICON.plus} Додати свій рецепт</a>
      <div class="list">${list.map(r => recipeRow(r, '', pick)).join('') || '<div class="empty">Тут будуть твої рецепти. Додай улюблену страву — калорійність порахується сама.</div>'}</div>`;
  }
  if (state.rTab === 'have') {
    if (!Object.keys(recipes.pantry()).length) {
      return `<div class="card empty-card"><div class="soon-emoji" aria-hidden="true">🧺</div>
        <p>Відміть, які продукти є вдома, і тут зʼявляться страви, які можна приготувати просто зараз.</p>
        <a class="main-btn" href="#/pantry">Відмітити продукти</a></div>`;
    }
    const sug = recipes.suggest(list, 2);
    const ready = sug.filter(x => !x.miss.length);
    const almost = sug.filter(x => x.miss.length);
    if (!sug.length) return '<div class="empty">Поки нічого не підходить. Відміть ще кілька продуктів або подивись усі рецепти.</div>';
    return `${ready.length ? `<h3 class="section-title">Можна готувати вже зараз · ${ready.length}</h3>
      <div class="list">${ready.slice(0, 80).map(x => recipeRow(x.r, '', pick)).join('')}</div>` : ''}
      ${almost.length ? `<h3 class="section-title">Бракує одного-двох продуктів · ${almost.length}</h3>
      <div class="list">${almost.slice(0, 80).map(x => recipeRow(x.r, 'Бракує: ' + esc(x.miss.join(', ').toLowerCase()), pick)).join('')}</div>` : ''}`;
  }
  return `<div class="list">${list.map(r => recipeRow(r, '', pick)).join('') || '<div class="empty">Нічого не знайдено.</div>'}</div>`;
}

function refreshRecipesBody() {
  const b = $('#r-body');
  if (b) b.innerHTML = recipesBody();
}

// Що є вдома
function viewPantry(params) {
  const back = params.get('back') || '#/recipes';
  return `
  <main class="screen">
    <header class="top-bar">
      <a class="icon-btn" href="${esc(back)}" aria-label="Назад">${ICON.back}</a>
      <h1>Що є вдома</h1>
    </header>
    <div class="muted small">Натисни на продукти, які зараз є. Список зберігається — потім просто знімай позначки з того, що закінчилось.</div>
    <label class="search">
      ${ICON.search}
      <input id="pq" type="search" placeholder="Знайти продукт" value="${esc(state.pQuery || '')}" autocomplete="off" aria-label="Знайти продукт">
    </label>
    <div id="p-body">${pantryBody()}</div>
    <a class="main-btn" href="${esc(back)}">Готово</a>
  </main>`;
}

function pantryBody() {
  const p = recipes.pantry();
  const q = foods.norm(state.pQuery || '');
  const keys = recipes.allPantryKeys().filter(k => !q || foods.norm(k).includes(q));
  const on = Object.keys(p).sort((a, b) => a.localeCompare(b, 'uk'));
  const chip = k => `<button class="chip ${p[k] ? 'on' : ''}" data-act="pantry-toggle" data-k="${esc(k)}" aria-pressed="${!!p[k]}">${esc(k)}</button>`;
  return `
    ${on.length && !q ? `<h3 class="section-title">Є вдома · ${on.length}</h3><div class="chips">${on.map(chip).join('')}</div>
      <button class="text-btn small danger" data-act="pantry-clear">Зняти всі позначки</button>` : ''}
    <h3 class="section-title">${q ? 'Знайдено' : 'Усі продукти'}</h3>
    <div class="chips">${keys.map(chip).join('') || '<div class="empty">Нічого не знайдено.</div>'}</div>`;
}

// Сторінка рецепта
function ingQty(ing) {
  const f = recipes.ingFood(ing) || {};
  let s = `${fmt(ing.g)} ${f.l ? 'мл' : 'г'}`;
  if (f.pc) {
    const raw = ing.g / f.pc;
    const n = raw >= 3 ? Math.round(raw) : Math.round(raw * 2) / 2;
    if (n >= 0.5 && n <= 12 && Math.abs(n * f.pc - ing.g) <= f.pc * 0.3) s += ` · ${raw >= 3 ? '≈ ' : ''}${fmt(n)} ${f.pcName || 'шт'}`;
  }
  return s;
}

function viewRecipe(id) {
  const r = recipes.byId(id);
  if (!r) {
    return `<main class="screen"><header class="top-bar"><a class="icon-btn" href="#/recipes" aria-label="Назад">${ICON.back}</a><h1>Рецепт</h1></header>
      <div class="card empty">Цього рецепта вже немає.</div></main>`;
  }
  const n = recipes.nutrition(r).per;
  const p = recipes.pantry();
  const hasPantry = Object.keys(p).length > 0;
  return `
  <main class="screen">
    <header class="top-bar">
      <button class="icon-btn" data-act="back" aria-label="Назад">${ICON.back}</button>
      <h1 class="recipe-title">${esc(r.name)}</h1>
    </header>
    <section class="card recipe-sum">
      <div class="totals">
        <div><div class="t-num accent-text">${n.kcal}</div><div class="muted small b">ккал</div></div>
        <div><div class="t-num">${fmt(n.p)}</div><div class="muted small b">білки, г</div></div>
        <div><div class="t-num">${fmt(n.f)}</div><div class="muted small b">жири, г</div></div>
        <div><div class="t-num">${fmt(n.c)}</div><div class="muted small b">вуглев., г</div></div>
      </div>
      <div class="muted small b center">на 1 порцію (≈ ${n.g} г) · ${recipes.catTitle(r.cat)} · ${r.min} хв · ${fmt(r.srv)} ${plural(r.srv, 'порція', 'порції', 'порцій')}</div>
      <div class="recipe-btns">
        <button class="main-btn" data-act="recipe-diary" data-rid="${esc(r.id)}">Записати в щоденник</button>
        <button class="main-btn soft-bg" data-act="recipe-plan" data-rid="${esc(r.id)}">${ICON.cal} Додати в план</button>
      </div>
    </section>
    <section class="card">
      <h2 class="form-title">Інгредієнти <span class="muted small">на ${fmt(r.srv)} ${plural(r.srv, 'порцію', 'порції', 'порцій')}</span></h2>
      <ul class="ing-list">
        ${r.ings.map(i => {
          const have = hasPantry && p[recipes.pantryKey(i.name)];
          return `<li class="${hasPantry ? (have ? 'have' : 'need') : ''}"><span>${hasPantry ? (have ? '✓ ' : '○ ') : ''}${esc(i.name)}</span><span class="muted b">${ingQty(i)}</span></li>`;
        }).join('')}
      </ul>
      ${r.extra ? `<div class="muted small">Також: ${esc(r.extra)}</div>` : ''}
    </section>
    <section class="card">
      <h2 class="form-title">Як приготувати</h2>
      <ol class="steps">${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    </section>
    ${r.src === 'my' ? `<a class="main-btn soft-bg" href="#/recipe-edit/${encodeURIComponent(r.id)}">Редагувати рецепт</a>
      <button class="text-btn danger" data-act="recipe-delete" data-rid="${esc(r.id)}">Видалити рецепт</button>` : ''}
  </main>`;
}

// Свій рецепт
function blankRecipe() { return { name: '', cat: 'main', srv: 2, min: 30, ings: [], steps: '', extra: '' }; }

function viewRecipeForm(editId) {
  const r = editId ? recipes.byId(editId) : null;
  const draft = store.get('recipeDraft', null);
  let restored = false;
  if (draft && (draft.editId || '') === (editId || '')) { state.rdraft = draft; restored = true; }
  else if (r) state.rdraft = { editId, name: r.name, cat: r.cat, srv: r.srv, min: r.min, ings: r.ings.map(i => ({ ...i })), steps: r.steps.join('\n'), extra: r.extra || '' };
  else state.rdraft = { editId: '', ...blankRecipe() };
  const d = state.rdraft;
  state.riQuery = '';
  return `
  <main class="screen">
    <header class="top-bar">
      <button class="icon-btn" data-act="back" aria-label="Назад">${ICON.back}</button>
      <h1>${editId ? 'Редагувати рецепт' : 'Свій рецепт'}</h1>
    </header>
    ${restored ? `<div class="card hint"><div><b>Нічого не загубилось</b> 💛<br><span class="small">Можна продовжити з того ж місця.</span></div><button class="pill-btn soft-pill" data-act="rdraft-clear">Почати заново</button></div>` : ''}
    <form class="card form" data-form="recipe">
      <label>Назва<input name="name" required value="${esc(d.name)}" placeholder="Напр.: Мамині сирники"></label>
      <div class="field-label">Категорія</div>
      <div class="chips">
        ${recipes.CATS.map(([k, l]) => `<label class="chip-radio"><input type="radio" name="cat" value="${k}" ${d.cat === k ? 'checked' : ''}><span>${l}</span></label>`).join('')}
      </div>
      <div class="grid2">
        <label>Порцій<input name="srv" inputmode="decimal" value="${fmt(d.srv)}"></label>
        <label>Хвилин<input name="min" inputmode="numeric" value="${d.min}"></label>
      </div>
      <h2 class="form-title">Інгредієнти</h2>
      <div id="rd-ings">${recipeFormIngs()}</div>
      <label class="search inner-search">
        ${ICON.search}
        <input id="riq" type="search" placeholder="Додати інгредієнт: морква, рис…" autocomplete="off" enterkeyhint="done" aria-label="Пошук інгредієнта">
      </label>
      <div id="ri-res" class="list"></div>
      <div class="muted small b" id="rd-nutr">${recipeFormNutr()}</div>
      <label>Як приготувати <span class="muted">(кожен крок з нового рядка)</span><textarea name="steps" rows="6" placeholder="Наріж овочі.&#10;Обсмаж 5 хвилин.">${esc(d.steps)}</textarea></label>
      <label><span>Також знадобиться <span class="muted">(без калорій: сіль, спеції)</span></span><input name="extra" value="${esc(d.extra)}" placeholder="сіль, перець"></label>
      <button class="main-btn" type="submit">Зберегти рецепт</button>
    </form>
  </main>`;
}

function recipeFormIngs() {
  const d = state.rdraft;
  if (!d.ings.length) return '<div class="muted small">Поки порожньо — знайди інгредієнт у пошуку нижче.</div>';
  return `<div class="rd-ings">${d.ings.map((i, n) => {
    const f = recipes.ingFood(i) || {};
    return `<div class="rd-ing">
      <span class="rd-name">${esc(i.name)}</span>
      <input class="rd-g" data-ri="${n}" inputmode="decimal" value="${fmt(i.g)}" aria-label="Кількість, ${f.l ? 'мл' : 'г'}">
      <span class="muted small b">${f.l ? 'мл' : 'г'}</span>
      <button type="button" class="icon-btn tiny" data-act="rd-ing-del" data-i="${n}" aria-label="Прибрати">${ICON.close}</button>
    </div>`;
  }).join('')}</div>`;
}

function draftAsRecipe() {
  const d = state.rdraft;
  return { id: 'draft', t: Date.now(), srv: parseNum(d.srv) || 1, ings: d.ings };
}
function recipeFormNutr() {
  if (!state.rdraft.ings.length) return '';
  const n = recipes.nutrition(draftAsRecipe()).per;
  return `На 1 порцію: ${n.kcal} ккал · Б ${fmt(n.p)} · Ж ${fmt(n.f)} · В ${fmt(n.c)}`;
}

function saveRecipeDraft() { store.set('recipeDraft', state.rdraft); }

function readRecipeForm(form) {
  const d = state.rdraft;
  const fd = new FormData(form);
  d.name = String(fd.get('name') || '');
  d.cat = String(fd.get('cat') || 'main');
  d.srv = parseNum(fd.get('srv')) || 1;
  d.min = Math.round(parseNum(fd.get('min'))) || 0;
  d.steps = String(fd.get('steps') || '');
  d.extra = String(fd.get('extra') || '');
  form.querySelectorAll('.rd-g').forEach(inp => { const i = d.ings[Number(inp.dataset.ri)]; if (i) i.g = parseNum(inp.value); });
}

function refreshRecipeForm() {
  const a = $('#rd-ings'); if (a) a.innerHTML = recipeFormIngs();
  const b = $('#rd-nutr'); if (b) b.innerHTML = recipeFormNutr();
}

function riResults() {
  const box = $('#ri-res');
  if (!box) return;
  const q = (state.riQuery || '').trim();
  if (!q) { box.innerHTML = ''; return; }
  const list = remember(foods.searchLocal(q, 8));
  box.innerHTML = list.map(f => `<button type="button" class="row ri-row" data-act="rd-ing-add" data-fid="${esc(f.id)}">
      <span class="row-main"><span class="row-name">${esc(f.name)}</span><span class="muted small b">${f.brand ? esc(f.brand) + ' · ' : ''}${f.kcal} ккал на 100 ${f.l ? 'мл' : 'г'}</span></span>
      <span class="round-btn soft">${ICON.plus}</span></button>`).join('')
    || `<div class="empty">Не знайшлося. <a class="link" href="#/food/new?name=${encodeURIComponent(q)}">Додати свій продукт</a></div>`;
}

function addRecipeIng(fid) {
  const f = foodFromId(fid);
  if (!f) return;
  const g = f.pc ? f.pc : 100;
  state.rdraft.ings.push({ fid: f.id, name: f.name, g, food: foods.snapshot(f) });
  state.riQuery = '';
  const q = $('#riq'); if (q) q.value = '';
  riResults();
  refreshRecipeForm();
  saveRecipeDraft();
}

function submitRecipe(form) {
  readRecipeForm(form);
  const d = state.rdraft;
  const name = d.name.trim();
  if (!name) return toast('Введи назву');
  const ings = d.ings.filter(i => i.g > 0);
  if (!ings.length) return toast('Додай хоча б один інгредієнт');
  const saved = recipes.saveMy({
    id: d.editId || undefined, name, cat: d.cat, srv: d.srv, min: d.min,
    ings: ings.map(i => ({ fid: i.fid, name: i.name, g: i.g, food: i.food || foods.snapshot(recipes.ingFood(i) || {}) })),
    steps: d.steps.split('\n').map(s => s.trim()).filter(Boolean),
    extra: d.extra.trim(), t: Date.now(),
  });
  store.del('recipeDraft');
  toast('Рецепт збережено 💛');
  location.replace('#/recipe/' + encodeURIComponent(saved.id));
}

// ---------- План на тиждень ----------
const WD_SHORT = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

function weekLabel(start) {
  const a = keyToDate(start), b = keyToDate(plan.shift(start, 6));
  return a.getMonth() === b.getMonth()
    ? `${a.getDate()}–${b.getDate()} ${MONTHS[b.getMonth()]}`
    : `${a.getDate()} ${MONTHS[a.getMonth()]} – ${b.getDate()} ${MONTHS[b.getMonth()]}`;
}

function viewPlan() {
  const today = dateKey();
  if (!state.planWeek) state.planWeek = plan.weekStart(today);
  const days = plan.weekDays(state.planWeek);
  const goal = settings().goal.kcal;
  const any = days.some(d => plan.dayItems(d).length);
  const cards = days.map(d => {
    const items = plan.dayItems(d).slice().sort((a, b) => MEALS.findIndex(m => m.key === a.meal) - MEALS.findIndex(m => m.key === b.meal));
    const kcal = Math.round(plan.dayKcal(d));
    const past = d < today;
    return `<section class="card plan-day ${d === today ? 'is-today' : ''} ${past ? 'is-past' : ''}">
      <div class="meal-head">
        <div class="meal-title-wrap">
          <h2 class="meal-title">${d === today ? 'Сьогодні' : WEEKDAYS[keyToDate(d).getDay()]}<span class="muted small b"> · ${keyToDate(d).getDate()} ${MONTHS[keyToDate(d).getMonth()]}</span></h2>
          ${items.length ? `<div class="muted small b">${kcal} з ${goal} ккал</div>` : '<div class="muted small">Нічого не заплановано</div>'}
        </div>
        <a class="round-btn accent" href="#/recipes?pick=${d}" aria-label="Додати страву на ${esc(fullDate(d))}">${ICON.plus}</a>
      </div>
      ${items.length ? `<div class="entries">${items.map(it => {
        const r = recipes.byId(it.rid);
        const k = r ? Math.round(recipes.nutrition(r).per.kcal * it.srv) : 0;
        return `<button class="entry" data-act="plan-item" data-d="${d}" data-id="${esc(it.id)}">
          <span class="entry-name">${it.logged ? '✓ ' : ''}${esc(r ? r.name : it.name)}</span>
          <span class="entry-meta">${mealOf(it.meal).title} · ${fmt(it.srv)} порц.${r ? ` · ${k} ккал` : ''}</span>
        </button>`;
      }).join('')}</div>` : ''}
    </section>`;
  }).join('');
  return `
  <main class="screen with-tabs">
    <header class="top">
      <div>
        <div class="day-nav">
          <button class="icon-btn small-btn" data-act="week" data-d="-7" aria-label="Попередній тиждень">${ICON.prev}</button>
          <button class="day-label" data-act="week-today">${weekLabel(state.planWeek)}</button>
          <button class="icon-btn small-btn" data-act="week" data-d="7" aria-label="Наступний тиждень">${ICON.next}</button>
        </div>
        <h1>План на тиждень</h1>
      </div>
    </header>
    <a class="card pantry-card" href="#/shop">
      <span><b>🛒 Список покупок</b><br><span class="muted small b">${any ? 'Усе для страв цього тижня' : 'Зʼявиться, коли додаси страви в план'}</span></span>
      ${ICON.next}
    </a>
    ${any ? '' : '<div class="muted small center">Натисни «+» біля дня і вибери рецепт. Або відкрий будь-який рецепт → «Додати в план».</div>'}
    ${cards}
  </main>
  ${tabBar('plan')}`;
}

// Шторка: додати рецепт у план
function openPlanSheet({ rid, date, meal, srv }) {
  const r = recipes.byId(rid);
  if (!r) return;
  const today = dateKey();
  let days = Array.from({ length: 7 }, (_, i) => shiftKey(today, i));
  if (date && !days.includes(date)) days = [date, ...days.slice(0, 6)];
  const sel = date || today;
  const root = $('#sheet');
  root.innerHTML = `
    <div class="backdrop" data-act="close-sheet"></div>
    <form class="sheet" role="dialog" aria-modal="true" aria-label="Додати в план" data-form="plan-add" data-rid="${esc(rid)}">
      <div class="handle"></div>
      <div class="sheet-head">
        <div><h2>${esc(r.name)}</h2><div class="muted small b">${recipes.nutrition(r).per.kcal} ккал на порцію</div></div>
        <button type="button" class="icon-btn" data-act="close-sheet" aria-label="Закрити">${ICON.close}</button>
      </div>
      <div class="field-label">День</div>
      <div class="chips">
        ${days.map(d => { const dt = keyToDate(d); return `<label class="chip-radio"><input type="radio" name="d" value="${d}" ${d === sel ? 'checked' : ''}><span>${d === today ? 'Сьогодні' : `${WD_SHORT[dt.getDay()]} ${dt.getDate()}`}</span></label>`; }).join('')}
      </div>
      <div class="field-label">Прийом їжі</div>
      <div class="chips">
        ${MEALS.map(m => `<label class="chip-radio"><input type="radio" name="meal" value="${m.key}" ${meal === m.key ? 'checked' : ''}><span>${m.title}</span></label>`).join('')}
      </div>
      <div class="field-label">Порцій</div>
      <div class="stepper">
        <button type="button" class="step" data-act="pa-step" data-d="-1" aria-label="Менше">−</button>
        <input name="srv" id="pa-srv" inputmode="decimal" value="${fmt(srv || 1)}" aria-label="Порцій">
        <button type="button" class="step" data-act="pa-step" data-d="1" aria-label="Більше">+</button>
      </div>
      <button class="main-btn" type="submit">Додати в план</button>
    </form>`;
  openRoot(root);
}

function submitPlanAdd(form) {
  const r = recipes.byId(form.dataset.rid);
  const d = form.querySelector('input[name=d]:checked');
  const m = form.querySelector('input[name=meal]:checked');
  const srv = parseNum(form.srv.value);
  if (!r || !d || !m) return toast('Вибери день і прийом їжі');
  if (!(srv > 0)) return toast('Вкажи кількість порцій');
  plan.add(d.value, { rid: r.id, name: r.name, meal: m.value, srv });
  closeSheet();
  state.planWeek = plan.weekStart(d.value);
  toast(`Додано в план: ${dayLabel(d.value).toLowerCase()}`);
  if (currentRoute().params.get('pick')) location.hash = '#/plan';
}

// Шторка: дії із запланованою стравою
function openPlanItemSheet(d, id) {
  const it = plan.find(d, id);
  if (!it) return;
  const r = recipes.byId(it.rid);
  const root = $('#sheet');
  root.innerHTML = `
    <div class="backdrop" data-act="close-sheet"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(it.name)}">
      <div class="handle"></div>
      <div class="sheet-head">
        <div><h2>${esc(r ? r.name : it.name)}</h2>
        <div class="muted small b">${esc(fullDate(d))} · ${mealOf(it.meal).title}${r ? ` · ${Math.round(recipes.nutrition(r).per.kcal * it.srv)} ккал` : ''}</div></div>
        <button class="icon-btn" data-act="close-sheet" aria-label="Закрити">${ICON.close}</button>
      </div>
      ${r ? `<div class="stepper">
        <button class="step" data-act="pi-step" data-d="-1" data-day="${d}" data-id="${esc(id)}" aria-label="Менше">−</button>
        <input id="pi-srv" value="${fmt(it.srv)} порц." readonly aria-label="Порцій">
        <button class="step" data-act="pi-step" data-d="1" data-day="${d}" data-id="${esc(id)}" aria-label="Більше">+</button>
      </div>
      <button class="main-btn" data-act="pi-log" data-day="${d}" data-id="${esc(id)}">${it.logged ? 'Записати в щоденник ще раз' : 'Зʼїла — записати в щоденник'}</button>
      <a class="main-btn soft-bg" href="#/recipe/${encodeURIComponent(r.id)}" data-act="close-sheet-link">Відкрити рецепт</a>` : '<div class="muted">Цей рецепт видалено.</div>'}
      <button class="text-btn danger" data-act="pi-del" data-day="${d}" data-id="${esc(id)}">Прибрати з плану</button>
    </div>`;
  openRoot(root);
}

// ---------- Список покупок ----------
function viewShop() {
  if (!state.planWeek) state.planWeek = plan.weekStart(dateKey());
  return `
  <main class="screen">
    <header class="top-bar">
      <a class="icon-btn" href="#/plan" aria-label="Назад">${ICON.back}</a>
      <div><h1>Список покупок</h1><div class="muted small b">${weekLabel(state.planWeek)}</div></div>
    </header>
    <div id="shop-body">${shopBody()}</div>
  </main>`;
}

function shopBody() {
  const week = state.planWeek;
  const { items, extras } = plan.shoppingList(plan.weekDays(week));
  const st = plan.shopState(week);
  const pantry = recipes.pantry();
  const toBuy = items.filter(i => !pantry[i.key]);
  const atHome = items.filter(i => pantry[i.key]);
  const row = (i, home) => {
    const done = !!st.done[i.key];
    return `<button class="shop-row ${done ? 'done' : ''}" data-act="shop-toggle" data-k="${esc(i.key)}" aria-pressed="${done}">
      <span class="check" aria-hidden="true">${done ? '✓' : ''}</span>
      <span class="shop-name">${esc(i.key)}</span>
      <span class="muted small b">${home ? 'є вдома · ' : ''}${plan.amountText(i)}</span>
    </button>`;
  };
  const extraRows = st.extra.map(x => `<div class="shop-row-wrap">
      <button class="shop-row ${x.done ? 'done' : ''}" data-act="shop-extra-toggle" data-id="${esc(x.id)}" aria-pressed="${!!x.done}">
        <span class="check" aria-hidden="true">${x.done ? '✓' : ''}</span><span class="shop-name">${esc(x.text)}</span>
      </button>
      <button class="icon-btn tiny" data-act="shop-extra-del" data-id="${esc(x.id)}" aria-label="Видалити">${ICON.close}</button>
    </div>`).join('');
  const doneCount = items.filter(i => st.done[i.key]).length;
  return `
    ${items.length ? `<section class="card">
      <h2 class="form-title">Купити · ${toBuy.length}</h2>
      <div class="shop-list">${toBuy.map(i => row(i, false)).join('') || '<div class="muted small">Усе потрібне вже є вдома 🎉</div>'}</div>
      ${atHome.length ? `<h3 class="section-title">Уже є вдома</h3><div class="shop-list">${atHome.map(i => row(i, true)).join('')}</div>` : ''}
      ${extras.length ? `<div class="muted small shop-extras">Також знадобиться: ${esc(extras.join(', '))}</div>` : ''}
    </section>` : `<div class="card empty-card"><div class="soon-emoji" aria-hidden="true">🛒</div>
      <p>Список складеться сам, щойно ти додаси страви в план на цей тиждень.</p>
      <a class="main-btn" href="#/plan">До плану</a></div>`}
    <section class="card form">
      <h2 class="form-title">Своє</h2>
      ${extraRows ? `<div class="shop-list">${extraRows}</div>` : ''}
      <form class="shop-add" data-form="shop-add">
        <input name="text" placeholder="Напр.: серветки, кава" autocomplete="off" aria-label="Що ще купити">
        <button class="pill-btn accent-bg" type="submit">Додати</button>
      </form>
    </section>
    ${items.length || st.extra.length ? `<button class="main-btn soft-bg" data-act="shop-share">Поділитися списком</button>` : ''}
    ${doneCount ? `<button class="main-btn soft-bg" data-act="shop-to-pantry">Куплене (${doneCount}) → у «Що є вдома»</button>` : ''}`;
}

function refreshShop() { const b = $('#shop-body'); if (b) b.innerHTML = shopBody(); }

async function shareShop() {
  const week = state.planWeek;
  const { items } = plan.shoppingList(plan.weekDays(week));
  const st = plan.shopState(week);
  const pantry = recipes.pantry();
  const lines = items.filter(i => !pantry[i.key] && !st.done[i.key]).map(i => `• ${i.key} — ${plan.amountText(i)}`);
  st.extra.filter(x => !x.done).forEach(x => lines.push(`• ${x.text}`));
  const text = `Список покупок (${weekLabel(week)}):\n${lines.join('\n')}`;
  if (navigator.share) {
    try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(text); toast('Список скопійовано'); }
  catch (e) { toast('Не вдалося поділитися'); }
}

// ---------- Заглушки наступних етапів ----------
function viewSoon(what) {
  const txt = {
    recipes: ['Рецепти', 'Скоро тут можна буде відмітити продукти, які є вдома, і отримати ідеї страв з калорійністю.'],
    plan: ['План на тиждень', 'Скоро тут буде план раціону на тиждень і список покупок.'],
    weight: ['Вага', 'Скоро тут буде графік ваги, щоб бачити свій прогрес.'],
  }[what] || ['Скоро', ''];
  return `
  <main class="screen with-tabs">
    <header class="top"><h1>${txt[0]}</h1></header>
    <section class="card soon">
      <div class="soon-emoji" aria-hidden="true">🍑</div>
      <p>${txt[1]}</p>
      <p class="muted small">Працюємо над цим 💛</p>
    </section>
  </main>
  ${tabBar(what)}`;
}

// ---------- Маршрутизація ----------
function currentRoute() {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, query] = h.split('?');
  const parts = path.split('/').filter(Boolean);
  return { name: parts[0] || 'today', arg: parts[1] ? decodeURIComponent(parts.slice(1).join('/')) : '', params: new URLSearchParams(query || '') };
}

let lastRoute = '';
function render() {
  const r = currentRoute();
  const app = $('#app');
  const routeKey = r.name + '/' + r.arg;
  if (r.name !== 'scan') stopScan();
  if (routeKey !== lastRoute && r.name !== 'add') { state.query = ''; }
  const scrollY = routeKey === lastRoute ? window.scrollY : 0;
  lastRoute = routeKey;

  if (r.name === 'add') app.innerHTML = viewAdd(r.arg || mealByTime());
  else if (r.name === 'scan') { app.innerHTML = viewScan(r.arg || mealByTime()); initScan(r.arg || mealByTime()); }
  else if (r.name === 'food') app.innerHTML = viewFoodForm(r.params, r.arg.startsWith('edit/') ? r.arg.slice(5) : null);
  else if (r.name === 'settings') app.innerHTML = viewSettings();
  else if (r.name === 'goal') app.innerHTML = viewGoal();
  else if (r.name === 'weight') app.innerHTML = viewWeight();
  else if (r.name === 'recipes') app.innerHTML = viewRecipes(r.params);
  else if (r.name === 'pantry') app.innerHTML = viewPantry(r.params);
  else if (r.name === 'recipe') app.innerHTML = viewRecipe(r.arg);
  else if (r.name === 'recipe-new') app.innerHTML = viewRecipeForm(null);
  else if (r.name === 'recipe-edit') app.innerHTML = viewRecipeForm(r.arg);
  else if (r.name === 'plan') app.innerHTML = viewPlan();
  else if (r.name === 'shop') app.innerHTML = viewShop();
  else if (r.name === 'soon') app.innerHTML = viewSoon(r.arg);
  else app.innerHTML = viewToday();
  window.scrollTo(0, scrollY);
}

// ---------- Події ----------
const actions = {
  'day': el => { state.date = shiftKey(state.date, Number(el.dataset.d)); render(); },
  'today': () => { state.date = dateKey(); render(); },
  'hide-install': () => { store.set('hideInstall', true); render(); },
  'water-add': () => { addWater(settings().water.step); render(); },
  'water-sheet': () => openWaterSheet(),
  'water-plus': el => { addWater(Number(el.dataset.ml)); render(); openWaterSheet(); },
  'edit-entry': el => {
    const e = getDay(state.date).entries.find(x => x.id === el.dataset.id);
    if (e) openSheet({ food: foods.findById(e.food.id) || e.food, entry: e });
  },
  'add-tab': el => { state.addTab = el.dataset.tab; refreshAddBody(); },
  'clear-q': () => { state.query = ''; state.offFor = ''; render(); $('#q') && $('#q').focus(); },
  'search-off': () => runOffSearch(state.query.trim()),
  'open-food': el => { const f = foodFromId(el.dataset.fid); if (f) openSheet({ food: f, meal: currentRoute().arg || mealByTime() }); },
  'quick-add': el => { const f = foodFromId(el.dataset.fid); if (f) { quickAdd(f, currentRoute().arg || mealByTime()); refreshAddBody(); } },
  'repeat': el => {
    const meal = el.dataset.meal;
    const list = getDay(shiftKey(state.date, -1)).entries.filter(e => e.meal === meal);
    const day = getDay(state.date);
    const copies = list.map(e => ({ ...e, id: uid(), t: Date.now() }));
    saveDay(state.date, { ...day, entries: [...day.entries, ...copies] });
    const date = state.date;
    location.hash = '#/';
    toast(`Додано ${copies.length} ${copies.length === 1 ? 'продукт' : 'продукти'}`, () => {
      const d = getDay(date); const ids = new Set(copies.map(c => c.id));
      saveDay(date, { ...d, entries: d.entries.filter(e => !ids.has(e.id)) }); render();
    });
  },
  'close-sheet': () => closeSheet(),
  'close-sheet-link': () => closeSheet(),
  'step': el => {
    const s = state.sheet;
    const d = Number(el.dataset.d);
    const step = s.unit === 'g' ? (s.qty >= 50 ? 10 : 5) : (s.unit === 'pc' || s.unit === 'srv') ? 0.5 : 1;
    s.qty = Math.max(0, foods.round1(s.qty + d * step));
    $('#qty').value = fmt(s.qty);
    updateSheetTotals();
  },
  'unit': el => {
    const s = state.sheet;
    if (s.unit === el.dataset.unit) return;
    const grams = sheetGrams();
    s.unit = el.dataset.unit;
    const u = foods.unitsFor(s.food).find(x => x.key === s.unit);
    s.qty = s.unit === 'g' ? Math.round(grams) : Math.max(1, Math.round(grams / u.grams * 2) / 2);
    renderSheet();
  },
  'sheet-meal': el => { state.sheet.meal = el.dataset.meal; renderSheet(); },
  'fav': () => { const on = foods.toggleFav(state.sheet.food); renderSheet(); toast(on ? 'Додано в улюблене' : 'Прибрано з улюбленого'); if (currentRoute().name === 'add') refreshAddBody(); },
  'save-sheet': () => saveSheet(),
  'delete-entry': () => {
    const s = state.sheet;
    const day = getDay(state.date);
    const entry = day.entries.find(e => e.id === s.entryId);
    removeEntry(s.entryId);
    closeSheet(); render();
    const date = state.date;
    toast('Запис видалено', () => { const d = getDay(date); saveDay(date, { ...d, entries: [...d.entries, entry] }); render(); });
  },
  'delete-food': el => {
    if (!confirm('Видалити цей продукт? Записи в щоденнику залишаться.')) return;
    foods.deleteMyFood(el.dataset.fid);
    toast('Продукт видалено');
    history.back();
  },
  'undo': () => { if (toast.undo) { toast.undo(); toast.undo = null; } $('#toast').classList.remove('show'); },
  'export': () => exportBackup(),
  'weight-add': () => openWeightSheet(null),
  'weight-edit': el => openWeightSheet(el.dataset.d),
  'weight-goal': () => openWeightGoalSheet(),
  'w-range': el => { state.wRange = el.dataset.r; render(); },
  'w-step': el => {
    const inp = $('#wval');
    const v = parseNum(inp.value) || (weightList().pop() || { kg: 60 }).kg;
    inp.value = fmt(Math.max(20, foods.round1(v + Number(el.dataset.d) * 0.1)));
  },
  'weight-del': () => {
    const d = $('form[data-form=weight]').dataset.orig;
    const w = { ...weights() }; const old = w[d]; delete w[d];
    store.set('weights', w); closeSheet(); render();
    toast('Запис видалено', () => { store.set('weights', { ...weights(), [d]: old }); render(); });
  },
  'weight-goal-del': () => { store.del('weightGoal'); closeSheet(); render(); },
  'backup-later': () => { store.set('backupNag', Date.now()); render(); },
  'scan-retry': () => { stopScan(); render(); },
  'photo-start': () => stopScan(),
  'food-back': () => {
    if (state.formDirty) openLeaveConfirm();
    else location.hash = state.formBack || '#/';
  },
  'draft-clear': () => { store.del('foodDraft'); state.formDirty = false; render(); },
  'leave-save': () => {
    closeSheet();
    const form = $('form[data-form=food]');
    if (form) form.requestSubmit();
  },
  'back': () => {
    const r = currentRoute().name;
    if (history.length > 1) history.back();
    else location.hash = r === 'recipe-new' || r === 'recipe-edit' || r === 'recipe' ? '#/recipes' : '#/';
  },
  'r-tab': el => { state.rTab = el.dataset.tab; render(); },
  'r-cat': el => { state.rCat = el.dataset.cat; render(); },
  'pantry-toggle': el => { recipes.togglePantry(el.dataset.k); $('#p-body').innerHTML = pantryBody(); },
  'pantry-clear': () => {
    if (!confirm('Зняти всі позначки «є вдома»?')) return;
    recipes.clearPantry(); $('#p-body').innerHTML = pantryBody();
  },
  'recipe-diary': el => {
    const r = recipes.byId(el.dataset.rid);
    if (r) openSheet({ food: recipes.asFood(r), meal: recipes.mealFor(r, mealByTime()) });
  },
  'recipe-delete': el => {
    if (!confirm('Видалити цей рецепт? Записи в щоденнику залишаться.')) return;
    recipes.deleteMy(el.dataset.rid);
    toast('Рецепт видалено');
    location.replace('#/recipes');
  },
  'recipe-plan': el => {
    const r = recipes.byId(el.dataset.rid);
    if (r) openPlanSheet({ rid: r.id, date: dateKey(), meal: recipes.mealFor(r, mealByTime()), srv: 1 });
  },
  'plan-pick': el => {
    const r = recipes.byId(el.dataset.rid);
    const pick = currentRoute().params.get('pick');
    if (r) openPlanSheet({ rid: r.id, date: pick, meal: recipes.mealFor(r, 'lunch'), srv: 1 });
  },
  'week': el => { state.planWeek = plan.shift(state.planWeek, Number(el.dataset.d)); render(); },
  'week-today': () => { state.planWeek = plan.weekStart(dateKey()); render(); },
  'plan-item': el => openPlanItemSheet(el.dataset.d, el.dataset.id),
  'pa-step': el => {
    const inp = $('#pa-srv');
    inp.value = fmt(Math.max(0.5, foods.round1((parseNum(inp.value) || 1) + Number(el.dataset.d) * 0.5)));
  },
  'pi-step': el => {
    const it = plan.find(el.dataset.day, el.dataset.id);
    if (!it) return;
    const srv = Math.max(0.5, foods.round1(it.srv + Number(el.dataset.d) * 0.5));
    plan.update(el.dataset.day, it.id, { srv });
    render(); openPlanItemSheet(el.dataset.day, it.id);
  },
  'pi-log': el => {
    const d = el.dataset.day;
    const it = plan.find(d, el.dataset.id);
    const r = it && recipes.byId(it.rid);
    if (!r) return;
    const entry = addEntry(recipes.asFood(r), it.srv, 'srv', it.meal, d);
    plan.update(d, it.id, { logged: true });
    closeSheet(); render();
    toast(`Записано: ${r.name} · ${entry.kcal} ккал`, () => { removeEntry(entry.id, d); plan.update(d, it.id, { logged: !!it.logged }); render(); });
  },
  'pi-del': el => {
    const d = el.dataset.day;
    const it = plan.find(d, el.dataset.id);
    if (!it) return;
    plan.remove(d, it.id);
    closeSheet(); render();
    toast('Прибрано з плану', () => { const p = { ...plan.plan() }; p[d] = [...(p[d] || []), it]; store.set('plan', p); render(); });
  },
  'shop-toggle': el => {
    const st = plan.shopState(state.planWeek);
    const done = { ...st.done };
    if (done[el.dataset.k]) delete done[el.dataset.k]; else done[el.dataset.k] = 1;
    plan.setShopState(state.planWeek, { ...st, done });
    refreshShop();
  },
  'shop-extra-toggle': el => {
    const st = plan.shopState(state.planWeek);
    plan.setShopState(state.planWeek, { ...st, extra: st.extra.map(x => x.id === el.dataset.id ? { ...x, done: !x.done } : x) });
    refreshShop();
  },
  'shop-extra-del': el => {
    const st = plan.shopState(state.planWeek);
    plan.setShopState(state.planWeek, { ...st, extra: st.extra.filter(x => x.id !== el.dataset.id) });
    refreshShop();
  },
  'shop-share': () => shareShop(),
  'shop-to-pantry': () => {
    const st = plan.shopState(state.planWeek);
    const keys = Object.keys(st.done);
    recipes.addPantry(keys);
    plan.setShopState(state.planWeek, { ...st, done: {} });
    refreshShop();
    toast(`Додано в «Що є вдома»: ${keys.length}`);
  },
  'rd-ing-add': el => addRecipeIng(el.dataset.fid),
  'rd-ing-del': el => {
    const form = $('form[data-form=recipe]');
    if (form) readRecipeForm(form);
    state.rdraft.ings.splice(Number(el.dataset.i), 1);
    refreshRecipeForm(); saveRecipeDraft();
  },
  'rdraft-clear': () => { store.del('recipeDraft'); render(); },
  'cloud-sync': () => { cloud.syncNow(); },
  'cloud-signout': async () => {
    if (!confirm('Вийти з акаунта? Дані залишаться на цьому телефоні, але перестануть зберігатись у хмару.')) return;
    await cloud.signOut();
    toast('Ти вийшла з акаунта');
    refreshCloudCard();
  },
  'cloud-reset': async () => {
    const input = $('form[data-form=cloud] input[name=email]');
    const email = input ? input.value.trim() : '';
    if (!email) { state.cloudMsg = 'Введи email, і я надішлю лист для зміни пароля.'; refreshCloudCard(); return; }
    state.cloudEmail = email;
    try { await cloud.resetPassword(email); state.cloudMsg = 'Лист для зміни пароля надіслано. Перевір пошту (і папку «Спам»).'; }
    catch (e) { state.cloudMsg = cloud.errorText(e); }
    refreshCloudCard();
  },
  'leave-discard': () => {
    store.del('foodDraft');
    state.formDirty = false;
    closeSheet();
    location.hash = state.formBack || '#/';
  },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = actions[el.dataset.act];
  if (!fn) return;
  // Для кнопки фото не блокуємо стандартну дію — вона відкриває камеру.
  if (el.tagName !== 'A' && el.dataset.act !== 'photo-start') e.preventDefault();
  fn(el, e);
});

document.addEventListener('submit', e => {
  const form = e.target.closest('form[data-form]');
  if (!form) return;
  e.preventDefault();
  const kind = form.dataset.form;
  if (kind === 'food') submitFood(form);
  else if (kind === 'settings') submitSettings(form);
  else if (kind === 'recipe') submitRecipe(form);
  else if (kind === 'plan-add') submitPlanAdd(form);
  else if (kind === 'shop-add') {
    const text = form.text.value.trim();
    if (!text) return;
    const st = plan.shopState(state.planWeek);
    plan.setShopState(state.planWeek, { ...st, extra: [...st.extra, { id: uid(), text, done: false }] });
    refreshShop();
    const inp = $('form[data-form=shop-add] input'); if (inp) inp.focus();
  }
  else if (kind === 'cloud') submitCloud(form, e.submitter && e.submitter.value === 'up' ? 'up' : 'in');
  else if (kind === 'goal') {
    const p = readGoalForm(form);
    const r = calcGoal(p);
    saveSettings({ profile: p, goal: { kcal: r.kcal, p: r.p, f: r.f, c: r.c } });
    toast('Ціль оновлено');
    location.hash = '#/';
  } else if (kind === 'weight') {
    const kg = foods.round1(parseNum(form.kg.value));
    if (!(kg >= 20 && kg <= 400)) return toast('Перевір вагу');
    const d = form.d.value || dateKey();
    const w = { ...weights() };
    if (form.dataset.orig && form.dataset.orig !== d) delete w[form.dataset.orig];
    w[d] = kg;
    store.set('weights', w);
    const lastD = Object.keys(w).sort().pop();
    const s = settings();
    if (lastD === d && s.profile) saveSettings({ profile: { ...s.profile, weight: kg } });
    closeSheet(); render(); toast('Вагу записано 💛');
  } else if (kind === 'weight-goal') {
    const g = foods.round1(parseNum(form.goal.value));
    if (g >= 20 && g <= 400) store.set('weightGoal', g); else store.del('weightGoal');
    closeSheet(); render();
  } else if (kind === 'manual-code') {
    const code = $('#code').value.replace(/\D/g, '');
    if (code) handleCode(code, currentRoute().arg || mealByTime());
  }
});

document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') {
    state.query = t.value;
    state.offFor = '';
    refreshAddBody();
    scheduleOffSearch();
  } else if (t.id === 'rq') {
    state.rQuery = t.value;
    refreshRecipesBody();
  } else if (t.id === 'pq') {
    state.pQuery = t.value;
    $('#p-body').innerHTML = pantryBody();
  } else if (t.id === 'riq') {
    state.riQuery = t.value;
    riResults();
  } else if (t.closest('form[data-form=recipe]')) {
    readRecipeForm(t.closest('form[data-form=recipe]'));
    if (t.classList.contains('rd-g') || t.name === 'srv') { const b = $('#rd-nutr'); if (b) b.innerHTML = recipeFormNutr(); }
    saveRecipeDraft();
  } else if (t.closest('form[data-form=food]')) {
    saveFoodDraft(t.closest('form[data-form=food]'));
  } else if (t.id === 'qty' && state.sheet) {
    state.sheet.qty = parseNum(t.value);
    updateSheetTotals();
  }
});

document.addEventListener('change', e => {
  const t = e.target;
  if (t.closest('#goal-form')) {
    $('#goal-result').innerHTML = goalResult(calcGoal(readGoalForm(t.closest('#goal-form'))));
  }
  if (t.name === 'wunit') {
    // перемикаємо одиниці води одразу
    const s = settings();
    saveSettings({ water: { ...s.water, unit: t.value } });
    render();
  }
  if (t.dataset.actChange === 'import' && t.files[0]) importBackup(t.files[0]);
  if (t.dataset.actChange === 'photo' && t.files[0]) { scanPhoto(t.files[0], currentRoute().arg || mealByTime()); t.value = ''; }
  if (t.closest('form[data-form=food]') && t.type === 'radio') saveFoodDraft(t.closest('form[data-form=food]'));
  if (t.closest('form[data-form=recipe]') && t.type === 'radio') { readRecipeForm(t.closest('form[data-form=recipe]')); saveRecipeDraft(); }
});

document.addEventListener('pointerdown', e => { if (e.target.closest('#wchart')) chartHover(e.clientX); });
document.addEventListener('pointermove', e => { if (e.target.closest('#wchart')) chartHover(e.clientX); });

document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'q') {
    e.preventDefault();
    e.target.blur();
    if (state.query.trim().length >= 2) runOffSearch(state.query.trim());
  }
  if (e.key === 'Enter' && e.target.id === 'qty') { e.preventDefault(); saveSheet(); }
  if (e.key === 'Enter' && (e.target.id === 'rq' || e.target.id === 'pq')) { e.preventDefault(); e.target.blur(); }
  if (e.key === 'Enter' && e.target.id === 'riq') {
    e.preventDefault();
    const first = $('#ri-res [data-act=rd-ing-add]');
    if (first) addRecipeIng(first.dataset.fid);
  }
});

// ---------- Резервна копія ----------
async function exportBackup() {
  const data = JSON.stringify(store.exportAll());
  const name = `sonya-backup-${dateKey()}.json`;
  const file = new File([data], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Резервна копія' }); store.set('lastBackup', Date.now()); render(); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  store.set('lastBackup', Date.now());
}

async function importBackup(file) {
  try {
    const obj = JSON.parse(await file.text());
    if (!confirm('Відновити дані з файлу? Поточні записи з тими самими датами буде замінено.')) return;
    await store.importAll(obj);
    toast('Дані відновлено');
    render();
  } catch (e) {
    toast('Не вдалося прочитати файл');
  }
}

// ---------- Запуск ----------
window.addEventListener('hashchange', () => { closeSheet(); render(); });
document.addEventListener('visibilitychange', () => {
  // Якщо застосунок відкрили наступного дня — показуємо новий день.
  if (document.visibilityState === 'visible') {
    const today = dateKey();
    if (state.lastSeenDay && state.lastSeenDay !== today && state.date === state.lastSeenDay) { state.date = today; render(); }
    state.lastSeenDay = today;
    // Повертаємось на екран сканера — вмикаємо камеру знову.
    if (currentRoute().name === 'scan' && !state.stopScan) render();
  } else {
    stopScan();
  }
});

// ---------- Потягни вниз, щоб оновити ----------
async function refreshApp() {
  try {
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (reg) await reg.update().catch(() => {});
    if (window.caches) {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    }
  } catch (e) { /* все одно перезавантажуємо */ }
  location.reload();
}

(function pullToRefresh() {
  const ptr = document.createElement('div');
  ptr.id = 'ptr';
  ptr.innerHTML = `<span class="ptr-icon">${ICON.repeat}</span><span class="ptr-text">Потягни, щоб оновити</span>`;
  document.body.appendChild(ptr);
  const LIMIT = 80;
  let startY = null, dy = 0, busy = false;
  const allowed = () => !busy && window.scrollY <= 0 && !$('#sheet').classList.contains('open') && currentRoute().name !== 'scan';
  document.addEventListener('touchstart', e => {
    startY = allowed() && e.touches.length === 1 ? e.touches[0].clientY : null;
    dy = 0;
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (startY == null) return;
    dy = e.touches[0].clientY - startY;
    if (dy <= 0 || window.scrollY > 0) { ptr.style.transform = ''; ptr.classList.remove('show'); return; }
    const d = Math.min(dy * 0.5, LIMIT + 20);
    ptr.classList.add('show');
    ptr.style.transform = `translate(-50%, ${d}px)`;
    ptr.querySelector('.ptr-icon').style.transform = `rotate(${d * 3}deg)`;
    ptr.querySelector('.ptr-text').textContent = d >= LIMIT ? 'Відпусти, щоб оновити' : 'Потягни, щоб оновити';
  }, { passive: true });
  document.addEventListener('touchend', () => {
    if (startY == null) return;
    const d = Math.min(dy * 0.5, LIMIT + 20);
    startY = null;
    if (d >= LIMIT) {
      busy = true;
      ptr.classList.add('spin');
      ptr.querySelector('.ptr-text').textContent = 'Оновлюю…';
      refreshApp();
    } else {
      ptr.classList.remove('show');
      ptr.style.transform = '';
    }
  }, { passive: true });
})();

(async function start() {
  try { await store.loadAll(); } catch (e) { console.error(e); }
  state.lastSeenDay = dateKey();
  render();
  cloud.init({
    // Прийшли нові дані з хмари: оновлюємо екран, якщо Соня зараз нічого не заповнює.
    onRemoteChange: () => {
      const name = currentRoute().name;
      if (state.sheet || state.formDirty || ['scan', 'food', 'goal', 'recipe-new', 'recipe-edit'].includes(name)) return;
      if (name === 'settings') { refreshCloudCard(); return; }
      render();
    },
    onStatusChange: () => refreshCloudCard(),
  });
  if ('serviceWorker' in navigator) {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(reg => reg.update()).catch(() => {});
    // Коли приходить нова версія — тихо перезавантажуємо один раз.
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloaded || state.sheet || currentRoute().name === 'scan' || state.formDirty) return;
      reloaded = true;
      location.reload();
    });
  }
})();
