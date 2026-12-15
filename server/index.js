import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createStore } from "./store.js";
import { createAuth } from "./auth.js";
import {
  buildEnquiryMessage,
  buildWhatsAppUrl,
  generateEnquiryReference,
  validateEnquiry,
  ENQUIRY_STATUSES,
} from "../src/enquiry.js";
import {
  CONTENT_LIMITS,
  cleanText,
  isSafeHttpUrl,
  newId,
  normalizePhotos,
  normalizePrice,
  normalizeStringList,
  slugify,
} from "./admin-validation.js";
import { CONTENT_KEYS } from "./seed.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

function rateLimiter({ windowMs, max, message }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || "unknown";
    const recent = (hits.get(key) || []).filter((time) => now - time < windowMs);
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 5000) {
      for (const [mapKey, times] of hits) {
        if (!times.length || now - times[times.length - 1] > windowMs) hits.delete(mapKey);
      }
    }
    if (recent.length > max) {
      res.setHeader("Retry-After", String(Math.ceil(windowMs / 1000)));
      return res.status(429).json({ ok: false, error: message });
    }
    return next();
  };
}

function isSameOrigin(req) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return true;
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

function publicVendor(vendor) {
  const photos = normalizePhotos(vendor.photos)
    .filter((photo) => isSafeHttpUrl(photo.url))
    .slice(0, 12);
  const price = normalizePrice(vendor.startingPrice);
  return {
    id: vendor.id,
    slug: vendor.slug,
    businessName: vendor.businessName,
    categorySlug: vendor.categorySlug,
    description: vendor.description,
    location: vendor.location,
    // Only AEVUM-verified prices are ever exposed publicly.
    startingPrice: vendor.verified && price !== null ? price : null,
    startingPriceUnit: cleanText(vendor.startingPriceUnit, 60) || "onwards",
    priceNote: vendor.verified ? cleanText(vendor.priceNote, 180) : "",
    verified: Boolean(vendor.verified),
    photos,
    updatedAt: vendor.updatedAt,
  };
}

function publicService(service, state) {
  const packages = state.packages
    .filter((pkg) => pkg.serviceSlug === service.slug && pkg.isPublished !== false)
    .map((pkg) => ({
      id: pkg.id,
      serviceSlug: pkg.serviceSlug,
      name: pkg.name,
      description: pkg.description,
      price: normalizePrice(pkg.price),
      priceNote: cleanText(pkg.priceNote, 180),
      inclusions: normalizeStringList(pkg.inclusions),
      isPublished: true,
      updatedAt: pkg.updatedAt,
    }));
  return {
    id: service.id,
    slug: service.slug,
    title: service.title,
    eyebrow: service.eyebrow,
    summary: service.summary,
    description: service.description,
    highlights: normalizeStringList(service.highlights),
    process: normalizeStringList(service.process),
    faqs: Array.isArray(service.faqs)
      ? service.faqs
          .filter((faq) => faq && faq.question && faq.answer)
          .map((faq) => ({
            question: cleanText(faq.question, 300),
            answer: cleanText(faq.answer, 2000),
          }))
      : [],
    isPublished: service.isPublished !== false,
    packages,
    updatedAt: service.updatedAt,
  };
}

