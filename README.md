# Bahodex · Pokémon TCG Türkiye

Showcase-Seite für die Sammlung (PSA Slabs, Raw-Karten, Sealed) unter **https://bahodex.com**.

## Sammlung aktualisieren
1. In der Collectr-App die Sammlung als CSV exportieren.
2. Auf GitHub `data/collection.csv` öffnen, auf den Stift oder „Upload files" klicken und die neue Datei unter genau diesem Namen hochladen.
3. Fertig: Ein GitHub-Job ordnet neue Artikel automatisch zu, holt Preise und Bilder, und nach 1 bis 2 Minuten ist alles auf bahodex.com.

Jeden Morgen um 07:00 (Türkei) aktualisiert derselbe Job die Preise automatisch.

### Preise
Die Seite zeigt keine festen Preise, sondern „PC × 1,4" (PriceCharting-Wert × 1,4) und einen Link zur PriceCharting-Suche pro Artikel. Den genauen Preis nennst du auf Anfrage per WhatsApp/Instagram.
Der tägliche Job läuft weiter, damit neue Artikel automatisch Bilder bekommen.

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

## PriceCharting-Links

Jeder Artikel verlinkt auf seine genaue PriceCharting-Seite. Der Link steht in `data/map.json` im Feld `"pc"` des Artikels. Neue Artikel ohne `"pc"` verlinken automatisch auf die PriceCharting-Suche, bis dort ein Link eingetragen ist.
