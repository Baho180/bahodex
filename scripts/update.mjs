// Täglicher Preis- und Bild-Abgleich für bahodex.com
// - liest data/collection.csv (Collectr-Export)
// - ordnet neue Artikel automatisch TCGplayer-Produkten zu (data/map.json)
// - holt die aktuellen TCGplayer-Marktpreise von tcgcsv.com (data/prices.json)
// - holt den USD→TRY-Kurs
// - lädt fehlende Produktbilder nach img/
import fs from "node:fs/promises";
import { parseCSV, rowKey } from "./csv.mjs";
import { cutout } from "./cutout.mjs";

const BASE = "https://tcgcsv.com/tcgplayer";
const UA = { headers: { "User-Agent": "bahodex-site-updater" } };
const getJSON = async (u) => { const r = await fetch(u, UA); if (!r.ok) throw new Error(`${r.status} ${u}`); return r.json(); };
const norm = (s) => String(s).toLowerCase().replace(/\((jp|cn|en)\)/g, "").replace(/[^a-z0-9]/g, "");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const rows = parseCSV(await fs.readFile("data/collection.csv", "utf8"));
const map = JSON.parse(await fs.readFile("data/map.json", "utf8").catch(() => "{}"));

// ---------- 1. neue Artikel zuordnen ----------
const groups = {};
const products = {};
async function loadGroups(cat) { return (groups[cat] ??= (await getJSON(`${BASE}/${cat}/groups`)).results); }
async function loadProducts(cat, gid) { return (products[`${cat}/${gid}`] ??= (await getJSON(`${BASE}/${cat}/${gid}/products`)).results); }
const numOf = (p) => (p.extendedData || []).find((e) => e.name === "Number")?.value || "";

async function autoMatch(r) {
  const jp = /\((JP)\)|JP\b/.test(r["Product Name"] + " " + r.Set);
  const cats = jp ? [85, 3] : [3, 85];
  const set = norm(r.Set), name = norm(r["Product Name"]), num = r["Card Number"].trim();
  for (const cat of cats) {
    const gs = (await loadGroups(cat)).filter((g) => { const a = norm(g.name); return a === set || a.endsWith(set) || a.includes(set); });
    for (const g of gs) {
      const ps = await loadProducts(cat, g.groupId);
      let hits;
      if (num) {
        const base = num.split("/")[0].replace(/^0+/, "");
        hits = ps.filter((p) => { const pn = numOf(p); return pn && (pn === num || pn.split("/")[0].replace(/^0+/, "") === base); });
        if (hits.length > 1) { const h2 = hits.filter((p) => norm(p.name).includes(name.slice(0, 6))); if (h2.length) hits = h2; }
      } else {
        hits = ps.filter((p) => norm(p.name) === name);
      }
      if (hits.length) return { pid: hits[0].productId, cat, gid: g.groupId };
    }
  }
  return { pid: null };
}

let newMatches = 0;
for (const r of rows) {
  const k = rowKey(r);
  if (k in map) continue;
  try { map[k] = await autoMatch(r); newMatches++; console.log("match", k, "→", map[k].pid); }
  catch (e) { console.warn("match failed", k, e.message); }
}
await fs.writeFile("data/map.json", JSON.stringify(map, null, 2) + "\n");

// ---------- 2. Preise ----------
const needed = new Map();
for (const r of rows) { const m = map[rowKey(r)]; if (m?.pid) needed.set(`${m.cat}/${m.gid}`, true); }
const prices = {};
for (const key of needed.keys()) {
  try {
    const px = (await getJSON(`${BASE}/${key}/prices`)).results;
    for (const p of px) {
      if (p.marketPrice == null) continue;
      (prices[p.productId] ??= {})[p.subTypeName] = p.marketPrice;
    }
  } catch (e) { console.warn("prices failed", key, e.message); }
  await sleep(200);
}
const pids = new Set(rows.map((r) => map[rowKey(r)]?.pid).filter(Boolean));
const keep = Object.fromEntries(Object.entries(prices).filter(([id]) => pids.has(+id)));

// ---------- 3. Kurs ----------
let usdTry = null;
try { usdTry = (await getJSON("https://open.er-api.com/v6/latest/USD")).rates.TRY; } catch (e) { console.warn("fx failed", e.message); }
const old = JSON.parse(await fs.readFile("data/prices.json", "utf8").catch(() => "{}"));
await fs.writeFile("data/prices.json", JSON.stringify({
  updated: new Date().toISOString().slice(0, 10),
  source: "TCGplayer market price via tcgcsv.com",
  usdTry: usdTry ? Math.round(usdTry * 100) / 100 : old.usdTry ?? null,
  p: keep
}, null, 1) + "\n");

// ---------- 4. Bilder (freigestellt, transparenter Hintergrund) ----------
await fs.mkdir("img", { recursive: true });
for (const pid of pids) {
  const out = `img/${pid}.webp`;
  if (await fs.stat(out).catch(() => null)) continue;
  let buf = null;
  const local = `img/${pid}.jpg`;
  if (await fs.stat(local).catch(() => null)) buf = await fs.readFile(local);
  else for (const size of ["in_1000x1000", "400w", "200w"]) {
    const r = await fetch(`https://tcgplayer-cdn.tcgplayer.com/product/${pid}_${size}.jpg`, UA);
    if (r.ok) { buf = Buffer.from(await r.arrayBuffer()); break; }
  }
  if (!buf) { console.warn("no image", pid); continue; }
  try { await cutout(buf, out); console.log("img", out); } catch (e) { console.warn("cutout failed", pid, e.message); }
  await fs.rm(local, { force: true });
}
// ---------- 5. Bilder aus eigener Quelle (map.json: imgUrl + img) ----------
for (const [k, m] of Object.entries(map)) {
  if (!m.imgUrl || !m.img) continue;
  if (await fs.stat(m.img).catch(() => null)) continue;
  try { const r = await fetch(m.imgUrl, UA); if (!r.ok) throw new Error(r.status); await cutout(Buffer.from(await r.arrayBuffer()), m.img); console.log("img", m.img); }
  catch (e) { console.warn("img failed", k, e.message); }
}
console.log(`rows ${rows.length}, new matches ${newMatches}, priced ${Object.keys(keep).length}, usdTry ${usdTry}`);
