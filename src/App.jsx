import { useEffect, useRef, useState } from "react";
import EnquiryForm from "./components/EnquiryForm.jsx";
import Reveal from "./components/Reveal.jsx";
import { CONTACT, INSTAGRAM_HREF, WHATSAPP_ENQUIRY_URL } from "./contact.js";
import { usePublicSite } from "./api.js";
import {
  VendorsPage,
  VendorProfilePage,
  ServicesPage,
  ServiceDetailPage,
  PortfolioPage,
} from "./pages/PublicPages.jsx";
import AdminPage from "./pages/AdminPage.jsx";

export { CONTACT };

const NAV_LINKS = [
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "portfolio", label: "Portfolio" },
  { id: "why", label: "Why AEVUM" },
  { id: "process", label: "Process" },
];

const SERVICES = [
  {
    numeral: "I",
    title: "Weddings",
    text: "Full planning, design and on-day production for weddings and wedding festivities, from the first look to the final send-off.",
  },
  {
    numeral: "II",
    title: "Engagements & Ring Ceremonies",
    text: "Intimate or grand — considered décor, curated vendor partners and a schedule that lets your family stay present.",
  },
  {
    numeral: "III",
    title: "Birthdays & Anniversaries",
    text: "Milestone celebrations with a clear theme, refined detailing and a seamless guest experience.",
  },
  {
    numeral: "IV",
    title: "Corporate & Brand Events",
    text: "Launches, conferences, award nights and offsites produced with precise staging, sound, lighting and stage design.",
  },
  {
    numeral: "V",
    title: "Cultural & Community Events",
    text: "Festivals, temple and community programmes coordinated with sensitivity to ritual, crowd flow and timing.",
  },
  {
    numeral: "VI",
    title: "Destination & Outdoor Events",
    text: "Beachfronts, heritage properties and open-air venues across Odisha and beyond, planned with contingency at the centre.",
  },
];

const PORTFOLIO_SLOTS = [
  { category: "Florals & Décor", use: "Vendor feature placeholder" },
  { category: "Photography & Film", use: "Vendor feature placeholder" },
  { category: "Catering & Confectionery", use: "Vendor feature placeholder" },
  { category: "Sound, Light & Stage", use: "Vendor feature placeholder" },
  { category: "Venue & Hospitality", use: "Vendor feature placeholder" },
  { category: "Bridal & Styling", use: "Vendor feature placeholder" },
];

const ADVANTAGES = [
  {
    title: "One vision, one point of accountability",
    text: "You speak with a single dedicated lead who owns the plan, the partners and the day itself — no handoffs, no conflicting briefs.",
  },
  {
    title: "Detail-first design",
    text: "Palette, typography, florals, lighting and menu are treated as one composition rather than a list of separate purchases.",
  },
  {
    title: "Transparent planning",
    text: "Clear proposals, itemised budgets and honest timelines so every decision you approve is one you can see in writing.",
  },
  {
    title: "Rooted in Berhampur, Odisha",
    text: "Local knowledge of venues, ritual calendars, weather and travel across Odisha — with the reach to plan beyond the state.",
  },
  {
    title: "Vendor network built deliberately",
    text: "We onboard partners by verified work and reliability. As partnerships are confirmed, they are published in our portfolio.",
  },
];

const PROCESS = [
  {
    step: "01",
    title: "Enquiry",
    text: "Share your event type, preferred date, guest count and ideas. We reply with availability and a first set of questions.",
  },
  {
    step: "02",
    title: "Consultation",
    text: "A conversation about vision, priorities, family rituals and budget. Nothing is designed before this is clear.",
  },
  {
    step: "03",
    title: "Concept & Proposal",
    text: "You receive a cohesive concept: design direction, venue direction, vendor plan and an itemised estimate.",
  },
  {
    step: "04",
    title: "Planning & Coordination",
    text: "Approvals, bookings, timelines, floor plans and rehearsals — tracked and shared with you at every stage.",
  },
  {
    step: "05",
    title: "Production Day",
    text: "Our team runs setup, vendor calls, guest flow and contingency so you can be a guest at your own event.",
  },
  {
    step: "06",
    title: "Wrap-Up & Review",
    text: "Post-event reconciliation, return of approved items and a debrief to capture what to refine next time.",
  },
];

