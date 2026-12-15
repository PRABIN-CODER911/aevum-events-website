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
    "I understand that enquiries are handled by AEVUM Events & Productions and are not passed directly to vendors."
  );
  return lines.join("\n");
}

export function buildWhatsAppUrl(text) {
  return `${CONTACT.whatsappHref}?text=${encodeURIComponent(text)}`;
}
