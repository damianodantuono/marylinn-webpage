import type { APIRoute } from "astro";
import { getTreatments } from "@/lib/content";

export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL("http://localhost")).origin;
  const treatments = await getTreatments();
  const paths = [
    "/",
    "/chi-sono/",
    "/trattamenti/",
    ...treatments.map((service) => `/trattamenti/${service.slug}/`),
    "/prima-e-dopo/",
    "/corsi/",
    "/shop-gift-card/",
    "/contatti/",
    "/privacy-policy/",
    "/cookie-policy/",
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join("\n")}
</urlset>
`;

  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
