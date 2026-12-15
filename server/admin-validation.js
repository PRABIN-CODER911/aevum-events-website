// Validation and normalization for admin-managed content.

import crypto from "node:crypto";

export const CONTENT_LIMITS = {
  heroSubtitle: 320,
  aboutIntro: 1200,
  portfolioLead: 600,
  contactLead: 600,
  enquiryNotice: 600,
  footerNote: 400,
};

export const VENDOR_CORE_FIELDS = [
  "businessName",
  "categorySlug",
  "description",
  "location",
  "startingPrice",
  "startingPriceUnit",
  "priceNote",
  "verified",
  "photos",
];

export function cleanText(value, max = 500) {
  if (typeof value !== "string" && typeof value !== "number") return "";
  return String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, max);
}

export function slugify(value, max = 80) {
  const slug = cleanText(value, 200)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/g, "");
  return slug;
}

export function newId(prefix) {
  return `${prefix}-${crypto.randomBytes(8).toString("hex")}`;
}

export function isSafeHttpUrl(value) {
  const text = cleanText(value, 1200);
  if (!text) return false;
  try {
    const url = new URL(text);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function normalizePhotos(input) {
  if (!Array.isArray(input)) return [];
  return input
    .slice(0, 12)
    .map((photo) => {
      if (typeof photo === "string") {
        return { url: cleanText(photo, 1200), alt: "" };
      }
      return {
        url: cleanText(photo?.url, 1200),
        alt: cleanText(photo?.alt, 180),
      };
    })
    .filter((photo) => photo.url.length > 0);
}

export function normalizeStringList(input, maxItems = 20, maxLength = 240) {
  if (Array.isArray(input)) {
    return input
      .map((item) => cleanText(item, maxLength))
      .filter(Boolean)
      .slice(0, maxItems);
  }
  if (typeof input === "string") {
    return input
      .split(/\r?\n|;/)
      .map((item) => cleanText(item, maxLength))
      .filter(Boolean)
      .slice(0, maxItems);
  }
  return [];
}

export function normalizePrice(input, { min = 0, max = 100000000 } = {}) {
  if (input === "" || input === null || input === undefined) return null;
  const value = Number(input);
  if (!Number.isFinite(value) || value < min || value > max) return undefined;
  return Math.round(value);
}
