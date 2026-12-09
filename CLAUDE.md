# CLAUDE.md — MAR STUDIO by Marylin Casà

Sito vetrina di **MAR STUDIO by Marylin Casà** (Imola): dermopigmentazione (PMU), sopracciglia, labbra, eyeliner, lentiggini, laminazione, needling, piercing, gemme dentali e formazione (Academy).

- **Target:** mobile-first, traffico da bio Instagram e SEO locale.
- **Conversione (V1):** nessun carrello/pagamento. Tutto converte via **WhatsApp** (messaggi precompilati, `getWhatsAppUrl()`), link Google Maps e form email **Web3Forms**.
- **Lingua:** tutti i testi visibili, meta tag e UI in **italiano** naturale e curato.
- La titolare aggiorna i contenuti da smartphone con **Pages CMS** (`app.pagescms.org`), senza sviluppatore. I commit "(via Pages CMS)" su `main` sono suoi.

## Comandi e deploy

- `npm run dev` · `npm run build` · `npm run preview`. Non ci sono test né linter: **`npm run build` è la verifica** (valida le Content Collections). Per il controllo dei tipi `@astrojs/check` non è nelle dipendenze: `npm i --no-save @astrojs/check` e poi `npx astro check`.
- **Astro 7 richiede Node ≥ 22.23.4** (`engines`). Con una versione più vecchia `npm run build` esce subito con errore.
- Astro statico (SSG), niente adapter. Cloudflare (Workers Static Assets) pubblica `dist` dal branch `main`. `wrangler.jsonc` deve mantenere `"assets": { "directory": "./dist", "not_found_handling": "404-page" }` (serve `404.html`).
- `public/_redirects` (301 dai vecchi URL con maiuscole) è letto da Cloudflare.
- **URL del sito:** `astro.config.mjs` usa `SITE_URL` (variabile d'ambiente) o, in mancanza, l'URL `workers.dev`. Serve per canonical, Open Graph, sitemap e robots. **Da sostituire col dominio definitivo.**
- `.github/workflows/ci.yml` esegue `npm ci && npm run build` su push/PR (rende visibile una build rotta da un commit del CMS).
- Dipendenze con versioni `^` in `package.json`; la riproducibilità è garantita da `package-lock.json`. Non lanciare `npm install` "a vuoto": con alcune versioni di npm riscrive il lockfile togliendo i campi `libc`.
- Alias TS: `@/*` → `src/*`.

## Architettura

- **Stack:** Astro + Tailwind CSS 4 (plugin `@tailwindcss/vite`, `@theme` in `src/styles/global.css`) + TypeScript strict + JS vanilla negli `<script>` Astro (`IntersectionObserver`, `requestAnimationFrame`) per reveal allo scroll, contatori, filtri galleria, menu, mappa.
- **Layout:** `src/layouts/BaseLayout.astro` (props `title`, `description`, `whatsappMessage`, `image`, `noindex`) include Navbar, Footer, WhatsAppFloat, canonical/Open Graph e lo script di reveal. `LegalLayout.astro` per Privacy e Cookie. Ogni pagina deve passare title/description univoci (la description è troncata a 160 caratteri).
- **Componenti** (`src/components/`): `Navbar`, `Footer`, `WhatsAppFloat`, `AnimatedStats`, `CtaConversionBlock`, `TreatmentCard` (Home e hub), `MapEmbed` (Google Maps caricata solo al click), `JsonLd` (dati strutturati).
- **Dati:** `src/lib/content.ts` espone `getStudio()`, `getTreatments()`, `getGallery()`, **`getPublishedGallery()`** (solo elementi con foto/video veri), `hasMedia()`, `getCourses()`, `getProducts()`, `getReviews()` (ordinati per `order`), `getWhatsAppUrl(studio, message)` e `hasValidFormKey()`. Usarli, non chiamare `getCollection` nelle pagine. `src/lib/slug.ts` (`slugify`) e `src/lib/seo.ts` (`truncate`, JSON-LD `BeautySalon`).
- **Collection** (Zod in `src/content/config.ts`; `src/content.config.ts` si limita a re-esportarle): `studio` (`settings.json`), `treatments`, `prima-e-dopo`, `courses`, `products`, `reviews`.
- **Endpoint:** `sitemap.xml.ts` e `robots.txt.ts` (nessuna dipendenza extra; nuove rotte statiche vanno aggiunte a mano all'elenco in `sitemap.xml.ts`). Pagina `404.astro` (`noindex`).

### Pagine

| Rotta | Note |
|---|---|
| `/` | Hero, contatori, trattamenti, risultati, recensioni, "Dove siamo". Le sezioni **senza contenuto reale non vengono mostrate** (contatori senza valori, risultati senza foto, recensioni vuote) |
| `/chi-sono` | Bio; video studio solo se `media.studioVideo.src` è valorizzato |
| `/trattamenti` | Hub |
| `/trattamenti/[slug]` | Una pagina per ogni file in `src/content/treatments/` (URL = campo `slug`, **non** il nome file). Piercing ha title/H1 SEO locali. JSON-LD Breadcrumb + FAQ |
| `/prima-e-dopo` | Griglia con filtri per i soli trattamenti che hanno risultati pubblicati; foto e video (`preload="none"`) |
| `/corsi` | Schede corso; sezione attestati solo se c'è un `certificateImage` |
| `/shop-gift-card` | Prodotti e tagli Gift Card, CTA WhatsApp |
| `/contatti` | Indirizzo, mappa su richiesta, WhatsApp/telefono/email; form Web3Forms **solo se la chiave è valida** (UUID). Legge `?corso=<slug>` per precompilare servizio/messaggio |
| `/privacy-policy`, `/cookie-policy` | **Bozze** da far validare a un consulente prima della pubblicazione definitiva |

## Contenuti e Pages CMS

- **Sincronia obbligatoria:** ogni campo nuovo va aggiunto sia nello schema Zod (`src/content/config.ts`) sia in `.pages.yml`, altrimenti la titolare non lo vede o la build fallisce.
- **Campi vuoti:** Pages CMS può salvare `null` o `""`. Gli schemi usano `.nullish()`; nelle pagine trattare `""`/`null` come assenti (`?.trim()`). Per i campi opzionali usare sempre `.nullish()`, mai `.optional()`.
- **Slug:** `slug` di `treatments`/`courses`/`products`/`reviews` e `category` di `prima-e-dopo` passano da `slugify()` nello schema (minuscolo, senza accenti/spazi), quindi un errore della titolare non genera URL sporchi. In `.pages.yml` i campi slug hanno anche un `pattern`. Cambiare uno slug cambia l'URL: aggiungere un redirect in `public/_redirects`.
- **Galleria ↔ trattamenti:** `prima-e-dopo.category` è lo **slug del trattamento** (campo `reference` verso la collection `treatments` in `.pages.yml`). I filtri e la mini-galleria in `/trattamenti/[slug]` confrontano `category` con lo slug.
- **Media:** `.pages.yml` ha `input: public/images/uploads`, `output: /images/uploads`. Nei JSON i percorsi iniziano con `/images/uploads/...` (mai `public/`).
- **Ottimizzazione automatica dei file caricati** (due workflow, in serie con `concurrency: optimize-uploads`, entrambi committano su `main`: dopo un upload fare `git pull`):
  - `optimize-videos.yml`: `.mov/.mp4/.webm` → `.mp4` H.264 (max 1280 px, senza audio, `faststart`, errore se > 25 MB), aggiorna i riferimenti.
  - `optimize-images.yml` (+ `scripts/optimize-images.mjs`, usa `sharp` installato solo nel job): `.png/.jpg/.jpeg` → `.webp` (max 2000 px, qualità 82, EXIF applicato), elimina l'originale, aggiorna i riferimenti in `src/content/**/*.json`.
- **Font:** autoospitati in `public/fonts/` (Cormorant Garamond roman+italic, Plus Jakarta Sans, subset latino, licenza OFL); `@font-face` in `global.css`. Non ripristinare link a Google Fonts.
- **Privacy/terze parti:** il sito non usa cookie né analytics. Google Maps parte solo dopo click (`MapEmbed`). Se si aggiunge qualunque servizio di terzi (analytics, pixel, embed) aggiornare Privacy/Cookie policy e valutare un banner di consenso.

## Design system ("Editorial Beauty Luxury")

- **Direzione:** editoriale, ampi spazi, filetti sottili, contrasti raffinati.
- **Token colore** (`@theme`; usare le classi `bg-mar-*`, `text-mar-*`, non hex): `mar-ink #292F3F` (testo/scuri), `mar-plum #49273C`, `mar-rose #AF5A72` (fondi di bottoni, decorazioni), **`mar-rose-deep #8F4259` (testo piccolo su chiaro, contrasto AA)**, `mar-pink #F9D6E3`, `mar-blue #B7C3DB`, **`mar-ivory #F9F5F1` (sfondo pagina)**, `mar-stone #EFE9E8` (fasce alternate e card). Unica eccezione: il verde WhatsApp `#285C45`.
- **Font:** titoli `font-display` (Cormorant Garamond, parole chiave in corsivo), testi Plus Jakarta Sans; micro-etichette `text-xs font-semibold uppercase tracking-[0.22em] text-mar-rose-deep`.
- **Card:** classe `.card` (bordo, ombra e hover in `global.css`); i pulsanti `rounded-full` dentro `main` hanno il lift globale.
- **Home:** hero `min-h-[100svh]` con `<video autoplay loop muted playsinline>` se `hero.heroVideo` è valorizzato, altrimenti l'immagine (inquadrata `object-[center_12%]` per tenere il viso) con `ken-burns`.
- **Navbar:** pillola con `backdrop-blur-xl`; sulla Home è trasparente col logo chiaro e passa ad avorio col logo scuro allo scroll (`data-home-header[data-scrolled]`). Le voci seguono l'ordine di `settings.json`; `/trattamenti` diventa un dropdown. Stati hover/attivo usano `currentColor`.
- **Immagini:** `alt` descrittivi, `loading="lazy"` tranne above-the-fold; `role="img"` solo sui segnaposto senza `<img>`.

## Stato attuale e problemi noti (da segnalare, non da "aggiustare")

- **Web3Forms non attivo:** `contact.web3FormsAccessKey` è `"abc"` (non è un UUID), quindi `/contatti` non mostra il form. Serve la chiave vera dalla titolare.
- **Hero senza video:** `hero.heroVideo` non è impostato; la Home mostra la foto di copertina.
- **Non esiste `/ritaglio`** né i campi `posX`/`posY`/`zoom` per le foto Prima/Dopo (erano nella vecchia documentazione, mai implementati).
- **P.IVA assente:** `contact.vatNumber` è vuoto; il footer la mostra solo quando la titolare la inserisce (in Italia è obbligatoria per un'attività).
- **Contenuti segnaposto in produzione (testi della titolare):** `needling.json` ("abc"), `pmu.json` (`"descrizione"`, `"Durata. "`), `infracigliare.json` e `labbra.json` (solo nome), `products/regala-un-trattamento.json` (solo nome), tagline in `settings.json` con refuso ("te stessaa"), `labbra` e `lentiggini` hanno entrambi `order: 3`; `reviews/`, `products/` e i contatori (`stats[].value`) sono vuoti. Finché non ci sono contenuti, le relative sezioni restano nascoste.
- **Galleria Prima/Dopo vuota:** nessun elemento ha ancora foto/video veri, quindi `/prima-e-dopo` mostra lo stato "in preparazione".
- **File non referenziati in `public/images/uploads/`:** `collage-sopracciglia-pelo-a-pelo.jpg`, `copertine-storie-in-ev.png` (2,2 MB). Non cancellarli senza chiedere.
- **Privacy/Cookie:** testi generici da validare; verificare in particolare conservazione dei dati e trasferimenti extra-UE (Web3Forms, Cloudflare).

## Convenzioni

- Non modificare `src/content/**` e `public/images/uploads/**` se non richiesto: sono gestiti dal CMS e da workflow che committano su `main`. Eccezioni documentate: migrazione di slug/riferimenti quando cambia lo schema.
- Preferire gli helper di `src/lib/content.ts` e i componenti esistenti prima di crearne di nuovi.
- Nessuna libreria JS pesante: solo script vanilla. Nessun nuovo servizio di terzi senza aggiornare la privacy.
- `GEMINI.md` rimanda a questo file: mantenere qui l'unica fonte di verità.
