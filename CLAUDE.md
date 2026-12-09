# CLAUDE.md — MAR STUDIO by Marylin Casà

Sito vetrina di **MAR STUDIO by Marylin Casà** (Imola): dermopigmentazione (PMU), sopracciglia, labbra, eyeliner, lentiggini, laminazione, needling, piercing, gemme dentali e formazione (Academy).

- **Target:** mobile-first, traffico da bio Instagram e SEO locale.
- **Conversione (V1):** nessun carrello/pagamento. Tutto converte via **WhatsApp** (messaggi precompilati, `getWhatsAppUrl()`), link Google Maps e form email **Web3Forms**.
- **Lingua:** tutti i testi visibili, meta tag e UI in **italiano** naturale e curato.
- La titolare aggiorna i contenuti da smartphone con **Pages CMS** (`app.pagescms.org`), senza sviluppatore. I commit "(via Pages CMS)" su `main` sono suoi.

## Comandi e deploy

- `npm run dev` · `npm run build` · `npm run preview`. Non ci sono test né linter: **`npm run build` è la verifica** (valida le Content Collections e il TypeScript). Eseguirlo prima di ogni commit.
- Astro statico (SSG), niente adapter. Cloudflare (Workers Static Assets) pubblica `dist` dal branch `main`; mantenere in `wrangler.jsonc` `"assets": { "directory": "./dist" }`.
- Tutte le dipendenze in `package.json` sono `"latest"`: la riproducibilità dipende da `package-lock.json`, non aggiornarlo senza motivo.
- Alias TS: `@/*` → `src/*`.

## Architettura

- **Stack:** Astro + Tailwind CSS 4 (plugin `@tailwindcss/vite`, `@theme` in `src/styles/global.css`) + TypeScript strict + JS vanilla negli `<script>` Astro (`IntersectionObserver`, `requestAnimationFrame`) per reveal allo scroll, contatori, filtri galleria, menu mobile.
- **Layout:** `src/layouts/BaseLayout.astro` (props `title`, `description`, `whatsappMessage`) include Navbar, Footer, WhatsAppFloat e lo script di reveal. Ogni pagina deve passare title/description univoci.
- **Componenti:** `Navbar`, `Footer`, `WhatsAppFloat`, `AnimatedStats`, `CtaConversionBlock` in `src/components/`.
- **Dati:** `src/lib/content.ts` espone `getStudio()`, `getTreatments()`, `getGallery()`, `getCourses()`, `getProducts()`, `getReviews()` (ordinati per `order`) e `getWhatsAppUrl(studio, message)`. Usarli, non chiamare `getCollection` nelle pagine.
- **Collection** (Zod in `src/content/config.ts`; `src/content.config.ts` si limita a re-esportarle): `studio` (`settings.json`), `treatments`, `prima-e-dopo`, `courses`, `products`, `reviews`.

### Pagine

| Rotta | Note |
|---|---|
| `/` | Hero, contatori, anteprima trattamenti, sezione "Risultati" (**placeholder statico**, non legge `prima-e-dopo`), recensioni, "Dove sei" |
| `/chi-sono` | Bio, video studio 16:9 (`media.studioVideo`), sezione riconoscimenti (testo segnaposto) |
| `/trattamenti` | Hub |
| `/trattamenti/[slug]` | Una pagina per ogni file in `src/content/treatments/` (URL = campo `slug`, **non** il nome file). Piercing ha title/H1 SEO locali dedicati |
| `/prima-e-dopo` | Griglia con filtri per trattamento, foto e video (`preload="none"`) |
| `/corsi` | Schede corso e attestati |
| `/shop-gift-card` | Prodotti e tagli Gift Card, CTA WhatsApp |
| `/contatti` | Indirizzo, mappa lazy, WhatsApp/telefono/email, form Web3Forms |

## Contenuti e Pages CMS

- **Sincronia obbligatoria:** ogni campo nuovo va aggiunto sia nello schema Zod (`src/content/config.ts`) sia in `.pages.yml`, altrimenti la titolare non lo vede o la build fallisce.
- **Campi vuoti:** Pages CMS può salvare `null` o `""` per campi lasciati vuoti. Gli schemi attuali usano `.optional()` (che rifiuta `null`): per i campi che la titolare può svuotare usare `.nullish()` o `.default(...)`, e nelle pagine trattare `""`/`null` come assenti (`?.trim()`).
- **Media:** `.pages.yml` ha `input: public/images/uploads`, `output: /images/uploads`. Nei JSON i percorsi iniziano con `/images/uploads/...` (mai `public/`).
- **Video:** `.github/workflows/optimize-videos.yml` parte a ogni push su `main` con `.mov/.mp4/.webm` in `public/images/uploads/`: ricomprime con ffmpeg (H.264, max 1280px, senza audio, `faststart`, errore se >25 MB), converte `.mov/.webm` in `.mp4`, aggiorna i riferimenti in `src/content/**/*.json` e fa commit su `main`. Dopo un upload da CMS fare `git pull` prima di lavorare.
- **Slug:** minuscoli, con trattini, senza spazi. `.pages.yml` non lo impone, quindi controllare gli slug inseriti dal CMS (vedi problemi noti). Per i trattamenti il nome file è `{slug}.json`.
- **Galleria ↔ trattamenti:** `prima-e-dopo.category` è un enum fisso (`pmu`, `microblading`, `lentiggini`, `laminazione`, `piercing`, `gemme-dentali`) mentre i filtri e la mini-galleria in `/trattamenti/[slug]` confrontano `category` con lo **slug** del trattamento. Aggiungere una categoria o cambiare uno slug richiede di tenere i due in accordo.

