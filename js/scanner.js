// Сканер штрих-кодів.
// 1) Живе відео з камери: кадри розпізнає zxing-cpp (WebAssembly) — сильний і швидкий,
//    запасний варіант — ZXing на JavaScript.
// 2) Запасний спосіб: фото штрих-коду звичайною камерою iPhone (вона фокусується зблизька).

const WASM_FORMATS = ['EAN13', 'EAN8', 'UPCA', 'UPCE', 'Code128'];
let wasmLoading = null;
function loadWasm() {
  if (!wasmLoading) {
    wasmLoading = new Promise((resolve, reject) => {
      if (typeof WebAssembly !== 'object') return reject(new Error('no wasm'));
      const s = document.createElement('script');
      s.src = './vendor/zxing-wasm.js';
      s.onload = () => {
        const Z = window.ZXingWASM;
        if (!Z) return reject(new Error('no ZXingWASM'));
        Promise.resolve(Z.prepareZXingModule({
          overrides: { locateFile: (path, prefix) => path.endsWith('.wasm') ? new URL('./vendor/zxing_reader.wasm', location.href).href : prefix + path },
          fireImmediately: true,
        })).then(() => resolve(Z), reject);
      };
      s.onerror = () => reject(new Error('wasm script failed'));
      document.head.appendChild(s);
    }).catch(e => { wasmLoading = null; throw e; });
  }
  return wasmLoading;
}

async function wasmRead(Z, input, opts = {}) {
  const res = await Z.readBarcodes(input, {
    formats: WASM_FORMATS, tryHarder: true, tryRotate: true, tryInvert: false, tryDownscale: true,
    maxNumberOfSymbols: 1, ...opts,
  });
  const ok = res && res.find(r => r.isValid && r.text);
  return ok ? ok.text : null;
}

let zxingLoading = null;
export function loadZxing() {
  if (window.ZXing) return Promise.resolve(window.ZXing);
  if (!zxingLoading) {
    zxingLoading = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = './vendor/zxing.min.js';
      s.onload = () => resolve(window.ZXing);
      s.onerror = () => { zxingLoading = null; reject(new Error('zxing load failed')); };
      document.head.appendChild(s);
    });
  }
  return zxingLoading;
}

function isEan(code) { return /^\d{8}$|^\d{12,14}$/.test(code); }

function validCode(code) {
  if (!isEan(code)) return /^[0-9A-Za-z\-]{4,}$/.test(code);
  const d = code.split('').map(Number);
  const check = d.pop();
  let sum = 0;
  d.reverse().forEach((n, i) => { sum += n * (i % 2 === 0 ? 3 : 1); });
  return (10 - (sum % 10)) % 10 === check;
}

function makeReader(ZXing) {
  const hints = new Map();
  hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [
    ZXing.BarcodeFormat.EAN_13, ZXing.BarcodeFormat.EAN_8,
    ZXing.BarcodeFormat.UPC_A, ZXing.BarcodeFormat.UPC_E, ZXing.BarcodeFormat.CODE_128,
  ]);
  hints.set(ZXing.DecodeHintType.TRY_HARDER, true);
  const mf = new ZXing.MultiFormatReader();
  mf.setHints(hints);
  return mf;
}

// Малює частину джерела (відео або фото) на canvas, за потреби повернуту на 90°, і пробує розпізнати.
function decodeRegion(ZXing, mf, canvas, ctx, src, sx, sy, sw, sh, maxW, rotate) {
  const scale = Math.min(1, maxW / sw);
  const w = Math.max(1, Math.round(sw * scale));
  const h = Math.max(1, Math.round(sh * scale));
  if (rotate) {
    canvas.width = h; canvas.height = w;
    ctx.setTransform(0, 1, -1, 0, h, 0);
  } else {
    canvas.width = w; canvas.height = h;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  ctx.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  try {
    const bmp = new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(new ZXing.HTMLCanvasElementLuminanceSource(canvas)));
    return mf.decode(bmp).getText();
  } catch (e) {
    return null;
  } finally {
    mf.reset();
  }
}

