import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD");

export const GENDERS = ["P", "T", "S", "M", "N"] as const;
export const SURFACES = ["outdoor", "indoor", "mixed", "unknown"] as const;
export const STATUSES = [
  "announced",
  "registration_open",
  "registration_closed",
  "full",
  "cancelled",
  "finished",
  "unknown",
] as const;

export const SourceSchema = z.object({
  url: z.string().url(),
  accessed: isoDate,
  supports: z.array(z.string()).default([]),
});

export const CategorySchema = z.object({
  gender: z.enum(GENDERS),
  birth_year: z.number().int().min(1940).max(2030).nullable().default(null),
  level: z.string().nullable().default(null),
  format: z.string().nullable().default(null),
});

/** A contact published on the tournament's own page for this edition (see SCHEMA.md "Contacts"). */
export const ContactSchema = z
  .object({
    name: z.string().nullable().default(null),
    role: z.string().nullable().default(null),
    email: z.string().email().nullable().default(null),
    phone: z.string().regex(/^\+?[\d\s()-]{6,20}$/, "phone digits").nullable().default(null),
  })
  .refine((c) => c.email || c.phone, "contact needs an email or a phone");

export const EditionSchema = z.object({
  year: z.number().int().min(2000).max(2100),
  start_date: isoDate.nullable().default(null),
  end_date: isoDate.nullable().default(null),
  registration_opens: isoDate.nullable().default(null),
  registration_deadline: isoDate.nullable().default(null),
  categories: z.array(CategorySchema).default([]),
  categories_text: z.string().nullable().default(null),
  fee_text: z.string().nullable().default(null),
  fee_min_eur: z.number().nullable().default(null),
  fee_max_eur: z.number().nullable().default(null),
  packages_text: z.string().nullable().default(null),
  /** Suitability facts as the organiser states them (SCHEMA.md "Text fields"). */
  level_text: z.string().nullable().default(null),
  games_text: z.string().nullable().default(null),
  results_text: z.string().nullable().default(null),
  terms_text: z.string().nullable().default(null),
  team_count_text: z.string().nullable().default(null),
  registration_url: z.string().url().nullable().default(null),
  official_url: z.string().url().nullable().default(null),
  contacts: z.array(ContactSchema).default([]),
  status: z.enum(STATUSES).default("unknown"),
  confidence: z.enum(["high", "medium", "low"]).default("low"),
  notes: z.string().nullable().default(null),
  sources: z.array(SourceSchema).min(1),
});

/** One file per recurring tournament: data/tournaments/<id>.json */
export const TournamentSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "kebab-case id"),
  name: z.string().min(1),
  organizer: z.object({
    name: z.string().nullable().default(null),
    website: z.string().url().nullable().default(null),
  }),
  city: z.string().nullable().default(null),
  region: z.string().nullable().default(null),
  venues: z.array(z.string()).default([]),
  surface: z.enum(SURFACES).default("unknown"),
  recurring: z.boolean().nullable().default(null),
  first_held_year: z.number().int().nullable().default(null),
  notes: z.string().nullable().default(null),
  editions: z.array(EditionSchema).min(1),
});

export type Tournament = z.infer<typeof TournamentSchema>;
export type Edition = z.infer<typeof EditionSchema>;
export type Category = z.infer<typeof CategorySchema>;
export type Source = z.infer<typeof SourceSchema>;
export type Contact = z.infer<typeof ContactSchema>;

/** A flattened edition used by the UI. */
export type TournamentRow = Omit<Tournament, "editions"> & {
  edition: Edition;
};
