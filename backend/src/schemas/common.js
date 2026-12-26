import { z } from "zod";

export const requiredText = (max = 200) =>
  z.string().trim().min(1, "This is required").max(max, `Use at most ${max} characters`);

// An empty form field means "no value", which the database stores as null.
export const optional = (schema) =>
  z.preprocess((value) => (value === "" || value === undefined ? null : value), schema.nullable());

// Only web addresses, so a link can never run code ("javascript:...").
export const webAddress = z.url({ protocol: /^https?$/, error: "Enter a full address that starts with https://" });

export const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));
export const id = z.uuid("Choose an item from the list");
export const position = z.coerce.number().int().min(0).max(9999).default(0);
export const date = z.iso.date("Enter a date").transform((value) => new Date(value));
export const slug = z
  .string()
  .trim()
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use small letters, numbers and hyphens, for example my-project");

export const idParams = z.object({ id });