const ROUTE_HOME = "/";
const ROUTE_CONTACT = "/contact";
const ROUTE_VENDORS = "/vendors";
const ROUTE_SERVICES = "/services";
const ROUTE_PORTFOLIO = "/portfolio";
const ROUTE_ADMIN = "/admin";

const ROUTE_TITLES = {
  [ROUTE_HOME]: "AEVUM Events & Productions — Event Management in Berhampur, Odisha",
  [ROUTE_CONTACT]: "Contact Us — AEVUM Events & Productions",
  [ROUTE_VENDORS]: "Vendor Portfolio — AEVUM Events & Productions",
  [ROUTE_SERVICES]: "Event Services — AEVUM Events & Productions",
  [ROUTE_PORTFOLIO]: "Portfolio — AEVUM Events & Productions",
  [ROUTE_ADMIN]: "Administrator — AEVUM Events & Productions",
};

export const SITE_CONTENT_DEFAULTS = {
  heroSubtitle:
    "AEVUM Events & Productions is a premium event management brand from Berhampur, Odisha — designing and producing weddings, celebrations and corporate occasions with one continuous, considered vision.",
  aboutIntro:
    "AEVUM Events & Productions exists for the occasions that carry weight — the wedding a family remembers for decades, the celebration that finally brings everyone together, the brand moment that has to land exactly as imagined.",
  portfolioLead:
    "We are building our vendor network deliberately. Rather than name partners we have not worked with, the sections below stay open until a collaboration is confirmed.",
  contactLead:
    "Call, WhatsApp or email AEVUM Events & Productions directly — or share your brief below and we will reply from aevumevents7@gmail.com.",
  enquiryNotice: "No obligation — an enquiry is a conversation, not a contract.",
  footerNote:
    "Portfolio, venue and review content is intentionally held as placeholder until real material is approved for publication.",
};

const PORTFOLIO_KIND_LABELS = {
  "aevum-project": "Actual AEVUM Project",
  "vendor-showcase": "Vendor Showcase",
  concept: "Concept / Event Design",
};

function readRoute() {
  if (typeof window === "undefined") return ROUTE_HOME;
  return window.location.pathname.replace(/\/+$/, "") || "/";
}

function resolveView(route) {
  if (route === ROUTE_CONTACT) return { page: "contact" };
  if (route === ROUTE_VENDORS) return { page: "vendors" };
  if (route.startsWith(`${ROUTE_VENDORS}/`)) {
    return { page: "vendor", slug: decodeURIComponent(route.slice(ROUTE_VENDORS.length + 1)) };
  }
  if (route === ROUTE_SERVICES) return { page: "services" };
  if (route.startsWith(`${ROUTE_SERVICES}/`)) {
    return { page: "service", slug: decodeURIComponent(route.slice(ROUTE_SERVICES.length + 1)) };
  }
  if (route === ROUTE_PORTFOLIO) return { page: "portfolio" };
  if (route === ROUTE_ADMIN) return { page: "admin" };
  return { page: "home" };
}

function pageTitle(route) {
  if (ROUTE_TITLES[route]) return ROUTE_TITLES[route];
  if (route.startsWith(`${ROUTE_VENDORS}/`)) return "Vendor Profile — AEVUM Events & Productions";
  if (route.startsWith(`${ROUTE_SERVICES}/`)) return "Event Service — AEVUM Events & Productions";
  return ROUTE_TITLES[ROUTE_HOME];
}