export async function startScanner(video, onCode) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    const err = new Error('no-camera-api');
    err.name = 'NoCameraApi';
    throw err;
  }
  video.setAttribute('playsinline', '');
  video.setAttribute('muted', '');
  video.muted = true;

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
    });
  } catch (e) {
    if (e && e.name === 'NotAllowedError') throw e;
    // Повторна спроба з найпростішими налаштуваннями.
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment' } });
  }

  let stopped = false;
  let last = null;
  let timer = null;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    clearInterval(timer);
    clearTimeout(timer);
    stream.getTracks().forEach(t => t.stop());
    video.srcObject = null;
  };
  const emit = (code) => {
    if (stopped || !code || !validCode(code)) return;
    // Штрих-коди EAN мають контрольну цифру — одного прочитання досить.
    // Інші коди приймаємо, коли вони прочитались двічі поспіль.
    if (isEan(code) || last === code) { stop(); onCode(code); }
    last = code;
  };

  video.srcObject = stream;
  await video.play().catch(() => {});

  // Невелике наближення: так телефон можна тримати далі, і камера краще фокусується.
  const track = stream.getVideoTracks()[0];
  try {
    const caps = track.getCapabilities ? track.getCapabilities() : {};
    const adv = {};
    if (caps.focusMode && caps.focusMode.includes('continuous')) adv.focusMode = 'continuous';
    if (caps.zoom && caps.zoom.max >= 1.6) adv.zoom = Math.min(2, caps.zoom.max);
    if (Object.keys(adv).length) await track.applyConstraints({ advanced: [adv] });
  } catch (e) { /* не всі камери це підтримують */ }

  let native = null;
  if ('BarcodeDetector' in window) {
    try {
      const fmts = await window.BarcodeDetector.getSupportedFormats();
      if (fmts.includes('ean_13')) native = new window.BarcodeDetector({ formats: fmts.filter(f => ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'].includes(f)) });
    } catch (e) { native = null; }
  }

  // Основний спосіб — zxing-cpp (WebAssembly).
  let Z = null;
  try { Z = await loadWasm(); } catch (e) { Z = null; }
  if (stopped) return stop;
  if (Z) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    let n = 0;
    const loop = async () => {
      if (stopped) return;
      if (video.readyState >= 2 && video.videoWidth) {
        const vw = video.videoWidth, vh = video.videoHeight;
        n++;
        // Чергуємо: середня смуга у високій чіткості / майже весь кадр.
        const big = n % 2 === 0;
        const sw = Math.round(vw * (big ? 1 : 0.9)), sh = Math.round(vh * (big ? 1 : 0.55));
        const scale = Math.min(1, (big ? 1280 : 1600) / sw);
        canvas.width = Math.round(sw * scale); canvas.height = Math.round(sh * scale);
        ctx.drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, canvas.width, canvas.height);
        try {
          const code = await wasmRead(Z, ctx.getImageData(0, 0, canvas.width, canvas.height));
          if (code) emit(code);
        } catch (e) { /* ignore */ }
      }
      if (!stopped) timer = setTimeout(loop, 60);
    };
    loop();
    return stop;
  }

  if (native) {
    let busy = false;
    timer = setInterval(async () => {
      if (busy || stopped || video.readyState < 2) return;
      busy = true;
      try {
        const res = await native.detect(video);
        if (res && res[0]) emit(res[0].rawValue);
      } catch (e) { /* ignore */ }
      busy = false;
    }, 150);
    return stop;
  }

  const ZXing = await loadZxing();
  if (stopped) return stop;
  const mf = makeReader(ZXing);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  let n = 0;
  timer = setInterval(() => {
    if (stopped || video.readyState < 2 || !video.videoWidth) return;
    const vw = video.videoWidth, vh = video.videoHeight;
    n++;
    let code;
    if (n % 3 === 0) {
      // Повернутий штрих-код (вертикальний на упаковці).
      const sw = Math.round(vw * 0.6), sh = Math.round(vh * 0.9);
      code = decodeRegion(ZXing, mf, canvas, ctx, video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 1280, true);
    } else {
      // Середня частина кадру, де рамка, у високій чіткості.
      const sw = Math.round(vw * 0.9), sh = Math.round(vh * (n % 3 === 1 ? 0.45 : 0.8));
      code = decodeRegion(ZXing, mf, canvas, ctx, video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 1400, false);
    }
    if (code) emit(code);
  }, 160);
  return stop;
}

// Розпізнавання зі знятого фото.
export async function decodeImageFile(file) {
  try {
    const Z = await loadWasm();
    const code = await wasmRead(Z, file);
    if (code && validCode(code)) return code;
  } catch (e) { /* спробуємо інший спосіб */ }
  const ZXing = await loadZxing();
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = url;
    });
    const W = img.naturalWidth, H = img.naturalHeight;
    const mf = makeReader(ZXing);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const tries = [];
    for (const maxW of [1400, 900, 2200]) {
      tries.push([0, 0, W, H, maxW, false]);
      tries.push([W * 0.15, H * 0.25, W * 0.7, H * 0.5, maxW, false]);
      tries.push([0, 0, W, H, maxW, true]);
    }
    for (const [sx, sy, sw, sh, maxW, rot] of tries) {
      const code = decodeRegion(ZXing, mf, canvas, ctx, img, sx, sy, sw, sh, maxW, rot);
      if (code && validCode(code)) return code;
    }
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
