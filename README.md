# Bahodex · Pokémon TCG Türkiye

Showcase-Seite für die Sammlung (PSA Slabs, Raw-Karten, Sealed) unter **https://bahodex.com**.

## Karte hinzufügen oder ändern
Alles steht oben im `<script>` von `index.html`:

- `CFG` – WhatsApp-Nummer, Instagram, Aufschlag (`markup: 1.4`), Kurs USD→TL, Datum der Preise
- `ITEMS` – die Sammlung. Ein Eintrag sieht so aus:

```js
{id:"charizard-base-psa8", cat:"psa", name:"Charizard", set:"Base Set Unlimited", no:"4/102",
 grade:"PSA 8", pc:1150, c:"#f08030", status:"satilik", added:12, img:"img/charizard-psa8.jpg"}
```

| Feld | Bedeutung |
|---|---|
| `cat` | `psa`, `raw` oder `sealed` |
| `pc` | PriceCharting-Preis in USD (angezeigt wird `pc × 1,4`) |
| `status` | `satilik` (zu verkaufen), `takas` (Tausch), `satildi` (verkauft) |
| `img` | Foto im Ordner `img/` (optional) |
| `added` | höhere Zahl = weiter vorne |

Nach dem Speichern (Commit) ist die Seite nach etwa einer Minute aktualisiert.

## Hosting
GitHub Pages aus dem Branch `main`, eigene Domain über die Datei `CNAME`.