function isPlainClick(event) {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

function WhatsAppIcon() {
  return (
    <svg
      className="btn__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M20.6 11.6a8.5 8.5 0 0 1-12.6 7.4L3.8 20.2l1.2-4.1a8.5 8.5 0 1 1 15.6-4.5Z" />
      <path d="M8.8 8.5c.2-.1.5 0 .6.2l.7 1.5c.1.2.1.4 0 .6l-.6.6c.4 1 1 1.6 2 2l.6-.6c.2-.1.4-.2.6 0l1.5.7c.2.1.3.4.2.6-.2.9-1.1 1.4-2 1.3-3-.3-5.5-2.8-5.8-5.8-.1-.4.1-1.3 1-1.1Z" />
    </svg>
  );
}

function Logo({ compact = false }) {
  return (
    <span className={`logo${compact ? " logo--compact" : ""}`}>
      <span className="logo__mark" aria-hidden="true">
        A
      </span>
      <span className="logo__text">
        <span className="logo__word">AEVUM</span>
        <span className="logo__sub">Events &amp; Productions</span>
      </span>
    </span>
  );
}

function SectionHeading({ eyebrow, title, lead, align = "left" }) {
  return (
    <Reveal className={`section-heading section-heading--${align}`}>
      <p className="eyebrow">
        <span className="eyebrow__line" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 className="section-heading__title">{title}</h2>
      {lead ? <p className="section-heading__lead">{lead}</p> : null}
    </Reveal>
  );
}

function Header({ route, goToPage, goToSection }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleSection = (event, id) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    setOpen(false);
    goToSection(id);
  };

  const handlePage = (event, path) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    setOpen(false);
    goToPage(path);
  };

  const enquireHref = route === ROUTE_CONTACT ? "/contact#enquire" : "/#enquire";

  return (
    <>
      <header className={`site-header${scrolled ? " site-header--scrolled" : ""}`}>
        <div className="site-header__inner">
          <a href="/" className="site-header__brand" onClick={(e) => handlePage(e, ROUTE_HOME)}>
            <Logo />
          </a>

          <nav className="site-nav" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <a key={link.id} href={`/#${link.id}`} onClick={(e) => handleSection(e, link.id)}>
                {link.label}
              </a>
            ))}
            <a
              href={ROUTE_VENDORS}
              className={route.startsWith(ROUTE_VENDORS) ? "site-nav__active" : undefined}
              onClick={(e) => handlePage(e, ROUTE_VENDORS)}
            >
              Vendors
            </a>
          </nav>

          <div className="site-header__actions">
            <a
              href="/contact"
              className="btn btn--ghost btn--sm nav-contact"
              onClick={(e) => handlePage(e, ROUTE_CONTACT)}
            >
              Contact Us
            </a>
            <a
              href={enquireHref}
              className="btn btn--primary btn--sm"
              onClick={(e) => handleSection(e, "enquire")}
            >
              Plan Your Event
            </a>
            <button
              type="button"
              className="nav-toggle"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              <span aria-hidden="true" />
              <span aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-menu" className={`mobile-menu${open ? " mobile-menu--open" : ""}`}>
        <nav aria-label="Mobile">
          {NAV_LINKS.map((link) => (
            <a key={link.id} href={`/#${link.id}`} onClick={(e) => handleSection(e, link.id)}>
              {link.label}
            </a>
          ))}
          <a href={ROUTE_VENDORS} onClick={(e) => handlePage(e, ROUTE_VENDORS)}>
            Vendors
          </a>
          <a href={ROUTE_PORTFOLIO} onClick={(e) => handlePage(e, ROUTE_PORTFOLIO)}>
            Portfolio Gallery
          </a>
          <div className="mobile-menu__actions">
            <a
              href="/contact"
              className="btn btn--ghost"
              onClick={(e) => handlePage(e, ROUTE_CONTACT)}
            >
              Contact Us
            </a>
            <a
              href={enquireHref}
              className="btn btn--primary"
              onClick={(e) => handleSection(e, "enquire")}
            >
              Plan Your Event
            </a>
          </div>
          <p className="mobile-menu__contact">
            <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
            <br />
            <a href={WHATSAPP_ENQUIRY_URL} target="_blank" rel="noopener noreferrer">
              WhatsApp Enquiry
            </a>
            <br />
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <br />
            <a href={INSTAGRAM_HREF} target="_blank" rel="noopener noreferrer">
              @{CONTACT.instagram}
            </a>
            <br />
            {CONTACT.location}
          </p>
        </nav>
      </div>
    </>
  );
}

