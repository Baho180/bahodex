// Bereitet ein Produktbild für die Seite vor: verkleinern und als WebP speichern.
// (Kein automatisches Freistellen: TCGplayer-Bilder sind bereits eng zugeschnitten,
//  und Freistellen hat helle Kartenränder und weiße Boxen beschädigt.)
import sharp from "sharp";

export async function cutout(input, output, { maxSize = 800 } = {}) {
  await sharp(input)
    .resize({ width: maxSize, height: maxSize, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(output);
}
