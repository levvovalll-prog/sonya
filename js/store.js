// Сховище даних: усе зберігається на телефоні (IndexedDB).
// Для простоти: маленьке сховище "ключ → значення" + копія в пам'яті.

const DB_NAME = 'sonya';
const STORE = 'kv';
let dbPromise = null;
const cache = new Map();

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

// Завантажує все в пам'ять (даних небагато, це швидко).
export async function loadAll() {
  await tx('readonly', s => {
    const req = s.openCursor();
    req.onsuccess = () => {
      const c = req.result;
      if (c) { cache.set(c.key, c.value); c.continue(); }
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

export function set(key, value) {
  cache.set(key, value);
  return tx('readwrite', s => s.put(value, key)).catch(e => console.error('save failed', e));
}

export function del(key) {
  cache.delete(key);
  return tx('readwrite', s => s.delete(key));
}

export function keys() {
  return [...cache.keys()];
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