function Hero({ goToSection, content }) {
  const handleSection = (event, id) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    goToSection(id);
  };

  return (
    <section id="top" className="hero">
      <div className="hero__glow" aria-hidden="true" />
      <div className="hero__ornament" aria-hidden="true">
        <span>AEVUM</span>
      </div>

      <div className="hero__content">
        <Reveal>
          <p className="hero__eyebrow">Event Management · {CONTACT.location}</p>
        </Reveal>
        <Reveal delay={90}>
          <h1 className="hero__title">
            <span>EVERY EVENT.</span>{" "}
            <span className="hero__title-accent">ONE VISION.</span>
          </h1>
        </Reveal>
        <Reveal delay={170}>
          <p className="hero__subtitle">{content.heroSubtitle}</p>
        </Reveal>
        <Reveal delay={240}>
          <div className="hero__actions">
            <a
              href="/#enquire"
              className="btn btn--primary"
              onClick={(e) => handleSection(e, "enquire")}
            >
              Plan Your Event
            </a>
            <a
              href={WHATSAPP_ENQUIRY_URL}
              className="btn btn--ghost btn--whatsapp"
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              WhatsApp Enquiry
            </a>
            <a
              href="/#services"
              className="btn btn--ghost"
              onClick={(e) => handleSection(e, "services")}
            >
              Explore Services
            </a>
          </div>
        </Reveal>
      </div>

      <div className="hero__footer">
        <span className="hero__scroll">
          <span className="hero__scroll-line" aria-hidden="true" />
          Scroll
        </span>
        <span className="hero__meta">Est. in Berhampur, Odisha · Available across India</span>
      </div>
    </section>
  );
}

