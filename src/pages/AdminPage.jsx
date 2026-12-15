import { useEffect, useState } from "react";
import { apiRequest, formatDate, formatPrice } from "../api.js";
import { ENQUIRY_STATUSES } from "../enquiry.js";

const CONTENT_LABELS = [
  ["heroSubtitle", "Homepage hero subtitle"],
  ["aboutIntro", "Homepage introduction paragraph"],
  ["portfolioLead", "Portfolio intro line"],
  ["contactLead", "Contact page intro line"],
  ["enquiryNotice", "Enquiry notice (homepage & contact)"],
  ["footerNote", "Footer note"],
];

const PORTFOLIO_KINDS = [
  ["aevum-project", "Actual AEVUM Project"],
  ["vendor-showcase", "Vendor Showcase"],
  ["concept", "Concept / Event Design"],
];

const TABS = [
  ["enquiries", "Enquiries"],
  ["vendors", "Vendors"],
  ["categories", "Categories"],
  ["services", "Services"],
  ["packages", "Packages"],
  ["portfolio", "Portfolio"],
  ["content", "Website Content"],
];

function parseLines(value) {
  return String(value || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseFaqs(value) {
  return parseLines(value)
    .map((line) => {
      const index = line.indexOf("|");
      if (index === -1) return { question: line, answer: "" };
      return { question: line.slice(0, index).trim(), answer: line.slice(index + 1).trim() };
    })
    .filter((faq) => faq.question || faq.answer);
}

function faqsToText(faqs) {
  return (faqs || []).map((faq) => `${faq.question} | ${faq.answer}`).join("\n");
}

function describeError(error) {
  if (!error) return "";
  const details = Object.values(error.errors || {}).filter(Boolean);
  return details.length ? `${error.message} ${details.join(" ")}` : error.message;
}

function FormMessage({ error, notice }) {
  if (error) return <p className="form-error">{error}</p>;
  if (notice) return <p className="form-notice">{notice}</p>;
  return null;
}

function Checkbox({ label, checked, onChange, hint }) {
  return (
    <label className="checkbox-field field--full">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <strong>{label}</strong>
        {hint ? <span className="field__hint">{hint}</span> : null}
      </span>
    </label>
  );
}

function AdminShell({ children, tab, setTab, counts, onLogout, storage }) {
  return (
    <main className="page-main admin-main">
      <section className="page-hero page-hero--compact">
        <div className="container">
          <p className="eyebrow">
            <span className="eyebrow__line" aria-hidden="true" />
            AEVUM Administrator
          </p>
          <h1 className="page-hero__title">Website dashboard</h1>
          <p className="page-hero__lead">
            Manage enquiries, vendor profiles and verified prices, service pages, packages, portfolio
            entries and website content.
          </p>
          <div className="admin-status-row">
            {storage ? (
              <span className={`storage-badge storage-badge--${storage.durable ? "durable" : "temporary"}`}>
                {storage.durable
                  ? `Database connected (${storage.engine})`
                  : "Temporary storage — configure DATABASE_URL for durable data"}
              </span>
            ) : null}
            <button type="button" className="btn btn--ghost btn--sm" onClick={onLogout}>
              Sign out
            </button>
          </div>
        </div>
      </section>

      <section className="section section--flush-top">
        <div className="container">
          <div className="admin-tabs" role="tablist" aria-label="Dashboard sections">
            {TABS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                className={`admin-tab${tab === key ? " admin-tab--active" : ""}`}
                onClick={() => setTab(key)}
              >
                {label}
                {typeof counts?.[key] === "number" ? (
                  <span className="admin-tab__count">{counts[key]}</span>
                ) : null}
              </button>
            ))}
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Enquiries                                                           */
/* ------------------------------------------------------------------ */

function EnquiryRow({ enquiry, onChanged }) {
  const [status, setStatus] = useState(enquiry.status || "new");
  const [notes, setNotes] = useState(enquiry.adminNotes || "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const save = async () => {
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const res = await apiRequest(`/api/admin/enquiries/${enquiry.id}`, {
        method: "PUT",
        body: { status, adminNotes: notes },
      });
      onChanged(res);
      setMessage("Enquiry updated.");
    } catch (err) {
      setError(describeError(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete enquiry ${enquiry.reference || enquiry.name}? This cannot be undone.`)) {
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await apiRequest(`/api/admin/enquiries/${enquiry.id}`, { method: "DELETE" });
      onChanged(res);
    } catch (err) {
      setError(describeError(err));
      setBusy(false);
    }
  };

  return (
    <article className="enquiry-admin-card">
      <header className="enquiry-admin-card__head">
        <div>
          <p className="enquiry-admin-card__ref">{enquiry.reference}</p>
          <h3 className="enquiry-admin-card__name">{enquiry.name}</h3>
          <p className="enquiry-admin-card__date">Received {formatDate(enquiry.createdAt)}</p>
        </div>
        <span className={`status-pill status-pill--${enquiry.status || "new"}`}>
          {enquiry.status || "new"}
        </span>
      </header>

      <dl className="enquiry-details">
        <div><dt>WhatsApp</dt><dd>{enquiry.whatsapp}</dd></div>
        <div><dt>Email</dt><dd>{enquiry.email}</dd></div>
        <div><dt>Event type</dt><dd>{enquiry.eventType}</dd></div>
        <div><dt>Date</dt><dd>{enquiry.eventDate}</dd></div>
        <div><dt>Location</dt><dd>{enquiry.location}</dd></div>
        <div><dt>Guests</dt><dd>{enquiry.guestCount}</dd></div>
        <div><dt>Budget</dt><dd>{enquiry.budget}</dd></div>
        {enquiry.vendorInterest ? (
          <div className="enquiry-details__wide">
            <dt>Vendor interest</dt>
            <dd>{enquiry.vendorInterest}</dd>
          </div>
        ) : null}
        {enquiry.serviceSlug ? (
          <div><dt>Service</dt><dd>{enquiry.serviceSlug}</dd></div>
        ) : null}
        <div className="enquiry-details__wide">
          <dt>Requirements</dt>
          <dd>{enquiry.requirements || "—"}</dd>
        </div>
      </dl>

      <div className="enquiry-admin-card__controls">
        <label className="field">
          <span className="field__label">Enquiry status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {ENQUIRY_STATUSES.map((value) => (
              <option key={value} value={value}>
                {value.charAt(0).toUpperCase() + value.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <label className="field field--grow">
          <span className="field__label">Internal notes (never shown publicly)</span>
          <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>
      </div>

      <FormMessage error={error} notice={message} />

      <div className="admin-form__actions">
        <button type="button" className="btn btn--primary btn--sm" onClick={save} disabled={busy}>
          Save status
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={remove} disabled={busy}>
          Delete
        </button>
      </div>
    </article>
  );
}

function EnquiriesPanel({ data, onChanged }) {
  const enquiries = (data?.enquiries || [])
    .slice()
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

  return (
    <div className="admin-panel">
      <div className="admin-panel__head">
        <div>
          <h2 className="admin-panel__title">Client enquiries</h2>
          <p className="admin-panel__text">
            Private enquiry data. Only signed-in administrators can see this list. Update status and
            keep internal notes here.
          </p>
        </div>
      </div>
      {enquiries.length === 0 ? (
        <div className="empty-state empty-state--compact">
          <h3 className="empty-state__title">No enquiries yet.</h3>
          <p className="empty-state__text">
            Enquiries submitted through the homepage or service pages will appear here.
          </p>
        </div>
      ) : (
        <div className="enquiry-admin-list">
          {enquiries.map((enquiry) => (
            <EnquiryRow key={enquiry.id} enquiry={enquiry} onChanged={onChanged} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

function CategoryForm({ initial, onSave, onCancel, busy, error }) {
  const [form, setForm] = useState(() => ({
    name: initial?.name || "",
    slug: initial?.slug || "",
    description: initial?.description || "",
    sortOrder: initial?.sortOrder ?? 0,
  }));
  const set = (key) => (e) => setForm((current) => ({ ...current, [key]: e.target.value }));

  return (
    <form
      className="admin-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({
          ...form,
          sortOrder: Number(form.sortOrder) || 0,
        });
      }}
    >
      <FormMessage error={error} />
      <div className="field-grid">
        <label className="field">
          <span className="field__label">Category name *</span>
          <input value={form.name} onChange={set("name")} />
        </label>
        <label className="field">
          <span className="field__label">Slug {initial ? "(fixed)" : ""}</span>
          <input value={form.slug} onChange={set("slug")} readOnly={Boolean(initial)} />
        </label>
        <label className="field field--full">
          <span className="field__label">Description</span>
          <textarea rows={3} value={form.description} onChange={set("description")} />
        </label>
        <label className="field">
          <span className="field__label">Sort order</span>
          <input type="number" value={form.sortOrder} onChange={set("sortOrder")} />
        </label>
      </div>
      <div className="admin-form__actions">
        <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
          Save category
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function CategoriesPanel({ data, onChanged, setPanelError }) {
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const categories = (data?.categories || []).slice().sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  const save = async (values) => {
    setBusy(true);
    setError("");
    try {
      const res = await apiRequest(
        editing?.id ? `/api/admin/categories/${editing.id}` : "/api/admin/categories",
        { method: editing?.id ? "PUT" : "POST", body: values },
      );
      onChanged(res);
      setEditing(null);
    } catch (err) {
      setError(describeError(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    setPanelError("");
    try {
      const res = await apiRequest(`/api/admin/categories/${category.id}`, { method: "DELETE" });
      onChanged(res);
    } catch (err) {
      setPanelError(describeError(err));
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel__head">
        <div>
          <h2 className="admin-panel__title">Vendor categories</h2>
          <p className="admin-panel__text">
            The nine core categories are required by the website. You can add custom categories as
            needed.
          </p>
        </div>
        {!editing ? (
          <button type="button" className="btn btn--primary btn--sm" onClick={() => setEditing("new")}>
            Add category
          </button>
        ) : null}
      </div>

      {editing ? (
        <div className="admin-editor">
          <h3 className="admin-editor__title">
            {editing === "new" ? "New category" : `Edit ${editing.name}`}
          </h3>
          <CategoryForm
            key={editing === "new" ? "new" : editing.id}
            initial={editing === "new" ? null : editing}
            onSave={save}
            onCancel={() => {
              setEditing(null);
              setError("");
            }}
            busy={busy}
            error={error}
          />
        </div>
      ) : null}

      <div className="admin-list">
        {categories.map((category) => (
          <div key={category.id} className="admin-list-row">
            <div className="admin-list-row__main">
              <p className="admin-list-row__title">
                {category.name}
                {category.isCore ? <span className="pending-badge">Core</span> : null}
              </p>
              <p className="admin-list-row__meta">
                slug: {category.slug} · order {category.sortOrder ?? 0}
              </p>
              <p className="admin-list-row__text">{category.description}</p>
            </div>
            <div className="admin-list-row__actions">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(category)}>
                Edit
              </button>
              {!category.isCore ? (
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => remove(category)}>
                  Delete
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Vendors                                                             */
/* ------------------------------------------------------------------ */

function vendorFormValues(vendor) {
  return {
    businessName: vendor?.businessName || "",
    slug: vendor?.slug || "",
    categorySlug: vendor?.categorySlug || "",
    description: vendor?.description || "",
    location: vendor?.location || "",
    startingPrice: vendor?.startingPrice ?? "",
    startingPriceUnit: vendor?.startingPriceUnit || "onwards",
    priceNote: vendor?.priceNote || "",
    verified: Boolean(vendor?.verified),
    photosText: (vendor?.photos || []).map((photo) => photo.url || photo).join("\n"),
    privateContact: vendor?.privateContact || "",
    internalNotes: vendor?.internalNotes || "",
    isPublished: vendor?.isPublished !== false,
  };
}

function VendorForm({ initial, categories, onSave, onCancel, busy, error }) {
  const [form, setForm] = useState(() => vendorFormValues(initial));
  const set = (key) => (e) => setForm((current) => ({ ...current, [key]: e.target.value }));

  return (
    <form
      className="admin-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({
          ...form,
          startingPrice: form.startingPrice === "" ? null : Number(form.startingPrice),
          photos: parseLines(form.photosText).map((url) => ({ url })),
        });
      }}
    >
      <FormMessage error={error} />
      <div className="field-grid">
        <label className="field">
          <span className="field__label">Business name *</span>
          <input value={form.businessName} onChange={set("businessName")} />
        </label>
        <label className="field">
          <span className="field__label">Slug {initial ? "(fixed)" : ""}</span>
          <input value={form.slug} onChange={set("slug")} readOnly={Boolean(initial)} placeholder="auto from business name" />
        </label>
        <label className="field">
          <span className="field__label">Category *</span>
          <select value={form.categorySlug} onChange={set("categorySlug")}>
            <option value="">Choose category</option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field__label">Location *</span>
          <input value={form.location} onChange={set("location")} placeholder="e.g. Berhampur, Odisha" />
        </label>
        <label className="field field--full">
          <span className="field__label">Public description *</span>
          <textarea rows={3} value={form.description} onChange={set("description")} />
        </label>
        <label className="field">
          <span className="field__label">Verified starting price (₹)</span>
          <input
            type="number"
            min="0"
            step="1"
            value={form.startingPrice}
            onChange={set("startingPrice")}
            placeholder="Leave blank for price on request"
          />
        </label>
        <label className="field">
          <span className="field__label">Price unit</span>
          <input value={form.startingPriceUnit} onChange={set("startingPriceUnit")} placeholder="onwards" />
        </label>
        <label className="field field--full">
          <span className="field__label">Price note (public)</span>
          <input value={form.priceNote} onChange={set("priceNote")} placeholder="What the starting price covers" />
        </label>
        <label className="field field--full">
          <span className="field__label">Photo URLs (one per line, public)</span>
          <textarea
            rows={3}
            value={form.photosText}
            onChange={set("photosText")}
            placeholder="https://…"
          />
          <span className="field__hint">Only http(s) image URLs are accepted.</span>
        </label>
        <label className="field field--full">
          <span className="field__label">Private contact (never shown publicly)</span>
          <input value={form.privateContact} onChange={set("privateContact")} placeholder="Phone, WhatsApp or email for AEVUM office use only" />
        </label>
        <label className="field field--full">
          <span className="field__label">Internal notes (never shown publicly)</span>
          <textarea rows={2} value={form.internalNotes} onChange={set("internalNotes")} />
        </label>
        <Checkbox
          label="Verified starting price & profile"
          checked={form.verified}
          onChange={(checked) => setForm((current) => ({ ...current, verified: checked }))}
          hint="Only verified starting prices are displayed publicly."
        />
        <Checkbox
          label="Published on the website"
          checked={form.isPublished}
          onChange={(checked) => setForm((current) => ({ ...current, isPublished: checked }))}
          hint="Unpublish to hide this vendor profile without deleting it."
        />
      </div>
      <div className="admin-form__actions">
        <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
          Save vendor
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function VendorsPanel({ data, onChanged, setPanelError }) {
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const categories = data?.categories || [];
  const vendors = data?.vendors || [];

  const save = async (values) => {
    setBusy(true);
    setError("");
    try {
      const res = await apiRequest(
        editing?.id ? `/api/admin/vendors/${editing.id}` : "/api/admin/vendors",
        { method: editing?.id ? "PUT" : "POST", body: values },
      );
      onChanged(res);
      setEditing(null);
    } catch (err) {
      setError(describeError(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (vendor) => {
    if (!window.confirm(`Delete vendor "${vendor.businessName}"?`)) return;
    setPanelError("");
    try {
      const res = await apiRequest(`/api/admin/vendors/${vendor.id}`, { method: "DELETE" });
      onChanged(res);
    } catch (err) {
      setPanelError(describeError(err));
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel__head">
        <div>
          <h2 className="admin-panel__title">Vendor profiles</h2>
          <p className="admin-panel__text">
            Add real vendor businesses only. Private contact details are stored for AEVUM office use
            and are never returned by the public website API.
          </p>
        </div>
        {!editing ? (
          <button type="button" className="btn btn--primary btn--sm" onClick={() => setEditing("new")}>
            Add vendor
          </button>
        ) : null}
      </div>

      {editing ? (
        <div className="admin-editor">
          <h3 className="admin-editor__title">
            {editing === "new" ? "New vendor profile" : `Edit ${editing.businessName}`}
          </h3>
          <VendorForm
            key={editing === "new" ? "new" : editing.id}
            initial={editing === "new" ? null : editing}
            categories={categories}
            onSave={save}
            onCancel={() => {
              setEditing(null);
              setError("");
            }}
            busy={busy}
            error={error}
          />
        </div>
      ) : null}

      {vendors.length === 0 ? (
        <div className="empty-state empty-state--compact">
          <h3 className="empty-state__title">No vendor profiles yet.</h3>
          <p className="empty-state__text">
            Add a verified partner above. Nothing is invented or published until you add it here.
          </p>
        </div>
      ) : (
        <div className="admin-list">
          {vendors.map((vendor) => (
            <div key={vendor.id} className="admin-list-row">
              <div className="admin-list-row__main">
                <p className="admin-list-row__title">
                  {vendor.businessName}
                  {vendor.verified ? (
                    <span className="verified-badge">Verified</span>
                  ) : (
                    <span className="pending-badge">Unverified</span>
                  )}
                  {vendor.isPublished === false ? <span className="pending-badge">Draft</span> : null}
                </p>
                <p className="admin-list-row__meta">
                  {vendor.categorySlug} · {vendor.location} ·{" "}
                  {vendor.startingPrice !== null && vendor.startingPrice !== undefined
                    ? `${formatPrice(vendor.startingPrice)} ${vendor.startingPriceUnit}`
                    : "price on request"}
                </p>
                <p className="admin-list-row__text">
                  {vendor.photos?.length || 0} photo(s) · private contact:{" "}
                  {vendor.privateContact ? "stored" : "none"}
                </p>
              </div>
              <div className="admin-list-row__actions">
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(vendor)}>
                  Edit
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => remove(vendor)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */

function serviceFormValues(service) {
  return {
    title: service?.title || "",
    slug: service?.slug || "",
    eyebrow: service?.eyebrow || "",
    summary: service?.summary || "",
    description: service?.description || "",
    highlightsText: (service?.highlights || []).join("\n"),
    processText: (service?.process || []).join("\n"),
    faqsText: faqsToText(service?.faqs),
    isPublished: service?.isPublished !== false,
  };
}

function ServiceForm({ initial, onSave, onCancel, busy, error }) {
  const [form, setForm] = useState(() => serviceFormValues(initial));
  const set = (key) => (e) => setForm((current) => ({ ...current, [key]: e.target.value }));

  return (
    <form
      className="admin-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({
          ...form,
          highlights: parseLines(form.highlightsText),
          process: parseLines(form.processText),
          faqs: parseFaqs(form.faqsText),
        });
      }}
    >
      <FormMessage error={error} />
      <div className="field-grid">
        <label className="field">
          <span className="field__label">Title *</span>
          <input value={form.title} onChange={set("title")} />
        </label>
        <label className="field">
          <span className="field__label">Slug {initial ? "(fixed)" : ""}</span>
          <input value={form.slug} onChange={set("slug")} readOnly={Boolean(initial)} placeholder="auto from title" />
        </label>
        <label className="field">
          <span className="field__label">Eyebrow / category label</span>
          <input value={form.eyebrow} onChange={set("eyebrow")} />
        </label>
        <label className="field field--full">
          <span className="field__label">Short summary *</span>
          <textarea rows={2} value={form.summary} onChange={set("summary")} />
        </label>
        <label className="field field--full">
          <span className="field__label">Detailed description *</span>
          <textarea rows={7} value={form.description} onChange={set("description")} />
          <span className="field__hint">Separate paragraphs with a blank line.</span>
        </label>
        <label className="field field--full">
          <span className="field__label">Highlights (one per line)</span>
          <textarea rows={4} value={form.highlightsText} onChange={set("highlightsText")} />
        </label>
        <label className="field field--full">
          <span className="field__label">Process steps (one per line)</span>
          <textarea rows={4} value={form.processText} onChange={set("processText")} />
        </label>
        <label className="field field--full">
          <span className="field__label">FAQs (one per line: Question | Answer)</span>
          <textarea rows={4} value={form.faqsText} onChange={set("faqsText")} />
        </label>
        <Checkbox
          label="Published on the website"
          checked={form.isPublished}
          onChange={(checked) => setForm((current) => ({ ...current, isPublished: checked }))}
        />
      </div>
      <div className="admin-form__actions">
        <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
          Save service
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function ServicesPanel({ data, onChanged, setPanelError }) {
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const services = data?.services || [];

  const save = async (values) => {
    setBusy(true);
    setError("");
    try {
      const res = await apiRequest(
        editing?.id ? `/api/admin/services/${editing.id}` : "/api/admin/services",
        { method: editing?.id ? "PUT" : "POST", body: values },
      );
      onChanged(res);
      setEditing(null);
    } catch (err) {
      setError(describeError(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (service) => {
    if (!window.confirm(`Delete service "${service.title}"?`)) return;
    setPanelError("");
    try {
      const res = await apiRequest(`/api/admin/services/${service.id}`, { method: "DELETE" });
      onChanged(res);
    } catch (err) {
      setPanelError(describeError(err));
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel__head">
        <div>
          <h2 className="admin-panel__title">Event services</h2>
          <p className="admin-panel__text">
            Nine core event services power the site. Edit details, add services, or keep a service as
            a draft.
          </p>
        </div>
        {!editing ? (
          <button type="button" className="btn btn--primary btn--sm" onClick={() => setEditing("new")}>
            Add service
          </button>
        ) : null}
      </div>

      {editing ? (
        <div className="admin-editor">
          <h3 className="admin-editor__title">
            {editing === "new" ? "New service page" : `Edit ${editing.title}`}
          </h3>
          <ServiceForm
            key={editing === "new" ? "new" : editing.id}
            initial={editing === "new" ? null : editing}
            onSave={save}
            onCancel={() => {
              setEditing(null);
              setError("");
            }}
            busy={busy}
            error={error}
          />
        </div>
      ) : null}

      <div className="admin-list">
        {services.map((service) => (
          <div key={service.id} className="admin-list-row">
            <div className="admin-list-row__main">
              <p className="admin-list-row__title">
                {service.title}
                {service.isCore ? <span className="pending-badge">Core</span> : null}
                {service.isPublished === false ? <span className="pending-badge">Draft</span> : null}
              </p>
              <p className="admin-list-row__meta">/{service.slug}</p>
              <p className="admin-list-row__text">{service.summary}</p>
            </div>
            <div className="admin-list-row__actions">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(service)}>
                Edit
              </button>
              {!service.isCore ? (
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => remove(service)}>
                  Delete
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Packages                                                            */
/* ------------------------------------------------------------------ */

function packageFormValues(pkg) {
  return {
    serviceSlug: pkg?.serviceSlug || "",
    name: pkg?.name || "",
    description: pkg?.description || "",
    price: pkg?.price ?? "",
    priceNote: pkg?.priceNote || "",
    inclusionsText: (pkg?.inclusions || []).join("\n"),
    isPublished: pkg?.isPublished !== false,
  };
}

function PackageForm({ initial, services, onSave, onCancel, busy, error }) {
  const [form, setForm] = useState(() => packageFormValues(initial));
  const set = (key) => (e) => setForm((current) => ({ ...current, [key]: e.target.value }));

  return (
    <form
      className="admin-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({
          ...form,
          price: form.price === "" ? null : Number(form.price),
          inclusions: parseLines(form.inclusionsText),
        });
      }}
    >
      <FormMessage error={error} />
      <div className="field-grid">
        <label className="field">
          <span className="field__label">Service *</span>
          <select value={form.serviceSlug} onChange={set("serviceSlug")}>
            <option value="">Choose service</option>
            {services.map((service) => (
              <option key={service.slug} value={service.slug}>
                {service.title}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field__label">Package name *</span>
          <input value={form.name} onChange={set("name")} />
        </label>
        <label className="field field--full">
          <span className="field__label">Description *</span>
          <textarea rows={3} value={form.description} onChange={set("description")} />
        </label>
        <label className="field">
          <span className="field__label">Price (₹) — blank for custom quote</span>
          <input type="number" min="0" step="1" value={form.price} onChange={set("price")} />
        </label>
        <label className="field">
          <span className="field__label">Price note</span>
          <input value={form.priceNote} onChange={set("priceNote")} />
        </label>
        <label className="field field--full">
          <span className="field__label">Inclusions (one per line)</span>
          <textarea rows={4} value={form.inclusionsText} onChange={set("inclusionsText")} />
        </label>
        <Checkbox
          label="Published on the service page"
          checked={form.isPublished}
          onChange={(checked) => setForm((current) => ({ ...current, isPublished: checked }))}
        />
      </div>
      <div className="admin-form__actions">
        <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
          Save package
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function PackagesPanel({ data, onChanged, setPanelError }) {
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const services = data?.services || [];
  const packages = data?.packages || [];

  const save = async (values) => {
    setBusy(true);
    setError("");
    try {
      const res = await apiRequest(
        editing?.id ? `/api/admin/packages/${editing.id}` : "/api/admin/packages",
        { method: editing?.id ? "PUT" : "POST", body: values },
      );
      onChanged(res);
      setEditing(null);
    } catch (err) {
      setError(describeError(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (pkg) => {
    if (!window.confirm(`Delete package "${pkg.name}"?`)) return;
    setPanelError("");
    try {
      const res = await apiRequest(`/api/admin/packages/${pkg.id}`, { method: "DELETE" });
      onChanged(res);
    } catch (err) {
      setPanelError(describeError(err));
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel__head">
        <div>
          <h2 className="admin-panel__title">Service packages</h2>
          <p className="admin-panel__text">
            Add transparent planning packages under each service, or leave the price blank for a
            custom quote.
          </p>
        </div>
        {!editing ? (
          <button type="button" className="btn btn--primary btn--sm" onClick={() => setEditing("new")}>
            Add package
          </button>
        ) : null}
      </div>

      {editing ? (
        <div className="admin-editor">
          <h3 className="admin-editor__title">
            {editing === "new" ? "New package" : `Edit ${editing.name}`}
          </h3>
          <PackageForm
            key={editing === "new" ? "new" : editing.id}
            initial={editing === "new" ? null : editing}
            services={services}
            onSave={save}
            onCancel={() => {
              setEditing(null);
              setError("");
            }}
            busy={busy}
            error={error}
          />
        </div>
      ) : null}

      {packages.length === 0 ? (
        <div className="empty-state empty-state--compact">
          <h3 className="empty-state__title">No packages published yet.</h3>
          <p className="empty-state__text">
            Service pages currently invite visitors to request a tailored proposal. Add a package to
            show indicative pricing.
          </p>
        </div>
      ) : (
        <div className="admin-list">
          {packages.map((pkg) => (
            <div key={pkg.id} className="admin-list-row">
              <div className="admin-list-row__main">
                <p className="admin-list-row__title">
                  {pkg.name}
                  {pkg.isPublished === false ? <span className="pending-badge">Draft</span> : null}
                </p>
                <p className="admin-list-row__meta">
                  {pkg.serviceSlug} ·{" "}
                  {pkg.price !== null && pkg.price !== undefined ? formatPrice(pkg.price) : "Custom quote"}
                </p>
                <p className="admin-list-row__text">{pkg.description}</p>
              </div>
              <div className="admin-list-row__actions">
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(pkg)}>
                  Edit
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => remove(pkg)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Portfolio                                                           */
/* ------------------------------------------------------------------ */

function portfolioFormValues(entry) {
  return {
    kind: entry?.kind || "aevum-project",
    title: entry?.title || "",
    summary: entry?.summary || "",
    description: entry?.description || "",
    imageUrlsText: (entry?.imageUrls || []).join("\n"),
    conceptPalette: entry?.conceptPalette || "",
    vendorId: entry?.vendorId || "",
    isPublished: entry?.isPublished !== false,
    isFeatured: Boolean(entry?.isFeatured),
  };
}

function PortfolioForm({ initial, vendors, onSave, onCancel, busy, error }) {
  const [form, setForm] = useState(() => portfolioFormValues(initial));
  const set = (key) => (e) => setForm((current) => ({ ...current, [key]: e.target.value }));

  return (
    <form
      className="admin-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({
          ...form,
          imageUrls: parseLines(form.imageUrlsText),
          vendorId: form.kind === "aevum-project" ? "" : form.vendorId,
        });
      }}
    >
      <FormMessage error={error} />
      <div className="field-grid">
        <label className="field">
          <span className="field__label">Portfolio type *</span>
          <select value={form.kind} onChange={set("kind")}>
            {PORTFOLIO_KINDS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <span className="field__hint">
            Never label vendor work or concepts as an AEVUM project.
          </span>
        </label>
        <label className="field">
          <span className="field__label">Title *</span>
          <input value={form.title} onChange={set("title")} />
        </label>
        <label className="field field--full">
          <span className="field__label">Summary *</span>
          <textarea rows={2} value={form.summary} onChange={set("summary")} />
        </label>
        <label className="field field--full">
          <span className="field__label">Description</span>
          <textarea rows={4} value={form.description} onChange={set("description")} />
        </label>
        <label className="field field--full">
          <span className="field__label">Image URLs (one per line)</span>
          <textarea rows={3} value={form.imageUrlsText} onChange={set("imageUrlsText")} placeholder="https://…" />
        </label>
        {form.kind === "vendor-showcase" ? (
          <label className="field field--full">
            <span className="field__label">Vendor partner *</span>
            <select value={form.vendorId} onChange={set("vendorId")}>
              <option value="">Choose vendor</option>
              {vendors.map((vendor) => (
                <option key={vendor.id} value={vendor.id}>
                  {vendor.businessName}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {form.kind === "concept" ? (
          <label className="field field--full">
            <span className="field__label">Concept palette</span>
            <input value={form.conceptPalette} onChange={set("conceptPalette")} placeholder="e.g. Ivory, rose gold, sage" />
          </label>
        ) : null}
        <Checkbox
          label="Published on the portfolio page"
          checked={form.isPublished}
          onChange={(checked) => setForm((current) => ({ ...current, isPublished: checked }))}
        />
        <Checkbox
          label="Featured"
          checked={form.isFeatured}
          onChange={(checked) => setForm((current) => ({ ...current, isFeatured: checked }))}
        />
      </div>
      <div className="admin-form__actions">
        <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
          Save portfolio entry
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function PortfolioPanel({ data, onChanged, setPanelError }) {
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const vendors = data?.vendors || [];
  const entries = data?.portfolio || [];
  const kindLabel = (kind) => PORTFOLIO_KINDS.find(([value]) => value === kind)?.[1] || kind;

  const save = async (values) => {
    setBusy(true);
    setError("");
    try {
      const res = await apiRequest(
        editing?.id ? `/api/admin/portfolio/${editing.id}` : "/api/admin/portfolio",
        { method: editing?.id ? "PUT" : "POST", body: values },
      );
      onChanged(res);
      setEditing(null);
    } catch (err) {
      setError(describeError(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (entry) => {
    if (!window.confirm(`Delete portfolio entry "${entry.title}"?`)) return;
    setPanelError("");
    try {
      const res = await apiRequest(`/api/admin/portfolio/${entry.id}`, { method: "DELETE" });
      onChanged(res);
    } catch (err) {
      setPanelError(describeError(err));
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel__head">
        <div>
          <h2 className="admin-panel__title">Portfolio entries</h2>
          <p className="admin-panel__text">
            Keep actual AEVUM projects, vendor showcases and concept designs clearly separated.
          </p>
        </div>
        {!editing ? (
          <button type="button" className="btn btn--primary btn--sm" onClick={() => setEditing("new")}>
            Add portfolio entry
          </button>
        ) : null}
      </div>

      {editing ? (
        <div className="admin-editor">
          <h3 className="admin-editor__title">
            {editing === "new" ? "New portfolio entry" : `Edit ${editing.title}`}
          </h3>
          <PortfolioForm
            key={editing === "new" ? "new" : editing.id}
            initial={editing === "new" ? null : editing}
            vendors={vendors}
            onSave={save}
            onCancel={() => {
              setEditing(null);
              setError("");
            }}
            busy={busy}
            error={error}
          />
        </div>
      ) : null}

      {entries.length === 0 ? (
        <div className="empty-state empty-state--compact">
          <h3 className="empty-state__title">No portfolio entries yet.</h3>
          <p className="empty-state__text">Add real project material or a clearly labelled concept design.</p>
        </div>
      ) : (
        <div className="admin-list">
          {entries.map((entry) => (
            <div key={entry.id} className="admin-list-row">
              <div className="admin-list-row__main">
                <p className="admin-list-row__title">
                  {entry.title}
                  <span className={`kind-badge kind-badge--${entry.kind}`}>{kindLabel(entry.kind)}</span>
                  {entry.isPublished === false ? <span className="pending-badge">Draft</span> : null}
                </p>
                <p className="admin-list-row__meta">
                  {entry.imageUrls?.length || 0} image(s)
                  {entry.vendorId
                    ? ` · vendor: ${vendors.find((vendor) => vendor.id === entry.vendorId)?.businessName || entry.vendorId}`
                    : ""}
                </p>
                <p className="admin-list-row__text">{entry.summary}</p>
              </div>
              <div className="admin-list-row__actions">
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(entry)}>
                  Edit
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => remove(entry)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Website content                                                     */
/* ------------------------------------------------------------------ */

function ContentPanel({ data, onChanged }) {
  const [content, setContent] = useState(() => ({ ...(data?.content || {}) }));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const res = await apiRequest("/api/admin/content", { method: "PUT", body: { content } });
      onChanged(res);
      setMessage("Website content saved.");
    } catch (err) {
      setError(describeError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel__head">
        <div>
          <h2 className="admin-panel__title">Website content</h2>
          <p className="admin-panel__text">
            Edit the lead paragraphs shown on the homepage, portfolio, contact page and footer.
          </p>
        </div>
      </div>
      <form className="admin-form" onSubmit={save}>
        <FormMessage error={error} notice={message} />
        <div className="field-grid">
          {CONTENT_LABELS.map(([key, label]) => (
            <label key={key} className="field field--full">
              <span className="field__label">{label}</span>
              <textarea
                rows={key === "aboutIntro" ? 4 : 2}
                value={content[key] || ""}
                onChange={(e) => setContent((current) => ({ ...current, [key]: e.target.value }))}
              />
            </label>
          ))}
        </div>
        <div className="admin-form__actions">
          <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
            Save website content
          </button>
        </div>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main page                                                           */
/* ------------------------------------------------------------------ */

export default function AdminPage() {
  const [session, setSession] = useState({ status: "loading", configured: false, authenticated: false });
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [data, setData] = useState(null);
  const [storage, setStorage] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [tab, setTab] = useState("enquiries");
  const [panelError, setPanelError] = useState("");

  const loadAdminData = async () => {
    setLoadError("");
    try {
      const res = await apiRequest("/api/admin/data");
      setData(res.data);
      setStorage(res.storage || null);
    } catch (err) {
      if (err.status === 401 || err.status === 503) {
        setSession((current) => ({ ...current, authenticated: false, configured: err.status !== 503 }));
      }
      setLoadError(describeError(err));
    }
  };

  useEffect(() => {
    let cancelled = false;
    apiRequest("/api/admin/session")
      .then((res) => {
        if (cancelled) return;
        setSession({ status: "ready", configured: Boolean(res.configured), authenticated: Boolean(res.authenticated) });
        if (res.authenticated) loadAdminData();
      })
      .catch((err) => {
        if (!cancelled) {
          setSession({ status: "ready", configured: false, authenticated: false });
          setLoginError(describeError(err));
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (e) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError("");
    try {
      await apiRequest("/api/admin/login", { method: "POST", body: { password } });
      setPassword("");
      setSession((current) => ({ ...current, authenticated: true }));
      await loadAdminData();
    } catch (err) {
      setLoginError(describeError(err));
    } finally {
      setLoginBusy(false);
    }
  };

  const logout = async () => {
    try {
      await apiRequest("/api/admin/logout", { method: "POST" });
    } catch {
      // Clear local state even if the request fails.
    }
    setData(null);
    setStorage(null);
    setSession((current) => ({ ...current, authenticated: false }));
  };

  const applyResponse = (res) => {
    if (res?.data) setData(res.data);
    setPanelError("");
  };

  if (session.status === "loading") {
    return (
      <main className="page-main admin-main">
        <section className="page-hero page-hero--compact">
          <div className="container">
            <p className="eyebrow eyebrow--plain">Administrator</p>
            <h1 className="page-hero__title">Checking session…</h1>
          </div>
        </section>
      </main>
    );
  }

  if (!session.configured) {
    return (
      <main className="page-main admin-main">
        <section className="page-hero page-hero--compact">
          <div className="container">
            <p className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              Administrator
            </p>
            <h1 className="page-hero__title">Secure admin access is locked.</h1>
            <p className="page-hero__lead">
              The dashboard stays disabled until an administrator password hash and session secret are
              configured in the app environment. No default password exists.
            </p>
          </div>
        </section>
        <section className="section">
          <div className="container">
            <div className="admin-setup-card">
              <h2 className="admin-setup-card__title">Enable the admin dashboard</h2>
              <ol className="numbered-list">
                <li>Generate a password hash locally: <code>node scripts/admin-hash.mjs "your strong passphrase"</code></li>
                <li>Add <code>ADMIN_PASSWORD_HASH</code> with the generated value in Settings → Environment variables.</li>
                <li>Add <code>SESSION_SECRET</code> with a separate random string of at least 32 characters.</li>
                <li>Connect Supabase (or set <code>DATABASE_URL</code>) so enquiries and admin changes are stored durably.</li>
                <li>Redeploy the app, then sign in at <code>/admin</code>.</li>
              </ol>
              <p className="admin-setup-card__note">
                Without these values, the public website continues to work and admin routes stay
                locked. Enquiries fall back to temporary storage when no database is connected.
              </p>
            </div>
          </div>
        </section>
      </main>
    );
  }

  if (!session.authenticated) {
    return (
      <main className="page-main admin-main">
        <section className="page-hero page-hero--compact">
          <div className="container">
            <p className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              Administrator
            </p>
            <h1 className="page-hero__title">Administrator sign in</h1>
            <p className="page-hero__lead">
              Sign in to manage enquiries, vendors, services, portfolio and website content.
            </p>
          </div>
        </section>
        <section className="section">
          <div className="container">
            <form className="admin-login-card" onSubmit={login}>
              <FormMessage error={loginError || loadError} />
              <label className="field field--full">
                <span className="field__label">Administrator password</span>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </label>
              <button type="submit" className="btn btn--primary" disabled={loginBusy}>
                {loginBusy ? "Signing in…" : "Sign in"}
              </button>
              <p className="admin-login-card__hint">
                Protected with an HttpOnly, SameSite=Strict session cookie.
              </p>
            </form>
          </div>
        </section>
      </main>
    );
  }

  const counts = {
    enquiries: data?.enquiries?.length ?? 0,
    vendors: data?.vendors?.length ?? 0,
    categories: data?.categories?.length ?? 0,
    services: data?.services?.length ?? 0,
    packages: data?.packages?.length ?? 0,
    portfolio: data?.portfolio?.length ?? 0,
  };

  return (
    <AdminShell
      tab={tab}
      setTab={(next) => {
        setTab(next);
        setPanelError("");
      }}
      counts={counts}
      onLogout={logout}
      storage={storage}
    >
      {loadError ? <p className="form-error">{loadError}</p> : null}
      {panelError ? <p className="form-error">{panelError}</p> : null}
      {!data ? (
        <p className="admin-loading">Loading dashboard data…</p>
      ) : null}
      {data && tab === "enquiries" ? <EnquiriesPanel data={data} onChanged={applyResponse} /> : null}
      {data && tab === "vendors" ? (
        <VendorsPanel data={data} onChanged={applyResponse} setPanelError={setPanelError} />
      ) : null}
      {data && tab === "categories" ? (
        <CategoriesPanel data={data} onChanged={applyResponse} setPanelError={setPanelError} />
      ) : null}
      {data && tab === "services" ? (
        <ServicesPanel data={data} onChanged={applyResponse} setPanelError={setPanelError} />
      ) : null}
      {data && tab === "packages" ? (
        <PackagesPanel data={data} onChanged={applyResponse} setPanelError={setPanelError} />
      ) : null}
      {data && tab === "portfolio" ? (
        <PortfolioPanel data={data} onChanged={applyResponse} setPanelError={setPanelError} />
      ) : null}
      {data && tab === "content" ? <ContentPanel data={data} onChanged={applyResponse} /> : null}
    </AdminShell>
  );
}
