// Сканер штрих-кодів через камеру.
// Якщо браузер вміє розпізнавати сам (BarcodeDetector) — використовуємо його,
// інакше — бібліотеку ZXing (вона працює і в Safari на iPhone).

let zxingLoading = null;
function loadZxing() {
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

function validEan(code) {
  if (!/^\d{8}$|^\d{12,14}$/.test(code)) return /^[0-9A-Za-z\-]{4,}$/.test(code);
  const d = code.split('').map(Number);
  const check = d.pop();
  let sum = 0;
  d.reverse().forEach((n, i) => { sum += n * (i % 2 === 0 ? 3 : 1); });
  return (10 - (sum % 10)) % 10 === check;
}

export async function startScanner(video, onCode) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('no-camera-api');
  }
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
  });

  let stopped = false;
  let last = null;
  const emit = (code) => {
    if (stopped || !code || !validEan(code)) return;
    // Для надійності приймаємо код, коли він прочитався двічі поспіль.
    if (last === code) { stop(); onCode(code); }
    last = code;
  };

  let timer = null;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    clearInterval(timer);
    stream.getTracks().forEach(t => t.stop());
    video.srcObject = null;
  };

  let native = false;
  if ('BarcodeDetector' in window) {
    try {
      const fmts = await window.BarcodeDetector.getSupportedFormats();
      native = fmts.includes('ean_13');
    } catch (e) { native = false; }
  }

  video.setAttribute('playsinline', '');
  video.muted = true;

  if (native) {
    video.srcObject = stream;
    await video.play().catch(() => {});
    const det = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'] });
    let busy = false;
    timer = setInterval(async () => {
      if (busy || stopped || video.readyState < 2) return;
      busy = true;
      try {
        const res = await det.detect(video);
        if (res && res[0]) emit(res[0].rawValue);
      } catch (e) { /* ignore */ }
      busy = false;
    }, 150);
  } else {
    video.srcObject = stream;
    await video.play().catch(() => {});
    const ZXing = await loadZxing();
    if (stopped) return stop;
    const hints = new Map();
    hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [
      ZXing.BarcodeFormat.EAN_13, ZXing.BarcodeFormat.EAN_8,
      ZXing.BarcodeFormat.UPC_A, ZXing.BarcodeFormat.UPC_E, ZXing.BarcodeFormat.CODE_128,
    ]);
    hints.set(ZXing.DecodeHintType.TRY_HARDER, true);
    const mf = new ZXing.MultiFormatReader();
    mf.setHints(hints);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    // Беремо середню смугу кадру (там рамка) і зменшуємо — так швидше.
    timer = setInterval(() => {
      if (stopped || video.readyState < 2 || !video.videoWidth) return;
      const vw = video.videoWidth, vh = video.videoHeight;
      const sh = Math.round(vh * 0.6), sy = Math.round((vh - sh) / 2);
      const scale = Math.min(1, 960 / vw);
      canvas.width = Math.round(vw * scale);
      canvas.height = Math.round(sh * scale);
      ctx.drawImage(video, 0, sy, vw, sh, 0, 0, canvas.width, canvas.height);
      try {
        const bmp = new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(new ZXing.HTMLCanvasElementLuminanceSource(canvas)));
        emit(mf.decode(bmp).getText());
      } catch (e) { /* у кадрі ще немає коду */ }
      finally { mf.reset(); }
    }, 180);
  }
  return stop;
}