function buildPublicSite(state, storage) {
  const publicVendors = state.vendors
    .filter((vendor) => vendor.isPublished !== false)
    .map(publicVendor)
    .sort((a, b) => a.businessName.localeCompare(b.businessName));
  const vendorIds = new Set(publicVendors.map((vendor) => vendor.id));

  const categories = state.categories
    .slice()
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((category) => ({
      id: category.id,
      slug: category.slug,
      name: category.name,
      description: category.description,
      sortOrder: category.sortOrder ?? 0,
      vendorCount: publicVendors.filter((vendor) => vendor.categorySlug === category.slug).length,
    }));

  const services = state.services
    .filter((service) => service.isPublished !== false)
    .map((service) => publicService(service, state));

  const portfolio = state.portfolio
    .filter((entry) => entry.isPublished !== false)
    .filter((entry) => entry.kind !== "vendor-showcase" || (entry.vendorId && vendorIds.has(entry.vendorId)))
    .map((entry) => {
      const vendor = entry.vendorId ? publicVendors.find((v) => v.id === entry.vendorId) : null;
      return {
        id: entry.id,
        kind: entry.kind,
        title: entry.title,
        summary: entry.summary,
        description: entry.description,
        imageUrls: (Array.isArray(entry.imageUrls) ? entry.imageUrls : []).filter(isSafeHttpUrl).slice(0, 12),
        conceptPalette: cleanText(entry.conceptPalette, 240),
        vendor: vendor ? { id: vendor.id, slug: vendor.slug, businessName: vendor.businessName } : null,
        isFeatured: Boolean(entry.isFeatured),
        updatedAt: entry.updatedAt,
      };
    });

  return {
    content: { ...state.content },
    categories,
    vendors: publicVendors,
    services,
    portfolio,
    storage: {
      engine: storage?.engine === "postgres" ? "postgres" : "file",
      durable: Boolean(storage?.durable),
      ok: storage?.ok !== false,
    },
    updatedAt: state.meta?.updatedAt ?? null,
  };
}

function adminData(state) {
  return {
    content: { ...state.content },
    categories: state.categories,
    vendors: state.vendors,
    services: state.services,
    packages: state.packages,
    portfolio: state.portfolio,
    enquiries: state.enquiries,
    meta: state.meta,
  };
}

function validationError(res, errors, message = "Please check the highlighted fields.") {
  return res.status(422).json({ ok: false, error: message, errors });
}

function notFound(res, message = "Not found.") {
  return res.status(404).json({ ok: false, error: message });
}

