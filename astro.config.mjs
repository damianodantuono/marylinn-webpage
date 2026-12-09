import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// URL pubblico del sito, usato per canonical, Open Graph, sitemap e robots.txt.
// TODO: sostituire con il dominio definitivo (oppure impostare la variabile SITE_URL nella build Cloudflare).
const site =
  process.env.SITE_URL?.replace(/\/$/, "") ??
  "https://marylinn-webpage.damiano-dantuono.workers.dev";

export default defineConfig({
  site,
  vite: {
    plugins: [tailwindcss()],
  },
});
