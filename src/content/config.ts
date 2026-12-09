import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { slugify } from "../lib/slug";

const videoSourceSchema = z.string().trim().nullish();

const studio = defineCollection({
  loader: glob({ base: "./src/content/studio", pattern: "*.json" }),
  schema: z.object({
    brand: z.object({
      name: z.string(),
      displayName: z.string(),
      owner: z.string(),
      descriptor: z.string(),
      tagline: z.string(),
      description: z.string().nullish(),
    }),
    contact: z.object({
      whatsappNumber: z.string(),
      phoneDisplay: z.string(),
      email: z.string(),
      vatNumber: z.string().nullish(),
      address: z.object({
        street: z.string(),
        postalCode: z.string(),
        locality: z.string(),
        province: z.string(),
      }),
      openingHours: z.string(),
      web3FormsAccessKey: z.string(),
    }),
    social: z.object({
      instagramUrl: z.string(),
      instagramHandle: z.string(),
      mapsSearchUrl: z.string(),
      mapsEmbedUrl: z.string(),
    }),
    navigation: z.array(z.object({ label: z.string(), href: z.string() })),
    hero: z.object({
      eyebrow: z.string(),
      title: z.string(),
      description: z.string().nullish(),
      primaryAction: z.string(),
      secondaryAction: z.string(),
      imageAlt: z.string(),
      imageLabel: z.string(),
      image: z.string().nullish(),
      heroVideo: videoSourceSchema,
      heroPoster: z.string().nullish(),
    }),
    about: z.object({
      eyebrow: z.string(),
      title: z.string(),
      image: z.string().nullish(),
      paragraphs: z.array(z.string()).nullish(),
    }),
    stats: z.array(
      z.object({
        label: z.string(),
        value: z.number().nullish(),
        suffix: z.string().nullish(),
      }),
    ),
    giftCards: z.object({
      amounts: z.array(z.number()),
      note: z.string().nullish(),
    }),
    mediaPlaceholders: z.array(
      z.object({
        label: z.string(),
        alt: z.string(),
        category: z.string(),
      }),
    ),
    media: z.object({
      studioVideo: z.object({
        src: videoSourceSchema,
        poster: z.string().nullish(),
        alt: z.string(),
      }),
    }),
    conversion: z.object({
      title: z.string(),
      description: z.string().nullish(),
      buttonLabel: z.string(),
      instagramTitle: z.string(),
      instagramDescription: z.string().nullish(),
    }),
    footer: z.object({
      note: z.string().nullish(),
      privacyLabel: z.string(),
      cookiesLabel: z.string(),
    }),
  }),
});

const treatments = defineCollection({
  loader: glob({ base: "./src/content/treatments", pattern: "*.json" }),
  schema: z.object({
    slug: z.string().transform(slugify),
    order: z.number().nullish(),
    name: z.string(),
    navLabel: z.string().nullish(),
    shortDescription: z.string().nullish(),
    description: z.string().nullish(),
    duration: z.string().nullish(),
    benefits: z.array(z.string()).nullish(),
    faqs: z.array(z.object({
      question: z.string().nullish(),
      answer: z.string().nullish(),
    })).nullish(),
    imageAlt: z.string().nullish(),
    placeholderLabel: z.string().nullish(),
    image: z.string().nullish(),
  }),
});

const primaEDopo = defineCollection({
  loader: glob({ base: "./src/content/prima-e-dopo", pattern: "*.json" }),
  schema: z.object({
    id: z.string(),
    order: z.number().nullish(),
    // Slug del trattamento a cui appartiene l'elemento (vedi collection "treatments").
    category: z.string().transform(slugify),
    format: z.enum(["photo", "video"]),
    title: z.string().nullish(),
    description: z.string().nullish(),
    beforeSrc: z.string().nullish(),
    afterSrc: z.string().nullish(),
    videoSrc: videoSourceSchema,
    poster: z.string().nullish(),
    alt: z.string().nullish(),
  }),
});

const courses = defineCollection({
  loader: glob({ base: "./src/content/courses", pattern: "*.json" }),
  schema: z.object({
    slug: z.string().transform(slugify),
    order: z.number().nullish(),
    title: z.string(),
    description: z.string().nullish(),
    audience: z.string().nullish(),
    duration: z.string().nullish(),
    programme: z.array(z.string()).nullish(),
    kit: z.string().nullish(),
    status: z.string().nullish(),
    certificateImage: z.string().nullish(),
  }),
});

const products = defineCollection({
  loader: glob({ base: "./src/content/products", pattern: "*.json" }),
  schema: z.object({
    slug: z.string().transform(slugify),
    order: z.number().nullish(),
    name: z.string(),
    description: z.string().nullish(),
    benefits: z.array(z.string()).nullish(),
    indicativePrice: z.string().nullish(),
    imageAlt: z.string().nullish(),
    image: z.string().nullish(),
  }),
});

const reviews = defineCollection({
  loader: glob({ base: "./src/content/reviews", pattern: "*.json" }),
  schema: z.object({
    slug: z.string().transform(slugify),
    order: z.number().nullish(),
    name: z.string(),
    treatment: z.string().nullish(),
    text: z.string().nullish(),
    rating: z.number().int().min(1).max(5).nullish(),
  }),
});

export const collections = {
  studio,
  treatments,
  "prima-e-dopo": primaEDopo,
  courses,
  products,
  reviews,
};
