import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "64kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "aevum-events-website" });
});

// The Free hosting plan has no persistent disk, so enquiries are not stored
// server-side. The endpoint validates the enquiry and returns a ready-to-send
// email draft (mailto + plain text) addressed to the real AEVUM inbox.
app.post("/api/enquiry", (req, res) => {
  const body = req.body ?? {};
  const clean = (value) =>
    typeof value === "string" ? value.trim().slice(0, 1200) : "";

  const name = clean(body.name);
  const email = clean(body.email);
  const phone = clean(body.phone);
  const eventType = clean(body.eventType);
  const eventDate = clean(body.eventDate);
  const guests = clean(body.guests);
  const location = clean(body.location);
  const message = clean(body.message);

  const errors = {};
  if (name.length < 2) errors.name = "Please share your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.email = "Please enter a valid email address.";
  }
  if (message.length < 10) {
    errors.message = "Tell us a little more about your event (10+ characters).";
  }
  if (Object.keys(errors).length > 0) {
    return res.status(422).json({ ok: false, errors });
  }

  const lines = [
    "New event enquiry — AEVUM Events & Productions",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone || "—"}`,
    `Event type: ${eventType || "—"}`,
    `Preferred date: ${eventDate || "—"}`,
    `Guest count: ${guests || "—"}`,
    `Location: ${location || "—"}`,
    "",
    "Details:",
    message,
  ];

  const text = lines.join("\n");
  const subject = `Event Enquiry — ${eventType || "Event"} — ${name}`;
  const mailto = `mailto:aevumevents7@gmail.com?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(text)}`;

  return res.json({
    ok: true,
    to: "aevumevents7@gmail.com",
    subject,
    text,
    mailto,
    note:
      "Enquiries are delivered by email. Your email app will open with these details pre-filled.",
  });
});

// Static client
app.use(express.static(distDir, { index: false, maxAge: "1h" }));

app.get(/.*/, (_req, res) => {
  res.sendFile(path.join(distDir, "index.html"));
});

app.listen(PORT, HOST, () => {
  console.log(`AEVUM server listening on http://${HOST}:${PORT}`);
});
