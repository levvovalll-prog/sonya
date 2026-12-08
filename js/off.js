// Open Food Facts — відкрита світова база продуктів (безкоштовно, без ключа).
const API = 'https://world.openfoodfacts.org';
const FIELDS = 'code,product_name,product_name_uk,product_name_en,generic_name,brands,nutriments,serving_quantity,quantity';

function num(x) {
  const n = typeof x === 'string' ? parseFloat(x.replace(',', '.')) : x;
  return Number.isFinite(n) ? n : null;
}

export function toFood(p) {
  if (!p) return null;
  const n = p.nutriments || {};
  let kcal = num(n['energy-kcal_100g']);
  if (kcal == null && num(n['energy_100g']) != null) kcal = num(n['energy_100g']) / 4.184;
  const name = (p.product_name_uk || p.product_name || p.product_name_en || p.generic_name || '').trim();
  const food = {
    id: 'o:' + p.code,
    src: 'off',
    barcode: p.code,
    name: name || 'Продукт ' + p.code,
    brand: (p.brands || '').split(',')[0].trim() || undefined,
    kcal: kcal == null ? null : Math.round(kcal),
    p: num(n.proteins_100g) ?? 0,
    f: num(n.fat_100g) ?? 0,
    c: num(n.carbohydrates_100g) ?? 0,
  };
  const sq = num(p.serving_quantity);
  if (sq && sq > 0 && sq < 2000) food.serving = Math.round(sq);
  if (/\b(ml|мл|l|л|cl)\b/i.test(p.quantity || '')) food.l = 1;
  if (!food.brand) delete food.brand;
  return food;
}

async function getJson(url, ms = 12000) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}

// Пошук продукту за штрих-кодом. Повертає food або null (не знайдено).
export async function byBarcode(code) {
  const data = await getJson(`${API}/api/v2/product/${encodeURIComponent(code)}.json?fields=${FIELDS}`);
  if (!data || data.status !== 1 || !data.product) return null;
  return toFood({ code, ...data.product });
}

// Пошук за назвою.
export async function search(query) {
  const url = `${API}/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=30&fields=${FIELDS}`;
  const data = await getJson(url, 15000);
  return (data.products || [])
    .map(toFood)
    .filter(f => f && f.kcal != null && f.name && !f.name.startsWith('Продукт '));
}
