// Хмарне збереження: Firebase (вхід за email і паролем + Firestore).
// Кожен ключ сховища — окремий документ users/{uid}/kv/{ключ} з полями
//   j — значення у вигляді JSON, t — час зміни, del — ключ видалено.
// При конфлікті перемагає новіша зміна. Без інтернету все працює як раніше,
// а зміни доїдуть у хмару, щойно зʼявиться звʼязок.
import * as store from './store.js';
import { firebaseConfig } from './firebase-config.js';

const SDK = 'https://www.gstatic.com/firebasejs/13.4.0/';

let fb = null;          // { auth, db, A, F }
let loading = null;
let unsub = null;
let pushTimer = null;
let onRemote = () => {};
let onStatus = () => {};

export const status = { state: 'off', email: '', lastSync: 0, error: '' };
function setStatus(patch) { Object.assign(status, patch); onStatus(status); }

export function init({ onRemoteChange, onStatusChange }) {
  onRemote = onRemoteChange || onRemote;
  onStatus = onStatusChange || onStatus;
  store.onChange(() => schedulePush());
  window.addEventListener('online', () => { if (fb && fb.auth.currentUser) fullSync(); });
  // Вантажимо Firebase лише якщо вже колись входили на цьому телефоні.
  const email = store.get('cloudEmail', '');
  if (email) { setStatus({ state: 'loading', email }); load().catch(() => setStatus({ state: 'offline' })); }
}

async function load() {
  if (fb) return fb;
  if (loading) return loading;
  loading = (async () => {
    const [appM, A, F] = await Promise.all([
      import(SDK + 'firebase-app.js'),
      import(SDK + 'firebase-auth.js'),
      import(SDK + 'firebase-firestore.js'),
    ]);
    const app = appM.initializeApp(firebaseConfig);
    const auth = A.initializeAuth(app, { persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence] });
    auth.languageCode = 'uk';
    const db = F.getFirestore(app);
    fb = { auth, db, A, F };
    A.onAuthStateChanged(auth, handleUser);
    return fb;
  })();
  try { return await loading; } catch (e) { loading = null; throw e; }
}

function handleUser(user) {
  if (unsub) { unsub(); unsub = null; }
  if (!user) {
    setStatus({ state: 'signed-out', email: '' });
    return;
  }
  store.set('cloudEmail', user.email || '');
  setStatus({ state: 'syncing', email: user.email || '', error: '' });
  fullSync();
}

const col = () => fb.F.collection(fb.db, 'users', fb.auth.currentUser.uid, 'kv');

function applyDoc(key, d) {
  if (!store.isSyncable(key) || !d || typeof d.t !== 'number') return false;
  const m = store.metaOf(key);
  if (d.t <= (m.t || 0)) return false;
  let value;
  if (!d.del) { try { value = JSON.parse(d.j); } catch (e) { return false; } }
  store.applyRemote(key, value, d.t, !!d.del);
  return true;
}

let syncing = false;
async function fullSync() {
  if (!fb || !fb.auth.currentUser || syncing) return;
  syncing = true;
  setStatus({ state: 'syncing' });
  try {
    const snap = await fb.F.getDocs(col());
    const remote = new Map();
    snap.forEach(doc => remote.set(doc.id, doc.data()));
    let changed = false;
    for (const [k, d] of remote) if (applyDoc(k, d)) changed = true;
    // Відправляємо те, чого в хмарі немає або що новіше.
    const jobs = [];
    for (const k of store.syncKeys()) {
      const m = store.ensureMeta(k);
      const r = remote.get(k);
      if (!r || m.t > r.t) jobs.push(pushKey(k));
    }
    await Promise.all(jobs);
    if (changed) onRemote();
    setStatus({ state: 'ok', lastSync: Date.now(), error: '' });
    listen();
  } catch (e) {
    console.error('sync', e);
    setStatus({ state: navigator.onLine ? 'error' : 'offline', error: e.code || e.message || '' });
  } finally {
    syncing = false;
  }
}

// Живі оновлення: якщо Соня внесла щось на іншому пристрої.
function listen() {
  if (unsub || !fb.auth.currentUser) return;
  unsub = fb.F.onSnapshot(col(), snap => {
    let changed = false;
    snap.docChanges().forEach(ch => {
      if (ch.type === 'removed' || ch.doc.metadata.hasPendingWrites) return;
      if (applyDoc(ch.doc.id, ch.doc.data())) changed = true;
    });
    if (changed) { setStatus({ lastSync: Date.now() }); onRemote(); }
  }, e => { console.error('listen', e); unsub = null; });
}

function pushKey(key) {
  const m = store.metaOf(key);
  const t = m.t || 1;
  const data = m.del ? { del: true, t } : { j: JSON.stringify(store.get(key, null)), t };
  return fb.F.setDoc(fb.F.doc(col(), key), data).then(() => store.markClean(key, t));
}

function schedulePush() {
  if (!fb || !fb.auth.currentUser) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(async () => {
    const dirty = store.syncKeys().filter(k => store.metaOf(k).dirty);
    if (!dirty.length) return;
    try {
      await Promise.all(dirty.map(pushKey));
      setStatus({ state: 'ok', lastSync: Date.now(), error: '' });
    } catch (e) {
      console.error('push', e);
    }
  }, 800);
}

// ---------- Вхід / реєстрація ----------
const ERRORS = {
  'auth/invalid-email': 'Перевір email — схоже, у ньому помилка.',
  'auth/invalid-credential': 'Неправильний email або пароль.',
  'auth/wrong-password': 'Неправильний пароль.',
  'auth/user-not-found': 'Такого акаунта немає. Можна створити новий.',
  'auth/email-already-in-use': 'Такий акаунт уже є — просто увійди.',
  'auth/weak-password': 'Пароль закороткий: потрібно щонайменше 6 символів.',
  'auth/missing-password': 'Введи пароль.',
  'auth/network-request-failed': 'Немає інтернету. Спробуй, коли зʼявиться звʼязок.',
  'auth/too-many-requests': 'Забагато спроб. Зачекай кілька хвилин.',
};
export function errorText(e) {
  if (e && ERRORS[e.code]) return ERRORS[e.code];
  if (!navigator.onLine) return ERRORS['auth/network-request-failed'];
  return 'Щось пішло не так. Спробуй ще раз.';
}

export async function signIn(email, password) {
  const { auth, A } = await load();
  await A.signInWithEmailAndPassword(auth, email, password);
}
export async function signUp(email, password) {
  const { auth, A } = await load();
  await A.createUserWithEmailAndPassword(auth, email, password);
}
export async function resetPassword(email) {
  const { auth, A } = await load();
  await A.sendPasswordResetEmail(auth, email);
}
export async function signOut() {
  if (!fb) return;
  await fb.A.signOut(fb.auth);
  store.del('cloudEmail');
}
export function syncNow() { return fullSync(); }
