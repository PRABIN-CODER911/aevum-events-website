// Shared enquiry helpers used by the browser form and the Node API.

import { CONTACT } from "./contact.js";

export const EVENT_TYPES = [
  "Wedding",
  "Birthday",
  "Anniversary",
  "Private Party",
  "Proposal",
  "College Event",
  "Corporate Event",
  "Concert",
  "Live Production",
  "Something Else",
];

export const BUDGET_OPTIONS = [
  "Under ₹50,000",
  "₹50,000 – ₹1,50,000",
  "₹1,50,000 – ₹3,00,000",
  "₹3,00,000 – ₹7,00,000",
  "₹7,00,000 – ₹15,00,000",
  "Above ₹15,00,000",
  "Not sure yet — advise me",
];

export const SERVICE_EVENT_TYPE = {
  weddings: "Wedding",
  birthdays: "Birthday",
  anniversaries: "Anniversary",
  "private-parties": "Private Party",
  proposals: "Proposal",
  "college-events": "College Event",
  "corporate-events": "Corporate Event",
  concerts: "Concert",
  "live-productions": "Live Production",
};

export const ENQUIRY_STATUSES = ["new", "contacted", "planning", "closed"];

export function generateEnquiryReference() {
  const bytes = new Uint8Array(3);
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
  return `AEV-${hex}`;
}

function cleanText(value, max) {
  if (typeof value !== "string" && typeof value !== "number") return "";
  return String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, max);
}

export function normalizeWhatsApp(value) {
  let digits = cleanText(value, 32).replace(/[^\d+]/g, "");
  digits = digits.replace(/(?!^)\+/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  const bare = digits.replace(/^\+/, "");
  if (/^[6-9]\d{9}$/.test(bare)) return { ok: true, value: `+91${bare}` };
  if (/^91[6-9]\d{9}$/.test(bare)) return { ok: true, value: `+${bare}` };
  if (/^\d{10,15}$/.test(bare) && digits.startsWith("+")) {
    return { ok: true, value: `+${bare}` };
  }
  return { ok: false, value: "" };
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || "").trim());
}

export function isValidDateString(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function validateEnquiry(input = {}) {
  const errors = {};

  const name = cleanText(input.name, 120);
  if (name.length < 2) errors.name = "Please share your full name.";

  const whatsappResult = normalizeWhatsApp(input.whatsapp);
  if (!whatsappResult.ok) {
    errors.whatsapp = "Enter a valid WhatsApp number, e.g. 85949 77968 or +91 85949 77968.";
  }

  const email = cleanText(input.email, 254).toLowerCase();
  if (!isValidEmail(email)) errors.email = "Enter a valid email address.";

  const requestedType = cleanText(input.eventType, 80);
  const eventType = EVENT_TYPES.includes(requestedType) ? requestedType : "";
  if (!eventType) errors.eventType = "Choose an event type.";

  const eventDate = cleanText(input.eventDate, 10);
  if (!isValidDateString(eventDate)) errors.eventDate = "Choose a valid event date.";

  const location = cleanText(input.location, 160);
  if (location.length < 2) errors.location = "Share the city or venue location.";

  const guestRaw = cleanText(input.guestCount, 20).replace(/[,\s]/g, "");
  const guestCount = /^\d+$/.test(guestRaw) ? Number(guestRaw) : NaN;
  if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 1000000) {
    errors.guestCount = "Enter an expected guest count between 1 and 10,00,000.";
  }

  const budget = cleanText(input.budget, 120);
  if (budget.length < 1) errors.budget = "Choose an approximate budget range.";

  const requirements = cleanText(input.requirements, 5000);
  if (requirements.length < 10) {
    errors.requirements = "Tell us a little more about your event (at least 10 characters).";
  }

  const vendorInterest = cleanText(input.vendorInterest, 160);
  const vendorSlug = cleanText(input.vendorSlug, 120).toLowerCase();
  const serviceSlug = cleanText(input.serviceSlug, 120).toLowerCase();

  const clean = {
    name,
    whatsapp: whatsappResult.value || cleanText(input.whatsapp, 40),
    email,
    eventType,
    eventDate,
    location,
    guestCount: Number.isInteger(guestCount) ? guestCount : 0,
    budget,
    requirements,
    vendorInterest,
    vendorSlug,
    serviceSlug,
  };

  return { ok: Object.keys(errors).length === 0, errors, clean };
}

export function buildEnquiryMessage(form, reference) {
  const lines = [
    "Hello AEVUM Events & Productions,",
    "I would like to plan an event. Here are my details:",
    "",
    `Reference: ${reference}`,
    `Name: ${form.name}`,
    `WhatsApp number: ${form.whatsapp}`,
    `Email: ${form.email}`,
    `Event type: ${form.eventType}`,
    `Event date: ${form.eventDate}`,
    `Location: ${form.location}`,
    `Guest count: ${form.guestCount}`,
    `Budget: ${form.budget}`,
  ];

  if (form.vendorInterest) {
    lines.push(`Vendor enquiry: ${form.vendorInterest}`);
  }

  lines.push("", "Requirements & ideas:", form.requirements);
  lines.push(
    "",
    "I understand that enquiries are handled by AEVUM Events & Productions and are not passed directly to vendors.",
  );
  return lines.join("\n");
}

export function buildWhatsAppUrl(text) {
  return `${CONTACT.whatsappHref}?text=${encodeURIComponent(text)}`;
}
