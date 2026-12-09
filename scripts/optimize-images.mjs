#!/usr/bin/env node
// Converte le immagini caricate (PNG/JPG/JPEG) in WebP ottimizzato (max 2000 px sul lato lungo,
// orientamento EXIF applicato, metadati rimossi), elimina l'originale e aggiorna i riferimenti
// in src/content/**/*.json.
//
// Uso:  node scripts/optimize-images.mjs <file> [<file> ...]
// Richiede il pacchetto `sharp` (nel workflow è installato in una cartella temporanea,
// non è una dipendenza del progetto).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(process.env.SHARP_FROM ?? import.meta.url);
const sharp = require("sharp");

const MAX_SIDE = 2000;
const QUALITY = 82;
const CONTENT_DIR = "src/content";
const files = process.argv.slice(2);
const replacements = [];

for (const file of files) {
  if (!/\.(png|jpe?g)$/i.test(file) || !fs.existsSync(file)) continue;

  const output = file.replace(/\.(png|jpe?g)$/i, ".webp");
  if (fs.existsSync(output)) {
    console.error(`::error::Non posso convertire '${file}': esiste già '${output}'.`);
    process.exit(1);
  }

  const before = fs.statSync(file).size;
  await sharp(file)
    .rotate()
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(output);
  fs.rmSync(file);
  console.log(`${file} (${before} B) -> ${output} (${fs.statSync(output).size} B)`);

  // Riferimento come scritto nei contenuti: percorso pubblico senza "public".
  replacements.push([`/${path.relative("public", file)}"`, `/${path.relative("public", output)}"`]);
}

if (replacements.length > 0) {
  const walk = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : full.endsWith(".json") ? [full] : [];
    });

  for (const jsonFile of walk(CONTENT_DIR)) {
    const original = fs.readFileSync(jsonFile, "utf8");
    let updated = original;
    for (const [from, to] of replacements) updated = updated.split(from).join(to);
    if (updated !== original) {
      fs.writeFileSync(jsonFile, updated);
      console.log(`Riferimenti aggiornati in ${jsonFile}`);
    }
  }
}
