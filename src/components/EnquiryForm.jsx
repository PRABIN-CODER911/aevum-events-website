import { useState } from "react";
import { CONTACT } from "../contact.js";

const EVENT_TYPES = [
  "Wedding",
  "Engagement / Ring Ceremony",
  "Birthday / Anniversary",
  "Corporate / Brand Event",
  "Cultural / Community Event",
  "Destination / Outdoor Event",
  "Something else",
];

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  eventType: "",
  eventDate: "",
  guests: "",
  location: "",
  message: "",
};

export default function EnquiryForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [draft, setDraft] = useState(null);
  const [copied, setCopied] = useState(false);
  const [formError, setFormError] = useState("");

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("sending");
    setErrors({});
    setFormError("");

    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (response.status === 422) {
        setErrors(data.errors ?? {});
        setStatus("idle");
        return;
      }
      if (!data.ok) throw new Error(data.error ?? "Unable to prepare your enquiry.");

      setDraft(data);
      setStatus("sent");
    } catch (error) {
      setStatus("error");
      setFormError(
        `We could not prepare your enquiry just now. Please email ${CONTACT.email} or WhatsApp ${CONTACT.phone} directly.`
      );
    }
  };

  const copyDraft = async () => {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch (error) {
      setCopied(false);
    }
  };

  if (status === "sent" && draft) {
    return (
      <div className="enquiry-panel enquiry-panel--sent" role="status">
        <p className="eyebrow eyebrow--plain">One last step</p>
        <h3 className="enquiry-panel__title">Your enquiry is ready to send.</h3>
        <p className="enquiry-panel__text">
          We do not store form data on this website. Tap below to open an email to{" "}
          <strong>{draft.to}</strong> with your details already filled in — then press send.
        </p>

        <div className="enquiry-panel__actions">
          <a className="btn btn--primary" href={draft.mailto}>
            Open email draft
          </a>
          <button type="button" className="btn btn--ghost" onClick={copyDraft}>
            {copied ? "Copied" : "Copy details"}
          </button>
        </div>

        <pre className="enquiry-draft">{draft.text}</pre>

        <button
          type="button"
          className="text-link text-link--button"
          onClick={() => {
            setStatus("idle");
            setDraft(null);
          }}
        >
          Edit my details
        </button>
      </div>
    );
  }

  return (
    <form className="enquiry-form" onSubmit={handleSubmit} noValidate>
      <div className="field-grid">
        <label className="field">
          <span className="field__label">Name *</span>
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
          <span className="field__label">Phone / WhatsApp</span>
          <input
            type="tel"
            name="phone"
            value={form.phone}
            onChange={update("phone")}
            placeholder="Optional"
            autoComplete="tel"
          />
        </label>

        <label className="field">
          <span className="field__label">Event type</span>
          <select name="eventType" value={form.eventType} onChange={update("eventType")}>
            <option value="">Select an occasion</option>
            {EVENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">Preferred date</span>
          <input type="date" name="eventDate" value={form.eventDate} onChange={update("eventDate")} />
        </label>

        <label className="field">
          <span className="field__label">Approx. guests</span>
          <input
            type="text"
            name="guests"
            value={form.guests}
            onChange={update("guests")}
            placeholder="e.g. 150"
          />
        </label>
      </div>

      <label className="field field--full">
        <span className="field__label">Location</span>
        <input
          type="text"
          name="location"
          value={form.location}
          onChange={update("location")}
          placeholder="City or venue, if decided"
        />
      </label>

      <label className="field field--full">
        <span className="field__label">Tell us about your event *</span>
        <textarea
          name="message"
          rows={4}
          value={form.message}
          onChange={update("message")}
          placeholder="The occasion, the mood you have in mind, and anything that matters most to you."
          aria-invalid={Boolean(errors.message)}
        />
        {errors.message ? <span className="field__error">{errors.message}</span> : null}
      </label>

      {formError ? <p className="form-error">{formError}</p> : null}

      <div className="enquiry-form__footer">
        <button type="submit" className="btn btn--primary btn--wide" disabled={status === "sending"}>
          {status === "sending" ? "Preparing…" : "Plan Your Event"}
        </button>
        <p className="enquiry-form__hint">
          * Required. Your details are used only to prepare an email to AEVUM — nothing is stored on
          this website.
        </p>
      </div>
    </form>
  );
}
