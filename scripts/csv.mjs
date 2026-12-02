// Kleiner CSV-Parser (Anführungszeichen, Kommas in Zahlen wie "1,171.8")
export function parseCSV(text) {
  const out = []; let row = [], cur = "", q = false;
  text = text.replace(/^﻿/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); out.push(row); row = []; cur = ""; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); out.push(row); }
  const [head, ...rest] = out.filter((r) => r.some((x) => x.trim()));
  const h = head.map((x) => x.trim().replace(/ \(As of .*\)$/, ""));
  return rest.map((r) => Object.fromEntries(h.map((k, i) => [k, (r[i] ?? "").trim()])));
}
export const rowKey = (r) => `${r.Set}|${r["Product Name"]}|${r["Card Number"]}`;
