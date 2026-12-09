/**
 * Normalizza un testo in uno slug URL pulito: minuscolo, senza accenti,
 * con soli caratteri a-z, 0-9 e trattini. Rete di sicurezza per gli slug
 * inseriti da Pages CMS (maiuscole, spazi, accenti).
 */
export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
