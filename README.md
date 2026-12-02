# Bahodex · Pokémon TCG Türkiye

Showcase-Seite für die Sammlung (PSA Slabs, Raw-Karten, Sealed) unter **https://bahodex.com**.

## Sammlung aktualisieren
1. In der Collectr-App die Sammlung als CSV exportieren.
2. Auf GitHub `data/collection.csv` öffnen, auf den Stift oder „Upload files" klicken und die neue Datei unter genau diesem Namen hochladen.
3. Fertig: Ein GitHub-Job ordnet neue Artikel automatisch zu, holt Preise und Bilder, und nach 1 bis 2 Minuten ist alles auf bahodex.com.

Jeden Morgen um 07:00 (Türkei) aktualisiert derselbe Job die Preise automatisch.

### Welcher Preis wird angezeigt? (immer × 1,4)
- **Raw-Karten und Sealed:** TCGplayer-Marktpreis von tcgcsv.com, täglich.
- **PSA-Slabs:** Marktpreis aus dem Collectr-Export (wird aktuell, wenn du neu exportierst).
- **Eigener Preis:** In Collectr „Price Override" setzen, dann gilt dieser Preis.

### Steuern über die Notiz in Collectr
- Notiz `sold` oder `satıldı` → Artikel wird als „Satıldı" angezeigt.
- Notiz `hide` oder `gizle` → Artikel wird nicht angezeigt.

### Eigene Fotos
Foto in den Ordner `img/` hochladen und in `data/map.json` beim Artikel `"img": "img/dateiname.jpg"` eintragen.

## Technik
- `index.html` – die Seite (WhatsApp-Nummer, Instagram, Aufschlag oben in `CFG`)
- `data/collection.csv` – Collectr-Export
- `data/map.json` – Zuordnung Artikel → TCGplayer-Produkt (wird automatisch ergänzt)
- `data/prices.json` – tägliche Preise und USD→TRY-Kurs (automatisch)
- `scripts/update.mjs`, `.github/workflows/update-prices.yml` – der tägliche Job
- GitHub Pages aus `main`, Domain über `CNAME`.