## Design system ("Editorial Beauty Luxury")

- **Direzione:** editoriale, ampi spazi, filetti sottili, contrasti raffinati.
- **Palette** (token in `@theme`, ma il codice usa quasi ovunque gli hex in classi arbitrarie): ink `#292F3F` (testo/scuri), plum `#49273C`, rose `#AF5A72` (accenti/CTA), pink `#F9D6E3`, blue `#B7C3DB`, stone `#EFE9E8` (sfondo pagina), bianco. Non introdurre nuovi colori fuori da questa palette.
- **Font:** titoli `Cormorant Garamond` (`font-display`, parole chiave in corsivo), testi `Plus Jakarta Sans`; micro-etichette `text-xs font-semibold uppercase tracking-[0.22em]`. Caricati da Google Fonts in `BaseLayout`.
- **Home:** hero `min-h-[100svh]` con `<video autoplay loop muted playsinline>` se `hero.heroVideo` è valorizzato, altrimenti immagine con effetto `ken-burns`; gradiente `bg-gradient-to-t` per leggibilità.
- **Navbar:** pillola con `backdrop-blur-xl`; sulla Home è trasparente col logo chiaro e passa ad avorio col logo scuro allo scroll (`data-home-header[data-scrolled]`); nelle altre pagine è sempre chiara e sticky.
- **Immagini:** `alt` descrittivi e `loading="lazy"` ovunque tranne above-the-fold della Hero.

## Stato attuale e problemi noti

Cose che il documento precedente dava per fatte o che il codice contraddice:

- **Web3Forms non attivo:** `contact.web3FormsAccessKey` in `settings.json` è `"abc"` (valore finto). La pagina disabilita il form solo se la chiave è vuota, quindi con `"abc"` il form sembra attivo ma non invia.
- **Hero senza video:** `hero.heroVideo` non è impostato in `settings.json`, quindi la Home mostra l'immagine di copertina. Non c'è alcun video segnaposto.
- **Non esiste `/ritaglio`** né i campi `posX`/`posY`/`zoom` per le foto Prima/Dopo: erano nel vecchio documento ma non nel codice. Se servono vanno implementati (schema, `.pages.yml`, pagina).
- **Filtri galleria e mini-galleria incompleti:** gli slug reali (`sopracciglia-pelo-a-pelo`, `pmusopracciglia`, `Lentiggini`, `Eyeliner-grafico`, `Infracigliare`, `Needling`, `labbra`) non coincidono con le `category` della galleria, quindi i filtri corrispondenti risultano vuoti; funzionano solo `laminazione`, `piercing`, `gemme-dentali`.
- **Slug non conformi** (maiuscole): `Lentiggini`, `Needling`, `Eyeliner-grafico`, `Infracigliare`; il prodotto `regala-un-trattamento.json` ha slug `"regala un trattamento "` (spazi → URL con `%20`).
- **Contenuti segnaposto in produzione:** `needling.json` ("abc"), `pmu.json` (`"descrizione"`, `"Durata. "`), `infracigliare.json` e `labbra.json` (solo nome), `products/regala-un-trattamento.json` (solo nome), tagline in `settings.json` con refuso ("te stessaa"), `reviews/` e `products/` quasi vuoti.
- **Immagini mancanti:** `gemme-dentali-01.json` e `laminazione-01.json` puntano a `/images/uploads/demo.png` e a un `…dopo-sopraciglia.webp` che non esistono in `public/images/uploads/`.

Non correggere questi punti di propria iniziativa nei contenuti: sono testi e foto della titolare. Segnalarli.

## Convenzioni

- Non modificare `src/content/**` e `public/images/uploads/**` se non richiesto: sono gestiti dal CMS e da un workflow che committa su `main`.
- Preferire gli helper di `src/lib/content.ts` e i componenti esistenti prima di crearne di nuovi.
- Nessuna libreria JS pesante: solo script vanilla.
