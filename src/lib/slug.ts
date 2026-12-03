import { slugify as transliterateSlug } from "transliteration";

export function makeSlug(input: string) {
  const slug = transliterateSlug(input || "", {
    lowercase: true,
    separator: "-",
    trim: true,
    allowedChars: "a-zA-Z0-9",
  })
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 140);
  return slug || `story-${Date.now().toString(36)}`;
}
