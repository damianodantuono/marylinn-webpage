import { getCollection, getEntry } from "astro:content";

export async function getStudio() {
  const entry = await getEntry("studio", "settings");
  if (!entry) {
    throw new Error('Missing required studio settings entry: "studio/settings.json".');
  }
  return entry.data;
}

export async function getTreatments() {
  const entries = await getCollection("treatments");
  return entries.map(({ data }) => data).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export async function getGallery() {
  const entries = await getCollection("prima-e-dopo");
  return entries.map(({ data }) => data).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export type GalleryItem = Awaited<ReturnType<typeof getGallery>>[number];

/** Vero se l'elemento ha davvero un file multimediale da mostrare. */
export function hasMedia(item: GalleryItem): boolean {
  if (item.format === "video") return Boolean(item.videoSrc?.trim());
  return Boolean(item.beforeSrc?.trim() || item.afterSrc?.trim());
}

/** Solo gli elementi della galleria con foto/video caricati (niente segnaposto). */
export async function getPublishedGallery() {
  return (await getGallery()).filter(hasMedia);
}

export async function getCourses() {
  const entries = await getCollection("courses");
  return entries.map(({ data }) => data).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export async function getProducts() {
  const entries = await getCollection("products");
  return entries.map(({ data }) => data).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export async function getReviews() {
  const entries = await getCollection("reviews");
  return entries.map(({ data }) => data).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function getWhatsAppUrl(
  studio: Awaited<ReturnType<typeof getStudio>>,
  message = "Ciao Marylin, vorrei ricevere informazioni sui trattamenti di MAR STUDIO.",
): string | undefined {
  const phone = studio.contact.whatsappNumber.replace(/\D/g, "");
  if (!phone) return undefined;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/** Le chiavi Web3Forms sono UUID: un valore diverso (es. "abc") non può funzionare. */
export function hasValidFormKey(studio: Awaited<ReturnType<typeof getStudio>>): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    studio.contact.web3FormsAccessKey?.trim() ?? "",
  );
}