export function createApp({ store = createStore(), auth = createAuth() } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "64kb" }));

  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    res.setHeader(
      "Content-Security-Policy",
      [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        "img-src 'self' data: https:",
        "connect-src 'self'",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "object-src 'none'",
      ].join("; "),
    );
    next();
  });

  const loginLimiter = rateLimiter({
    windowMs: 10 * 60 * 1000,
    max: 8,
    message: "Too many sign-in attempts. Please wait a few minutes and try again.",
  });
  const enquiryLimiter = rateLimiter({
    windowMs: 10 * 60 * 1000,
    max: 30,
    message: "Too many enquiries sent from this connection. Please try again shortly.",
  });

  app.get("/api/health", async (_req, res) => {
    const storage = await store.health();
    res.setHeader("Cache-Control", "no-store");
    res.json({
      status: "ok",
      service: "aevum-events-website",
      storage,
      adminConfigured: auth.configured,
      databaseConfigured: storage.configuredDatabase,
    });
  });

  // -------------------------------------------------------------------------
  // Public site content
  // -------------------------------------------------------------------------
  app.get("/api/public/site", async (_req, res) => {
    const { state, storage } = await store.getState();
    res.setHeader("Cache-Control", "no-store");
    res.json({ ok: true, ...buildPublicSite(state, storage) });
  });

  // -------------------------------------------------------------------------
  // Event enquiries: validate, save if possible, and return a WhatsApp handoff
  // -------------------------------------------------------------------------
  const handleEnquiry = async (req, res) => {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const { ok, errors, clean } = validateEnquiry(body);
    if (!ok) return validationError(res, errors);

    const requestedReference = cleanText(body.reference, 20).toUpperCase();
    const reference = /^AEV-[0-9A-F]{6}$/.test(requestedReference)
      ? requestedReference
      : generateEnquiryReference();

    const entry = {
      id: newId("enq"),
      reference,
      ...clean,
      status: "new",
      adminNotes: "",
      source: cleanText(body.source, 40) || "website",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    let saved = false;
    let duplicate = false;
    let storage = null;
    let warning = "";
    try {
      const result = await store.mutateState((state) => {
        const existing = state.enquiries.find((item) => item.reference === reference);
        if (existing) {
          duplicate = true;
          return state;
        }
        state.enquiries.push(entry);
        return state;
      });
      saved = true;
      void result;
      const latest = await store.getState();
      storage = latest.storage;
      if (!storage.ok) {
        saved = false;
        warning = "Your enquiry could not be saved to the database, but WhatsApp is ready to send.";
      }
    } catch (error) {
      console.error("[aevum-api] Could not save enquiry:", error.message);
      warning = "Your enquiry could not be saved right now, but WhatsApp is ready to send.";
    }
    void saved;

    const message = buildEnquiryMessage(clean, reference);
    res.setHeader("Cache-Control", "no-store");
    res.json({
      ok: true,
      saved: storage ? Boolean(storage.ok && !duplicate) || (Boolean(storage.ok) && duplicate) : false,
      duplicate,
      reference,
      whatsappUrl: buildWhatsAppUrl(message),
      message,
      storageEngine: storage?.engine ?? null,
      durable: Boolean(storage?.durable),
      warning,
    });
  };

  app.post("/api/enquiries", enquiryLimiter, handleEnquiry);
  // Backward-compatible path used by the earlier homepage form.
  app.post("/api/enquiry", enquiryLimiter, handleEnquiry);

  // -------------------------------------------------------------------------
  // Admin authentication
  // -------------------------------------------------------------------------
  app.use("/api/admin", (req, res, next) => {
    if (!isSameOrigin(req)) {
      return res.status(403).json({ ok: false, error: "Cross-origin request blocked." });
    }
    res.setHeader("Cache-Control", "no-store");
    return next();
  });

  app.get("/api/admin/session", (req, res) => {
    res.json({
      ok: true,
      configured: auth.configured,
      authenticated: auth.configured && auth.isAuthenticated(req),
      cookieName: auth.cookieName,
    });
  });

  app.post("/api/admin/login", loginLimiter, (req, res) => {
    if (!auth.configured) {
      return res.status(503).json({
        ok: false,
        error: "Admin login is not configured. Set ADMIN_PASSWORD_HASH or ADMIN_PASSWORD and SESSION_SECRET.",
      });
    }
    const password = req.body?.password;
    if (typeof password !== "string" || password.length === 0 || password.length > 1024) {
      return res.status(422).json({ ok: false, error: "Enter the admin password." });
    }
    if (!auth.verifyPassword(password)) {
      return res.status(401).json({ ok: false, error: "Invalid administrator password." });
    }
    const token = auth.issueToken();
    auth.setCookie(res, req, token);
    return res.json({ ok: true, authenticated: true });
  });

  app.post("/api/admin/logout", (req, res) => {
    auth.clearCookie(res, req);
    res.json({ ok: true, authenticated: false });
  });

  const requireAdmin = (req, res, next) => {
    if (!auth.configured) {
      return res.status(503).json({
        ok: false,
        error: "Admin access is not configured. Set ADMIN_PASSWORD_HASH and SESSION_SECRET in the app environment.",
      });
    }
    if (!auth.isAuthenticated(req)) {
      return res.status(401).json({ ok: false, error: "Please sign in to continue." });
    }
    return next();
  };

  app.use("/api/admin", requireAdmin);

  app.get("/api/admin/data", async (_req, res) => {
    const { state, storage } = await store.getState();
    res.json({
      ok: true,
      data: adminData(state),
      storage,
      config: {
        adminConfigured: auth.configured,
        databaseConfigured: storage.configuredDatabase,
      },
    });
  });

  // -------------------------------------------------------------------------
  // Admin content management
  // -------------------------------------------------------------------------
  async function respondWithState(res, nextState, extra = {}) {
    res.json({ ok: true, data: adminData(nextState), ...extra });
  }

  app.put("/api/admin/content", async (req, res) => {
    const input = req.body?.content;
    if (!input || typeof input !== "object") {
      return validationError(res, { content: "Content must be an object." });
    }
    const updates = {};
    for (const key of CONTENT_KEYS) {
      if (key in input) {
        if (typeof input[key] !== "string") {
          return validationError(res, { [key]: "This field must be text." });
        }
        updates[key] = cleanText(input[key], CONTENT_LIMITS[key] ?? 1200);
      }
    }
    if (Object.keys(updates).length === 0) {
      return validationError(res, { content: "No editable content fields were provided." });
    }
    const next = await store.mutateState((state) => {
      state.content = { ...state.content, ...updates };
      return state;
    });
    return respondWithState(res, next, { content: next.content });
  });

  // Categories ---------------------------------------------------------------
  function validateCategory(body, state, existingId = null) {
    const errors = {};
    const name = cleanText(body.name, 80);
    if (name.length < 2) errors.name = "Category name is required.";
    const slug = slugify(body.slug || name);
    if (!slug) errors.slug = "Enter a valid category URL slug.";
    if (state.categories.some((cat) => cat.slug === slug && cat.id !== existingId)) {
      errors.slug = "A category with this slug already exists.";
    }
    const description = cleanText(body.description, 600);
    if (description.length < 10) errors.description = "Add a short category description (10+ characters).";
    const sortOrderRaw = Number(body.sortOrder ?? 0);
    const sortOrder = Number.isFinite(sortOrderRaw) ? Math.round(sortOrderRaw) : 0;
    return { errors, values: { name, slug, description, sortOrder } };
  }

  app.post("/api/admin/categories", async (req, res) => {
    const body = req.body ?? {};
    let created = null;
    let failure = null;
    const next = await store.mutateState((state) => {
      const { errors, values } = validateCategory(body, state);
      if (Object.keys(errors).length) {
        failure = errors;
        return state;
      }
      const now = new Date().toISOString();
      created = {
        id: newId("cat"),
        ...values,
        isCore: false,
        createdAt: now,
        updatedAt: now,
      };
      state.categories.push(created);
      return state;
    });
    if (failure) return validationError(res, failure);
    return respondWithState(res, next, { item: created });
  });

  app.put("/api/admin/categories/:id", async (req, res) => {
    const body = req.body ?? {};
    let failure = null;
    let missing = false;
    let updated = null;
    const next = await store.mutateState((state) => {
      const category = state.categories.find((cat) => cat.id === req.params.id);
      if (!category) {
        missing = true;
        return state;
      }
      const { errors, values } = validateCategory({ ...category, ...body }, state, category.id);
      if (Object.keys(errors).length) {
        failure = errors;
        return state;
      }
      if (category.isCore && values.slug !== category.slug) {
        failure = { slug: "The nine core category slugs are fixed. You can edit the display name and description." };
        return state;
      }
      Object.assign(category, values, { updatedAt: new Date().toISOString() });
      updated = category;
      return state;
    });
    if (missing) return notFound(res, "Category not found.");
    if (failure) return validationError(res, failure);
    return respondWithState(res, next, { item: updated });
  });

  app.delete("/api/admin/categories/:id", async (req, res) => {
    let missing = false;
    let conflict = null;
    const next = await store.mutateState((state) => {
      const index = state.categories.findIndex((cat) => cat.id === req.params.id);
      if (index === -1) {
        missing = true;
        return state;
      }
      const category = state.categories[index];
      if (category.isCore) {
        conflict = "The nine core vendor categories are required by the site and cannot be deleted.";
        return state;
      }
      if (state.vendors.some((vendor) => vendor.categorySlug === category.slug)) {
        conflict = "Move or remove vendors in this category before deleting it.";
        return state;
      }
      state.categories.splice(index, 1);
      return state;
    });
    if (missing) return notFound(res, "Category not found.");
    if (conflict) return res.status(409).json({ ok: false, error: conflict });
    return respondWithState(res, next);
  });

  // Vendors -----------------------------------------------------------------
  function validateVendor(body, state, existingId = null) {
    const errors = {};
    const businessName = cleanText(body.businessName, 120);
    if (businessName.length < 2) errors.businessName = "Business name is required.";
    const slug = slugify(body.slug || businessName);
    if (!slug) errors.slug = "Enter a valid vendor URL slug.";
    if (state.vendors.some((vendor) => vendor.slug === slug && vendor.id !== existingId)) {
      errors.slug = "A vendor with this slug already exists.";
    }
    const categorySlug = cleanText(body.categorySlug, 80);
    if (!state.categories.some((cat) => cat.slug === categorySlug)) {
      errors.categorySlug = "Choose an existing vendor category.";
    }
    const description = cleanText(body.description, 2000);
    if (description.length < 10) errors.description = "Add a vendor description (10+ characters).";
    const location = cleanText(body.location, 160);
    if (location.length < 2) errors.location = "Add the vendor's operating location.";
    const price = normalizePrice(body.startingPrice);
    if (price === undefined) errors.startingPrice = "Enter a valid starting price or leave it blank.";
    const verified = Boolean(body.verified);
    if (verified && (price === null || price === undefined)) {
      errors.startingPrice = "Add a verified starting price before marking this vendor as verified.";
    }
    const photos = normalizePhotos(body.photos);
    if (photos.some((photo) => !isSafeHttpUrl(photo.url))) {
      errors.photos = "Each photo must be a valid http(s) image URL.";
    }
    return {
      errors,
      values: {
        businessName,
        slug,
        categorySlug,
        description,
        location,
        startingPrice: price ?? null,
        startingPriceUnit: cleanText(body.startingPriceUnit, 60) || "onwards",
        priceNote: cleanText(body.priceNote, 180),
        verified,
        photos: photos.slice(0, 12),
        privateContact: cleanText(body.privateContact, 240),
        internalNotes: cleanText(body.internalNotes, 2000),
        isPublished: body.isPublished !== false,
      },
    };
  }

  app.post("/api/admin/vendors", async (req, res) => {
    let failure = null;
    let created = null;
    const next = await store.mutateState((state) => {
      const { errors, values } = validateVendor(req.body ?? {}, state);
      if (Object.keys(errors).length) {
        failure = errors;
        return state;
      }
      const now = new Date().toISOString();
      created = { id: newId("vendor"), ...values, createdAt: now, updatedAt: now };
      state.vendors.push(created);
      return state;
    });
    if (failure) return validationError(res, failure);
    return respondWithState(res, next, { item: created });
  });

  app.put("/api/admin/vendors/:id", async (req, res) => {
    let failure = null;
    let missing = false;
    let updated = null;
    const next = await store.mutateState((state) => {
      const vendor = state.vendors.find((item) => item.id === req.params.id);
      if (!vendor) {
        missing = true;
        return state;
      }
      const { errors, values } = validateVendor({ ...vendor, ...(req.body ?? {}) }, state, vendor.id);
      if (Object.keys(errors).length) {
        failure = errors;
        return state;
      }
      Object.assign(vendor, values, { updatedAt: new Date().toISOString() });
      updated = vendor;
      return state;
    });
    if (missing) return notFound(res, "Vendor not found.");
    if (failure) return validationError(res, failure);
    return respondWithState(res, next, { item: updated });
  });

  app.delete("/api/admin/vendors/:id", async (req, res) => {
    let missing = false;
    let conflict = null;
    const next = await store.mutateState((state) => {
      const index = state.vendors.findIndex((vendor) => vendor.id === req.params.id);
      if (index === -1) {
        missing = true;
        return state;
      }
      const linked = state.portfolio.filter((entry) => entry.vendorId === req.params.id);
      if (linked.length) {
        conflict = "This vendor is linked to portfolio entries. Remove or relink those entries first.";
        return state;
      }
      state.vendors.splice(index, 1);
      return state;
    });
    if (missing) return notFound(res, "Vendor not found.");
    if (conflict) return res.status(409).json({ ok: false, error: conflict });
    return respondWithState(res, next);
  });

  // Services ----------------------------------------------------------------
  function validateService(body, state, existing = null) {
    const errors = {};
    const title = cleanText(body.title, 140);
    if (title.length < 2) errors.title = "Service title is required.";
    let slug = existing?.slug || slugify(body.slug || title);
    if (!slug) errors.slug = "Enter a valid service URL slug.";
    if (!existing && state.services.some((service) => service.slug === slug)) {
      errors.slug = "A service with this slug already exists.";
    }
    const summary = cleanText(body.summary, 500);
    if (summary.length < 10) errors.summary = "Add a short summary (10+ characters).";
    const description = cleanText(body.description, 6000);
    if (description.length < 20) errors.description = "Add a detailed description (20+ characters).";
    const faqs = Array.isArray(body.faqs)
      ? body.faqs
          .map((faq) => ({
            question: cleanText(faq?.question, 300),
            answer: cleanText(faq?.answer, 2000),
          }))
          .filter((faq) => faq.question || faq.answer)
          .slice(0, 12)
      : [];
    if (faqs.some((faq) => !faq.question || !faq.answer)) {
      errors.faqs = "Each FAQ needs both a question and an answer.";
    }
    return {
      errors,
      values: {
        title,
        slug,
        eyebrow: cleanText(body.eyebrow, 80),
        summary,
        description,
        highlights: normalizeStringList(body.highlights, 20, 300),
        process: normalizeStringList(body.process, 20, 300),
        faqs,
        isPublished: body.isPublished !== false,
      },
    };
  }

  app.post("/api/admin/services", async (req, res) => {
    let failure = null;
    let created = null;
    const next = await store.mutateState((state) => {
      const { errors, values } = validateService(req.body ?? {}, state);
      if (Object.keys(errors).length) {
        failure = errors;
        return state;
      }
      const now = new Date().toISOString();
      created = { id: newId("service"), ...values, isCore: false, createdAt: now, updatedAt: now };
      state.services.push(created);
      return state;
    });
    if (failure) return validationError(res, failure);
    return respondWithState(res, next, { item: created });
  });

  app.put("/api/admin/services/:id", async (req, res) => {
    let failure = null;
    let missing = false;
    let updated = null;
    const next = await store.mutateState((state) => {
      const service = state.services.find((item) => item.id === req.params.id);
      if (!service) {
        missing = true;
        return state;
      }
      const { errors, values } = validateService({ ...service, ...(req.body ?? {}) }, state, service);
      if (Object.keys(errors).length) {
        failure = errors;
        return state;
      }
      Object.assign(service, values, { updatedAt: new Date().toISOString() });
      updated = service;
      return state;
    });
    if (missing) return notFound(res, "Service not found.");
    if (failure) return validationError(res, failure);
    return respondWithState(res, next, { item: updated });
  });

  app.delete("/api/admin/services/:id", async (req, res) => {
    let missing = false;
    let conflict = null;
    const next = await store.mutateState((state) => {
      const index = state.services.findIndex((item) => item.id === req.params.id);
      if (index === -1) {
        missing = true;
        return state;
      }
      const service = state.services[index];
      if (service.isCore || ["weddings", "birthdays", "anniversaries", "private-parties", "proposals", "college-events", "corporate-events", "concerts", "live-productions"].includes(service.slug)) {
        conflict = "The nine core event services are required by the site and cannot be deleted.";
        return state;
      }
      if (state.packages.some((pkg) => pkg.serviceSlug === service.slug)) {
        conflict = "Delete packages for this service before deleting the service.";
        return state;
      }
      state.services.splice(index, 1);
      return state;
    });
    if (missing) return notFound(res, "Service not found.");
    if (conflict) return res.status(409).json({ ok: false, error: conflict });
    return respondWithState(res, next);
  });

  // Packages ----------------------------------------------------------------
  function validatePackage(body, state, existingId = null) {
    const errors = {};
    const serviceSlug = cleanText(body.serviceSlug, 80);
    if (!state.services.some((service) => service.slug === serviceSlug)) {
      errors.serviceSlug = "Choose an existing service.";
    }
    const name = cleanText(body.name, 140);
    if (name.length < 2) errors.name = "Package name is required.";
    const description = cleanText(body.description, 1200);
    if (description.length < 10) errors.description = "Add a package description (10+ characters).";
    const price = normalizePrice(body.price);
    if (price === undefined) errors.price = "Enter a valid price or leave it blank.";
    if (
      state.packages.some(
        (pkg) => pkg.serviceSlug === serviceSlug && pkg.name.toLowerCase() === name.toLowerCase() && pkg.id !== existingId,
      )
    ) {
      errors.name = "A package with this name already exists for the service.";
    }
    return {
      errors,
      values: {
        serviceSlug,
        name,
        description,
        price: price ?? null,
        priceNote: cleanText(body.priceNote, 180),
        inclusions: normalizeStringList(body.inclusions, 30, 240),
        isPublished: body.isPublished !== false,
      },
    };
  }

  app.post("/api/admin/packages", async (req, res) => {
    let failure = null;
    let created = null;
    const next = await store.mutateState((state) => {
      const { errors, values } = validatePackage(req.body ?? {}, state);
      if (Object.keys(errors).length) {
        failure = errors;
        return state;
      }
      const now = new Date().toISOString();
      created = { id: newId("pkg"), ...values, createdAt: now, updatedAt: now };
      state.packages.push(created);
      return state;
    });
    if (failure) return validationError(res, failure);
    return respondWithState(res, next, { item: created });
  });

  app.put("/api/admin/packages/:id", async (req, res) => {
    let failure = null;
    let missing = false;
    let updated = null;
    const next = await store.mutateState((state) => {
      const pkg = state.packages.find((item) => item.id === req.params.id);
      if (!pkg) {
        missing = true;
        return state;
      }
      const { errors, values } = validatePackage({ ...pkg, ...(req.body ?? {}) }, state, pkg.id);
      if (Object.keys(errors).length) {
        failure = errors;
        return state;
      }
      Object.assign(pkg, values, { updatedAt: new Date().toISOString() });
      updated = pkg;
      return state;
    });
    if (missing) return notFound(res, "Package not found.");
    if (failure) return validationError(res, failure);
    return respondWithState(res, next, { item: updated });
  });

  app.delete("/api/admin/packages/:id", async (req, res) => {
    let missing = false;
    const next = await store.mutateState((state) => {
      const index = state.packages.findIndex((item) => item.id === req.params.id);
      if (index === -1) {
        missing = true;
        return state;
      }
      state.packages.splice(index, 1);
      return state;
    });
    if (missing) return notFound(res, "Package not found.");
    return respondWithState(res, next);
  });

  // Portfolio ---------------------------------------------------------------
  const PORTFOLIO_KINDS = ["aevum-project", "vendor-showcase", "concept"];

  function validatePortfolio(body, state, existingId = null) {
    const errors = {};
    const kind = PORTFOLIO_KINDS.includes(body.kind) ? body.kind : "";
    if (!kind) errors.kind = "Choose a portfolio type.";
    const title = cleanText(body.title, 160);
    if (title.length < 2) errors.title = "Title is required.";
    const summary = cleanText(body.summary, 600);
    if (summary.length < 10) errors.summary = "Add a short summary (10+ characters).";
    const description = cleanText(body.description, 6000);
    const imageUrls = normalizeStringList(body.imageUrls, 12, 1200);
    if (imageUrls.some((url) => !isSafeHttpUrl(url))) {
      errors.imageUrls = "Each image must be a valid http(s) URL.";
    }
    let vendorId = cleanText(body.vendorId, 80) || null;
    if (kind === "vendor-showcase") {
      if (!vendorId || !state.vendors.some((vendor) => vendor.id === vendorId)) {
        errors.vendorId = "Choose the vendor that supplied this showcase work.";
      }
    } else if (kind === "aevum-project") {
      vendorId = null;
    } else if (vendorId && !state.vendors.some((vendor) => vendor.id === vendorId)) {
      vendorId = null;
    }
    return {
      errors,
      values: {
        kind,
        title,
        summary,
        description,
        imageUrls: imageUrls.slice(0, 12),
        conceptPalette: kind === "concept" ? cleanText(body.conceptPalette, 240) : "",
        vendorId,
        isPublished: body.isPublished !== false,
        isFeatured: Boolean(body.isFeatured),
      },
    };
  }

  app.post("/api/admin/portfolio", async (req, res) => {
    let failure = null;
    let created = null;
    const next = await store.mutateState((state) => {
      const body = req.body ?? {};
      const { errors, values } = validatePortfolio(body, state);
      if (Object.keys(errors).length) {
        failure = errors;
        return state;
      }
      const now = new Date().toISOString();
      created = { id: newId("pf"), ...values, createdAt: now, updatedAt: now };
      state.portfolio.push(created);
      return state;
    });
    if (failure) return validationError(res, failure);
    return respondWithState(res, next, { item: created });
  });

  app.put("/api/admin/portfolio/:id", async (req, res) => {
    let failure = null;
    let missing = false;
    let updated = null;
    const next = await store.mutateState((state) => {
      const entry = state.portfolio.find((item) => item.id === req.params.id);
      if (!entry) {
        missing = true;
        return state;
      }
      const { errors, values } = validatePortfolio({ ...entry, ...(req.body ?? {}) }, state, entry.id);
      if (Object.keys(errors).length) {
        failure = errors;
        return state;
      }
      Object.assign(entry, values, { updatedAt: new Date().toISOString() });
      updated = entry;
      return state;
    });
    if (missing) return notFound(res, "Portfolio entry not found.");
    if (failure) return validationError(res, failure);
    return respondWithState(res, next, { item: updated });
  });

  app.delete("/api/admin/portfolio/:id", async (req, res) => {
    let missing = false;
    const next = await store.mutateState((state) => {
      const index = state.portfolio.findIndex((item) => item.id === req.params.id);
      if (index === -1) {
        missing = true;
        return state;
      }
      state.portfolio.splice(index, 1);
      return state;
    });
    if (missing) return notFound(res, "Portfolio entry not found.");
    return respondWithState(res, next);
  });

  // Enquiries ---------------------------------------------------------------
  app.put("/api/admin/enquiries/:id", async (req, res) => {
    const body = req.body ?? {};
    let failure = null;
    let missing = false;
    let updated = null;
    const next = await store.mutateState((state) => {
      const enquiry = state.enquiries.find((item) => item.id === req.params.id);
      if (!enquiry) {
        missing = true;
        return state;
      }
      const errors = {};
      const status = body.status === undefined ? enquiry.status : body.status;
      if (!ENQUIRY_STATUSES.includes(status)) errors.status = "Choose a valid enquiry status.";
      const adminNotes =
        body.adminNotes === undefined ? enquiry.adminNotes ?? "" : cleanText(body.adminNotes, 5000);
      if (Object.keys(errors).length) {
        failure = errors;
        return state;
      }
      Object.assign(enquiry, { status, adminNotes, updatedAt: new Date().toISOString() });
      updated = enquiry;
      return state;
    });
    if (missing) return notFound(res, "Enquiry not found.");
    if (failure) return validationError(res, failure);
    return respondWithState(res, next, { item: updated });
  });

  app.delete("/api/admin/enquiries/:id", async (req, res) => {
    let missing = false;
    const next = await store.mutateState((state) => {
      const index = state.enquiries.findIndex((item) => item.id === req.params.id);
      if (index === -1) {
        missing = true;
        return state;
      }
      state.enquiries.splice(index, 1);
      return state;
    });
    if (missing) return notFound(res, "Enquiry not found.");
    return respondWithState(res, next);
  });

  // Unknown API paths must not fall through to the SPA
  app.use("/api", (_req, res) => notFound(res, "API endpoint not found."));

  // -------------------------------------------------------------------------
  // Static client + SPA fallback
  // -------------------------------------------------------------------------
  app.use(
    express.static(distDir, {
      index: false,
      maxAge: "1h",
      setHeaders(res, filePath) {
        if (filePath.endsWith("index.html")) res.setHeader("Cache-Control", "no-cache");
      },
    }),
  );

  app.get(/.*/, (_req, res) => {
    res.setHeader("Cache-Control", "no-cache");
    res.sendFile(path.join(distDir, "index.html"));
  });

  // Final error handler, including malformed JSON bodies.
  app.use((error, _req, res, _next) => {
    if (error?.type === "entity.too.large") {
      return res.status(413).json({ ok: false, error: "Request body is too large." });
    }
    if (error instanceof SyntaxError && "body" in error) {
      return res.status(400).json({ ok: false, error: "Request body is not valid JSON." });
    }
    console.error("[aevum-api] Unhandled error:", error?.message || error);
    if (res.headersSent) return;
    return res.status(500).json({ ok: false, error: "Something went wrong on the server." });
  });

  return app;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const app = createApp();
  app.listen(PORT, HOST, () => {
    console.log(`AEVUM server listening on http://${HOST}:${PORT}`);
  });
}
