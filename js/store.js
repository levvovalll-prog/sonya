// Сховище даних: усе зберігається на телефоні (IndexedDB).
// Для простоти: маленьке сховище "ключ → значення" + копія в пам'яті.
// Для хмари (cloud.js) окремо пам'ятаємо, коли кожен ключ змінювався
// і чи відправлена зміна в хмару (службовий ключ META).

const DB_NAME = 'sonya';
const STORE = 'kv';
const META = '_meta';
let dbPromise = null;
const cache = new Map();
let meta = {};            // key → { t: час зміни, dirty: ще не в хмарі, del: видалено }
const listeners = new Set();

// Ці ключі стосуються лише цього телефона — у хмару не йдуть.
const LOCAL_ONLY = new Set(['hideInstall', 'backupNag', 'firstSeen', 'lastBackup', 'foodDraft', 'recipeDraft', 'cloudEmail']);
export const isSyncable = k => !k.startsWith('_') && !LOCAL_ONLY.has(k);

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function tx(mode, fn) {
  return openDb().then(db => new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const s = t.objectStore(STORE);
    const out = fn(s);
    t.oncomplete = () => resolve(out && out.result !== undefined ? out.result : out);
    t.onerror = () => reject(t.error);
  }));
}

let metaTimer = null;
function saveMeta() {
  clearTimeout(metaTimer);
  metaTimer = setTimeout(() => tx('readwrite', s => s.put(meta, META)).catch(() => {}), 300);
}

// Завантажує все в пам'ять (даних небагато, це швидко).
export async function loadAll() {
  await tx('readonly', s => {
    const req = s.openCursor();
    req.onsuccess = () => {
      const c = req.result;
      if (c) {
        if (c.key === META) meta = c.value || {};
        else cache.set(c.key, c.value);
        c.continue();
      }
    };
    return null;
  });
  // Просимо Safari не видаляти дані.
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }
}

export function get(key, fallback) {
  return cache.has(key) ? cache.get(key) : fallback;
}

function touch(key, del) {
  if (!isSyncable(key)) return;
  meta[key] = { t: Date.now(), dirty: true, ...(del ? { del: true } : {}) };
  saveMeta();
  listeners.forEach(fn => fn(key));
}

export function set(key, value) {
  cache.set(key, value);
  touch(key, false);
  return tx('readwrite', s => s.put(value, key)).catch(e => console.error('save failed', e));
}

export function del(key) {
  const had = cache.has(key);
  cache.delete(key);
  if (had) touch(key, true);
  return tx('readwrite', s => s.delete(key));
}

export function keys() {
  return [...cache.keys()];
}

// ---------- Для хмари ----------
export function onChange(fn) { listeners.add(fn); }
export function metaOf(key) { return meta[key] || { t: 0 }; }
export function syncKeys() {
  return [...new Set([...cache.keys(), ...Object.keys(meta)])].filter(isSyncable);
}
// Зміна прийшла з хмари: записуємо, не позначаючи як «треба відправити».
export function applyRemote(key, value, t, deleted) {
  if (deleted) { cache.delete(key); tx('readwrite', s => s.delete(key)).catch(() => {}); }
  else { cache.set(key, value); tx('readwrite', s => s.put(value, key)).catch(() => {}); }
  meta[key] = { t, ...(deleted ? { del: true } : {}) };
  saveMeta();
}
// Хмара підтвердила збереження версії з часом t.
export function markClean(key, t) {
  const m = meta[key];
  if (m && m.t === t && m.dirty) { delete m.dirty; saveMeta(); }
}
// Старі дані (до хмари) не мають часу змін — даємо їм «дуже давній» час.
export function ensureMeta(key) {
  if (!meta[key]) { meta[key] = { t: 1, dirty: true }; saveMeta(); }
  return meta[key];
}

// Резервна копія: усі дані одним JSON.
export function exportAll() {
  const data = {};
  for (const [k, v] of cache) data[k] = v;
  return { app: 'sonya', version: 1, exportedAt: new Date().toISOString(), data };
}

export async function importAll(obj) {
  if (!obj || obj.app !== 'sonya' || !obj.data) throw new Error('bad file');
  for (const [k, v] of Object.entries(obj.data)) await set(k, v);
}
