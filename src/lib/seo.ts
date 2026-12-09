import type { getStudio } from "@/lib/content";

type Studio = Awaited<ReturnType<typeof getStudio>>;

/** Accorcia a `max` caratteri senza spezzare le parole (per meta description). */
export function truncate(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 80 ? cut.lastIndexOf(" ") : cut.length)}…`;
}

/** Percorso con slash finale (come servito da Cloudflare per le pagine statiche). */
export function withTrailingSlash(pathname: string): string {
  return pathname.endsWith("/") ? pathname : `${pathname}/`;
}

/** Dati strutturati schema.org dell'attività locale. Nessun orario o valutazione inventati. */
export function localBusinessJsonLd(site: Studio, origin: string, image: string) {
  const { address } = site.contact;
  return {
    "@context": "https://schema.org",
    "@type": "BeautySalon",
    "@id": `${origin}/#studio`,
    name: site.brand.displayName,
    url: `${origin}/`,
    image,
    description: site.brand.description?.trim() || site.brand.descriptor,
    telephone: site.contact.whatsappNumber || undefined,
    email: site.contact.email || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: address.street || undefined,
      postalCode: address.postalCode || undefined,
      addressLocality: address.locality || undefined,
      addressRegion: address.province || undefined,
      addressCountry: "IT",
    },
    sameAs: site.social.instagramUrl ? [site.social.instagramUrl] : undefined,
  };
}
