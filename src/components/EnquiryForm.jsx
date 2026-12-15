import { useMemo, useState } from "react";
import { CONTACT } from "../contact.js";
import {
  BUDGET_OPTIONS,
  EVENT_TYPES,
  validateEnquiry,
} from "../enquiry.js";

function initialForm(prefill = {}) {
  const eventType = EVENT_TYPES.includes(prefill.eventType) ? prefill.eventType : "";
  return {
    name: "",
    whatsapp: "",
    email: "",
    eventType,
    eventDate: "",
    location: "",
    guestCount: "",
    budget: "",
    requirements: prefill.requirements || "",
  };
}

export default function EnquiryForm({ prefill = {} }) {
  const [form, setForm] = useState(() => initialForm(prefill));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [draft, setDraft] = useState(null);
  const [copied, setCopied] = useState(false);
  const [formError, setFormError] = useState("");
  const [autoOpened, setAutoOpened] = useState(false);

  const vendorInterest = prefill.vendorInterest || "";
  const vendorSlug = prefill.vendorSlug || "";
  const serviceSlug = prefill.serviceSlug || "";

  const payload = useMemo(
    () => ({
      ...form,
      vendorInterest,
      vendorSlug,
      serviceSlug,
    }),
    [form, vendorInterest, vendorSlug, serviceSlug],
  );

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrors({});
    setFormError("");

    const check = validateEnquiry(payload);
    if (!check.ok) {
      setErrors(check.errors);
      setStatus("idle");
      return;
    }

    // Open the tab inside the click gesture so the WhatsApp handoff is not blocked.
    let waWindow = null;
    try {
      waWindow = window.open("", "_blank");
      if (waWindow) waWindow.opener = null;
    } catch {
      waWindow = null;
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (response.status === 422) {
        if (waWindow && !waWindow.closed) waWindow.close();
        setErrors(data.errors ?? {});
        setStatus("idle");
        return;
      }
      if (!response.ok || !data.ok) {
        throw new Error(data.error ?? "Unable to prepare your enquiry.");
      }

      setDraft(data);
      setStatus("sent");
      if (waWindow && !waWindow.closed) {
        waWindow.location.href = data.whatsappUrl;
        setAutoOpened(true);
      } else {
        setAutoOpened(false);
      }
    } catch (error) {
      if (waWindow && !waWindow.closed) waWindow.close();
      setStatus("error");
      setFormError(
        `We could not prepare your enquiry just now. Please WhatsApp ${CONTACT.phone} or email ${CONTACT.email} directly.`,
      );
    }
  };

  const copyDraft = async () => {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  if (status === "sent" && draft) {
    const saveNote = draft.durable && draft.saved
      ? "Your enquiry has been saved to the AEVUM database."
      : draft.saved
        ? "Your enquiry is recorded in temporary storage. A durable database is not configured yet."
        : draft.warning || "Your enquiry could not be saved to storage, but WhatsApp is ready to send.";

    return (
      <div className="enquiry-panel enquiry-panel--sent" role="status">
        <p className="eyebrow eyebrow--plain">One last step</p>
        <h3 className="enquiry-panel__title">Your enquiry is ready on WhatsApp.</h3>
        <p className="enquiry-panel__text">
          {autoOpened
            ? "WhatsApp opened in a new tab with your details filled in. Press Send there to deliver your enquiry to AEVUM."
            : "Tap the button below to open WhatsApp with your details filled in, then press Send to deliver your enquiry to AEVUM."}
        </p>
        <p className="enquiry-panel__meta">
          Reference <strong>{draft.reference}</strong> · {saveNote}
        </p>

        <div className="enquiry-panel__actions">
          <a
            className="btn btn--primary"
            href={draft.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open WhatsApp to send
          </a>
          <button type="button" className="btn btn--ghost" onClick={copyDraft}>
            {copied ? "Copied" : "Copy details"}
          </button>
        </div>

        <pre className="enquiry-draft">{draft.message}</pre>

        <button
          type="button"
          className="text-link text-link--button"
          onClick={() => {
            setStatus("idle");
            setDraft(null);
            setAutoOpened(false);
          }}
        >
          Back to form
        </button>
      </div>
    );
  }

  return (
    <form className="enquiry-form" onSubmit={handleSubmit} noValidate>
      {vendorInterest ? (
        <p className="enquiry-context">
          Enquiring through AEVUM about <strong>{vendorInterest}</strong>. AEVUM will coordinate the
          conversation — your details are never sent directly to the vendor.
        </p>
      ) : null}
      {serviceSlug && !vendorInterest ? (
        <p className="enquiry-context">Enquiring about AEVUM&rsquo;s event planning and production.</p>
      ) : null}

      <div className="field-grid">
        <label className="field">
          <span className="field__label">Full name *</span>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={update("name")}
            placeholder="Your full name"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name ? <span className="field__error">{errors.name}</span> : null}
        </label>

        <label className="field">
          <span className="field__label">WhatsApp number *</span>
          <input
            type="tel"
            name="whatsapp"
            value={form.whatsapp}
            onChange={update("whatsapp")}
            placeholder="e.g. +91 85949 77968"
            autoComplete="tel"
            aria-invalid={Boolean(errors.whatsapp)}
          />
          {errors.whatsapp ? <span className="field__error">{errors.whatsapp}</span> : null}
        </label>

        <label className="field">
          <span className="field__label">Email *</span>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={update("email")}
            placeholder="you@example.com"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email ? <span className="field__error">{errors.email}</span> : null}
        </label>

        <label className="field">
          <span className="field__label">Event type *</span>
          <select
            name="eventType"
            value={form.eventType}
            onChange={update("eventType")}
            aria-invalid={Boolean(errors.eventType)}
          >
            <option value="">Select event type</option>
            {EVENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.eventType ? <span className="field__error">{errors.eventType}</span> : null}
        </label>

        <label className="field">
          <span className="field__label">Event date *</span>
          <input
            type="date"
            name="eventDate"
            value={form.eventDate}
            onChange={update("eventDate")}
            aria-invalid={Boolean(errors.eventDate)}
          />
          {errors.eventDate ? <span className="field__error">{errors.eventDate}</span> : null}
        </label>

        <label className="field">
          <span className="field__label">Location *</span>
          <input
            type="text"
            name="location"
            value={form.location}
            onChange={update("location")}
            placeholder="City or venue"
            aria-invalid={Boolean(errors.location)}
          />
          {errors.location ? <span className="field__error">{errors.location}</span> : null}
        </label>

        <label className="field">
          <span className="field__label">Expected guest count *</span>
          <input
            type="number"
            min="1"
            step="1"
            name="guestCount"
            value={form.guestCount}
            onChange={update("guestCount")}
            placeholder="e.g. 150"
            aria-invalid={Boolean(errors.guestCount)}
          />
          {errors.guestCount ? <span className="field__error">{errors.guestCount}</span> : null}
        </label>

        <label className="field">
          <span className="field__label">Budget range *</span>
          <select
            name="budget"
            value={form.budget}
            onChange={update("budget")}
            aria-invalid={Boolean(errors.budget)}
          >
            <option value="">Select a budget range</option>
            {BUDGET_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errors.budget ? <span className="field__error">{errors.budget}</span> : null}
        </label>
      </div>

      <label className="field field--full">
        <span className="field__label">Requirements &amp; ideas *</span>
        <textarea
          name="requirements"
          rows={4}
          value={form.requirements}
          onChange={update("requirements")}
          placeholder="Theme, rituals, entertainment, décor, catering and anything that matters most."
          aria-invalid={Boolean(errors.requirements)}
        />
        {errors.requirements ? <span className="field__error">{errors.requirements}</span> : null}
      </label>

      {formError ? <p className="form-error">{formError}</p> : null}

      <div className="enquiry-form__footer">
        <button type="submit" className="btn btn--primary btn--wide" disabled={status === "sending"}>
          {status === "sending" ? "Preparing WhatsApp…" : "Send enquiry on WhatsApp"}
        </button>
        <p className="enquiry-form__hint">
          * Required. On submission we prepare a pre-filled WhatsApp message to AEVUM and open
          WhatsApp so you can press Send. AEVUM handles your enquiry — it is never forwarded directly
          to vendors.
        </p>
      </div>
    </form>
  );
}