function About({ content }) {
  return (
    <section id="about" className="section section--about">
      <div className="container about-grid">
        <div className="about-grid__copy">
          <SectionHeading
            eyebrow="The House of AEVUM"
            title="A quiet obsession with getting the moment right."
          />
          <Reveal delay={80}>
            <p className="body-lg">{content.aboutIntro}</p>
            <p>
              We are based in Berhampur, Odisha, and we work as a single, accountable team: one
              vision, one plan, one hand on the day. Design, décor direction, vendor management,
              logistics and on-site production sit with us, so nothing is lost between vendors or
              between conversations.
            </p>
            <p>
              Our approach is deliberately minimal. We look for restraint before excess, a clear
              palette before a busy one, and a schedule that protects what matters most — the people
              the event is for.
            </p>
          </Reveal>
          <Reveal delay={140}>
            <dl className="about-facts">
              <div>
                <dt>Based in</dt>
                <dd>Berhampur, Odisha, India</dd>
              </div>
              <div>
                <dt>Focus</dt>
                <dd>Weddings, celebrations, corporate occasions</dd>
              </div>
              <div>
                <dt>Approach</dt>
                <dd>One vision, one accountable team</dd>
              </div>
            </dl>
          </Reveal>
        </div>

        <Reveal className="about-grid__media" delay={120}>
          <figure className="media-placeholder">
            <div className="media-placeholder__inner">
              <span className="media-placeholder__monogram" aria-hidden="true">
                A
              </span>
              <figcaption>
                <span className="media-placeholder__label">Brand imagery placeholder</span>
                <span className="media-placeholder__note">
                  Photographs from real AEVUM productions will be published here once released by
                  clients and partners.
                </span>
              </figcaption>
            </div>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section id="services" className="section section--services">
      <div className="container">
        <SectionHeading
          eyebrow="Our Event Services"
          title="Planning, design and production under one roof."
          lead="Every engagement begins with your occasion as it actually is — then we build the plan around it. Services can be taken as full planning or as production support for a single day."
        />

        <div className="service-grid">
          {SERVICES.map((service, index) => (
            <Reveal key={service.title} delay={index * 60} className="service-card">
              <span className="service-card__numeral" aria-hidden="true">
                {service.numeral}
              </span>
              <h3 className="service-card__title">{service.title}</h3>
              <p className="service-card__text">{service.text}</p>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <p className="section-note">
            Something else in mind? Tell us the occasion and we will confirm in writing what we can
            own and what we would bring a partner in for.{" "}
            <a className="text-link" href={ROUTE_SERVICES}>
              Explore detailed service pages
            </a>
            .
          </p>
        </Reveal>
      </div>
    </section>
  );
}

function Portfolio({ content, entries }) {
  const published = (entries || []).slice(0, 6);

  return (
    <section id="portfolio" className="section section--portfolio">
      <div className="container">
        <SectionHeading
          eyebrow="Featured Vendor Portfolio"
          title="A portfolio that will be published only when verified."
          lead={content.portfolioLead}
        />

        {published.length > 0 ? (
          <div className="portfolio-grid">
            {published.map((entry, index) => (
              <Reveal key={entry.id} delay={index * 55} className="portfolio-card">
                <div className="portfolio-card__frame" aria-hidden="true">
                  <span className="portfolio-card__index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="portfolio-card__body">
                  <p className="portfolio-card__kind">
                    {PORTFOLIO_KIND_LABELS[entry.kind] || "Portfolio"}
                  </p>
                  <h3 className="portfolio-card__title">{entry.title}</h3>
                  <p className="portfolio-card__status">{entry.summary}</p>
                </div>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="portfolio-grid">
            {PORTFOLIO_SLOTS.map((slot, index) => (
              <Reveal key={slot.category} delay={index * 55} className="portfolio-card">
                <div className="portfolio-card__frame" aria-hidden="true">
                  <span className="portfolio-card__index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="portfolio-card__body">
                  <h3 className="portfolio-card__title">{slot.category}</h3>
                  <p className="portfolio-card__status">{slot.use} — coming soon</p>
                </div>
              </Reveal>
            ))}
          </div>
        )}

        <Reveal delay={120}>
          <div className="portfolio-note">
            <p>
              Are you a décor studio, photographer, caterer, sound studio, venue or styling partner
              working in Odisha? We would be glad to start a conversation.
            </p>
            <p className="portfolio-note__links">
              <a className="text-link" href={ROUTE_VENDORS}>
                Browse the vendor portfolio
              </a>
              {" · "}
              <a className="text-link" href={ROUTE_PORTFOLIO}>
                View projects, showcases &amp; concepts
              </a>
              {" · "}
              <a className="text-link" href={`mailto:${CONTACT.email}?subject=Vendor%20partnership%20with%20AEVUM`}>
                Write to {CONTACT.email}
              </a>
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function WhyAevum() {
  return (
    <section id="why" className="section section--why">
      <div className="container">
        <SectionHeading
          eyebrow="Why Choose AEVUM"
          title="Chosen for judgement, not just decoration."
          align="center"
          lead="The difference is in how decisions are made before the day, and how calmly the day itself is run."
        />

        <div className="why-grid">
          {ADVANTAGES.map((item, index) => (
            <Reveal key={item.title} delay={index * 65} className="why-card">
              <span className="why-card__bullet" aria-hidden="true" />
              <h3 className="why-card__title">{item.title}</h3>
              <p className="why-card__text">{item.text}</p>
            </Reveal>
          ))}
        </div>

        <Reveal delay={140}>
          <p className="section-note section-note--center">
            Client testimonials and reviews will appear here once real clients have approved them for
            publication.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

function Process() {
  return (
    <section id="process" className="section section--process">
      <div className="container">
        <SectionHeading
          eyebrow="How We Work"
          title="A calm, documented path from enquiry to wrap-up."
          lead="Six stages, each with a clear outcome and a decision you can see in writing."
        />

        <ol className="process">
          {PROCESS.map((item, index) => (
            <Reveal key={item.step} delay={index * 60} className="process__item">
              <span className="process__step">{item.step}</span>
              <div className="process__body">
                <h3 className="process__title">{item.title}</h3>
                <p className="process__text">{item.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function EnquiryPanel({ content = SITE_CONTENT_DEFAULTS }) {
  return (
    <section id="enquire" className="section section--enquire">
      <div className="container enquire-grid">
        <div className="enquire-grid__intro">
          <SectionHeading
            eyebrow="Plan Your Event"
            title="Tell us what you are celebrating."
            lead="Share a few details and we will respond with availability, next questions and how we would approach your occasion."
          />
          <Reveal delay={90}>
            <ul className="enquire-list">
              <li>{content.enquiryNotice}</li>
              <li>Replies are sent from {CONTACT.email}.</li>
              <li>
                Prefer to talk? Call or WhatsApp{" "}
                <a className="text-link" href={CONTACT.phoneHref}>
                  {CONTACT.phone}
                </a>
                .
              </li>
              <li>Prefer Instagram? Message us at @{CONTACT.instagram}.</li>
            </ul>
          </Reveal>
        </div>

        <Reveal delay={120} className="enquire-grid__form">
          <EnquiryForm />
        </Reveal>
      </div>
    </section>
  );
}

function ContactPage({ content }) {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <Reveal>
            <p className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              Contact Us
            </p>
            <h1 className="page-hero__title">Let&rsquo;s talk about your event.</h1>
            <p className="page-hero__lead">{content.contactLead}</p>
          </Reveal>
          <Reveal delay={120}>
            <div className="page-hero__actions">
              <a
                href={WHATSAPP_ENQUIRY_URL}
                className="btn btn--primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon />
                WhatsApp Enquiry
              </a>
              <a href={CONTACT.phoneHref} className="btn btn--ghost">
                Call {CONTACT.phone}
              </a>
              <a href={`mailto:${CONTACT.email}`} className="btn btn--ghost">
                Email Us
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section--contact-details" aria-label="Contact details">
        <div className="container">
          <div className="contact-grid">
            <Reveal className="contact-card">
              <p className="contact-card__label">Phone / WhatsApp</p>
              <p className="contact-card__value">
                <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
              </p>
              <p className="contact-card__note">
                Tap the number to call, or{" "}
                <a
                  className="text-link"
                  href={WHATSAPP_ENQUIRY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  chat on WhatsApp
                </a>
                .
              </p>
            </Reveal>

            <Reveal className="contact-card" delay={70}>
              <p className="contact-card__label">Email</p>
              <p className="contact-card__value">
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              </p>
              <p className="contact-card__note">Enquiries, vendor partnerships and proposals.</p>
            </Reveal>

            <Reveal className="contact-card" delay={140}>
              <p className="contact-card__label">Instagram</p>
              <p className="contact-card__value">
                <a href={INSTAGRAM_HREF} target="_blank" rel="noopener noreferrer">
                  @{CONTACT.instagram}
                </a>
              </p>
              <p className="contact-card__note">Follow AEVUM for news and behind-the-scenes work.</p>
            </Reveal>

            <Reveal className="contact-card" delay={210}>
              <p className="contact-card__label">Based In</p>
              <p className="contact-card__value">{CONTACT.location}</p>
              <p className="contact-card__note">Available for events across Odisha and India.</p>
            </Reveal>
          </div>
        </div>
      </section>

      <EnquiryPanel content={content} />
    </>
  );
}

function Footer({ route, goToPage, goToSection, content }) {
  const handleSection = (event, id) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    goToSection(id);
  };

  const handlePage = (event, path) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    goToPage(path);
  };

  const enquireHref = route === ROUTE_CONTACT ? "/contact#enquire" : "/#enquire";

  return (
    <footer id="contact" className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Logo />
            <p className="footer-brand__text">
              AEVUM Events &amp; Productions — premium event planning, design and production from
              Berhampur, Odisha, India.
            </p>
          </div>

          <div className="footer-col">
            <h2 className="footer-col__title">Contact</h2>
            <ul>
              <li>
                <a href={CONTACT.phoneHref}>Phone · {CONTACT.phone}</a>
              </li>
              <li>
                <a
                  href={WHATSAPP_ENQUIRY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp · {CONTACT.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              </li>
              <li>
                <a
                  href={INSTAGRAM_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Instagram · @{CONTACT.instagram}
                </a>
              </li>
              <li>{CONTACT.location}</li>
            </ul>
          </div>

          <div className="footer-col">
            <h2 className="footer-col__title">Explore</h2>
            <ul>
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <a href={`/#${link.id}`} onClick={(e) => handleSection(e, link.id)}>
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={ROUTE_SERVICES} onClick={(e) => handlePage(e, ROUTE_SERVICES)}>
                  Event Services
                </a>
              </li>
              <li>
                <a href={ROUTE_VENDORS} onClick={(e) => handlePage(e, ROUTE_VENDORS)}>
                  Vendor Portfolio
                </a>
              </li>
              <li>
                <a href={ROUTE_PORTFOLIO} onClick={(e) => handlePage(e, ROUTE_PORTFOLIO)}>
                  Portfolio Gallery
                </a>
              </li>
              <li>
                <a href="/contact" onClick={(e) => handlePage(e, ROUTE_CONTACT)}>
                  Contact Us
                </a>
              </li>
              <li>
                <a href={enquireHref} onClick={(e) => handleSection(e, "enquire")}>
                  Plan Your Event
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} AEVUM Events &amp; Productions. All rights reserved.</p>
          <p className="footer-bottom__note">{content.footerNote}</p>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const pendingSection = useRef(null);
  const site = usePublicSite();
  const content = { ...SITE_CONTENT_DEFAULTS, ...(site.data?.content || {}) };
  const portfolioEntries = (site.data?.portfolio || [])
    .slice()
    .sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)));

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const onPopState = () => {
      const next = readRoute();
      pendingSection.current = window.location.hash
        ? window.location.hash.replace(/^#/, "")
        : null;
      setRoute(next);
      if (!pendingSection.current) window.scrollTo({ top: 0, left: 0 });
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    document.title = pageTitle(route);
  }, [route]);

  useEffect(() => {
    const id = pendingSection.current;
    if (!id) return undefined;
    pendingSection.current = null;
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [route]);

  const goToPage = (path) => {
    if (path === route) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    window.history.pushState({}, "", path);
    setRoute(path);
    window.scrollTo({ top: 0, left: 0 });
  };

  const goToSection = (id) => {
    const existing = document.getElementById(id);
    if (existing) {
      existing.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    window.history.pushState({}, "", `/#${id}`);
    pendingSection.current = id;
    setRoute(ROUTE_HOME);
  };

  const view = resolveView(route);

  if (view.page === "admin") {
    return <AdminPage />;
  }

  const homepage = (
    <>
      <Hero goToSection={goToSection} content={content} />
      <About content={content} />
      <Services />
      <Portfolio content={content} entries={portfolioEntries} />
      <WhyAevum />
      <Process />
      <EnquiryPanel content={content} />
    </>
  );

  const pageViews = {
    contact: <ContactPage content={content} />,
    vendors: <VendorsPage />,
    vendor: <VendorProfilePage slug={view.slug} />,
    services: <ServicesPage />,
    service: <ServiceDetailPage slug={view.slug} />,
    portfolio: <PortfolioPage />,
  };

  return (
    <>
      <Header route={route} goToPage={goToPage} goToSection={goToSection} />
      {view.page === "home" || view.page === "contact" ? (
        <main>{view.page === "contact" ? pageViews.contact : homepage}</main>
      ) : (
        pageViews[view.page]
      )}
      <Footer route={route} goToPage={goToPage} goToSection={goToSection} content={content} />
    </>
  );
}
