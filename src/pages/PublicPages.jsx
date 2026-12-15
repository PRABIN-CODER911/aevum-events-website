import { useMemo, useState } from "react";
import EnquiryForm from "../components/EnquiryForm.jsx";
import Reveal from "../components/Reveal.jsx";
import { SERVICE_EVENT_TYPE } from "../enquiry.js";
import { formatPrice, usePublicSite } from "../api.js";

function initials(name) {
  return String(name || "AEVUM")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function LoadingState({ label = "Loading…" }) {
  return (
    <main className="page-main">
      <section className="page-hero page-hero--compact">
        <div className="container">
          <p className="eyebrow eyebrow--plain">AEVUM Events &amp; Productions</p>
          <h1 className="page-hero__title">{label}</h1>
        </div>
      </section>
    </main>
  );
}

function ErrorState({ message }) {
  return (
    <main className="page-main">
      <section className="page-hero page-hero--compact">
        <div className="container">
          <p className="eyebrow eyebrow--plain">Something went wrong</p>
          <h1 className="page-hero__title">This page could not load.</h1>
          <p className="page-hero__lead">
            {message || "Please refresh the page, or contact AEVUM directly by WhatsApp, phone or email."}
          </p>
          <div className="hero__actions">
            <a className="btn btn--primary" href="/contact">
              Contact AEVUM
            </a>
            <a className="btn btn--ghost" href="/">
              Back to homepage
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

function MediaPlaceholder({ name, kind }) {
  return (
    <div className="media-placeholder" aria-label={`${name || "AEVUM"} image placeholder`}>
      <span className="media-placeholder__monogram">{initials(name)}</span>
      <span className="media-placeholder__caption">{kind || "Image placeholder"}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Vendors                                                             */
/* ------------------------------------------------------------------ */

export function VendorsPage() {
  const { status, data, error } = usePublicSite();
  const [activeCategory, setActiveCategory] = useState(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("category");
    return fromUrl || "all";
  });

  const categories = data?.categories || [];
  const vendors = data?.vendors || [];

  const visibleVendors = useMemo(() => {
    if (activeCategory === "all") return vendors;
    return vendors.filter((vendor) => vendor.categorySlug === activeCategory);
  }, [vendors, activeCategory]);

  const activeCategoryInfo = categories.find((category) => category.slug === activeCategory);

  if (status === "loading") return <LoadingState label="Vendor Portfolio" />;
  if (status === "error") return <ErrorState message={error} />;

  return (
    <main className="page-main">
      <section className="page-hero">
        <div className="container">
          <Reveal>
            <p className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              Featured Vendor Portfolio
            </p>
            <h1 className="page-hero__title">Trusted partners, curated by AEVUM.</h1>
            <p className="page-hero__lead">
              AEVUM publishes a vendor profile only after the partner and their pricing have been
              verified. Every enquiry is handled by AEVUM — vendor private contact numbers are never
              displayed.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="category-filter" role="group" aria-label="Filter vendors by category">
            <button
              type="button"
              className={`category-chip${activeCategory === "all" ? " category-chip--active" : ""}`}
              onClick={() => setActiveCategory("all")}
            >
              All Categories
              <span className="category-chip__count">{vendors.length}</span>
            </button>
            {categories.map((category) => (
              <button
                key={category.slug}
                type="button"
                className={`category-chip${activeCategory === category.slug ? " category-chip--active" : ""}`}
                onClick={() => setActiveCategory(category.slug)}
              >
                {category.name}
                <span className="category-chip__count">{category.vendorCount ?? 0}</span>
              </button>
            ))}
          </div>

          <div className="vendor-category-strip">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={`vendor-category-card${activeCategory === category.slug ? " vendor-category-card--active" : ""}`}
                onClick={() => setActiveCategory(category.slug)}
              >
                <span className="vendor-category-card__name">{category.name}</span>
                <span className="vendor-category-card__desc">{category.description}</span>
                <span className="vendor-category-card__count">
                  {category.vendorCount ?? 0} {(category.vendorCount ?? 0) === 1 ? "profile" : "profiles"}
                </span>
              </button>
            ))}
          </div>

          <header className="listing-header">
            <div>
              <p className="eyebrow eyebrow--plain">Published profiles</p>
              <h2 className="listing-header__title">
                {activeCategoryInfo ? activeCategoryInfo.name : "All Vendor Categories"}
              </h2>
              {activeCategoryInfo?.description ? (
                <p className="listing-header__text">{activeCategoryInfo.description}</p>
              ) : null}
            </div>
            <p className="listing-header__count">
              {visibleVendors.length} {visibleVendors.length === 1 ? "vendor" : "vendors"}
            </p>
          </header>

          {visibleVendors.length === 0 ? (
            <div className="empty-state">
              <p className="eyebrow eyebrow--plain">Coming soon</p>
              <h3 className="empty-state__title">Vendor profiles are being verified.</h3>
              <p className="empty-state__text">
                AEVUM only lists real partners with confirmed details and verified starting prices.
                {activeCategoryInfo ? ` No ${activeCategoryInfo.name} profiles are published yet.` : " No vendor profiles are published yet."}
                {" "}If you are planning an event, send an enquiry and AEVUM will help you find the right
                partner.
              </p>
              <a className="btn btn--primary" href="/contact">
                Plan Your Event
              </a>
            </div>
          ) : (
            <div className="vendor-grid">
              {visibleVendors.map((vendor) => {
                const photo = vendor.photos?.[0];
                const price = vendor.verified ? formatPrice(vendor.startingPrice) : null;
                const categoryName =
                  categories.find((category) => category.slug === vendor.categorySlug)?.name ||
                  vendor.categorySlug;
                return (
                  <article key={vendor.id} className="vendor-card">
                    <div className="vendor-card__media">
                      {photo ? (
                        <img src={photo.url} alt={photo.alt || `${vendor.businessName} — AEVUM vendor partner`} loading="lazy" />
                      ) : (
                        <MediaPlaceholder name={vendor.businessName} kind="Vendor photo placeholder" />
                      )}
                    </div>
                    <div className="vendor-card__body">
                      <p className="vendor-card__category">{categoryName}</p>
                      <h3 className="vendor-card__name">{vendor.businessName}</h3>
                      <p className="vendor-card__location">{vendor.location}</p>
                      <p className="vendor-card__description">{vendor.description}</p>
                      <div className="vendor-card__price">
                        {price ? (
                          <>
                            <span className="vendor-card__price-label">Verified starting price</span>
                            <strong>
                              {price}
                            </strong>
                            <span> {vendor.startingPriceUnit}</span>
                          </>
                        ) : (
                          <span className="vendor-card__price-label">Starting price on request</span>
                        )}
                        {vendor.verified ? (
                          <span className="verified-badge">AEVUM Verified</span>
                        ) : (
                          <span className="pending-badge">Verification pending</span>
                        )}
                      </div>
                      <div className="vendor-card__actions">
                        <a className="btn btn--primary btn--sm" href={`/vendors/${vendor.slug}#enquire`}>
                          Enquire Through AEVUM
                        </a>
                        <a className="text-link" href={`/vendors/${vendor.slug}`}>
                          View profile
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export function VendorProfilePage({ slug }) {
  const { status, data, error } = usePublicSite();
  const categories = data?.categories || [];
  const vendor = (data?.vendors || []).find((item) => item.slug === slug);

  if (status === "loading") return <LoadingState label="Vendor Profile" />;
  if (status === "error") return <ErrorState message={error} />;

  if (!vendor) {
    return (
      <main className="page-main">
        <section className="page-hero page-hero--compact">
          <div className="container">
            <p className="eyebrow eyebrow--plain">Vendor profile</p>
            <h1 className="page-hero__title">This profile is not published.</h1>
            <p className="page-hero__lead">
              The vendor profile you requested is unavailable. AEVUM only publishes profiles that
              have been verified.
            </p>
            <div className="hero__actions">
              <a className="btn btn--primary" href="/vendors">
                View vendor portfolio
              </a>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const category = categories.find((item) => item.slug === vendor.categorySlug);
  const price = vendor.verified ? formatPrice(vendor.startingPrice) : null;
  const photos = vendor.photos || [];

  return (
    <main className="page-main">
      <section className="page-hero page-hero--compact">
        <div className="container">
          <a className="breadcrumb-link" href="/vendors">
            &larr; Back to Vendor Portfolio
          </a>
          <p className="eyebrow">
            <span className="eyebrow__line" aria-hidden="true" />
            {category?.name || "Vendor Partner"}
          </p>
          <h1 className="page-hero__title">{vendor.businessName}</h1>
          <p className="page-hero__lead">{vendor.location}</p>
          <div className="vendor-card__price vendor-card__price--hero">
            {price ? (
              <>
                <span className="vendor-card__price-label">Verified starting price</span>
                <strong>{price}</strong>
                <span> {vendor.startingPriceUnit}</span>
              </>
            ) : (
              <span className="vendor-card__price-label">Starting price on request</span>
            )}
            {vendor.verified ? (
              <span className="verified-badge">AEVUM Verified</span>
            ) : (
              <span className="pending-badge">Verification pending</span>
            )}
          </div>
          <div className="hero__actions">
            <a className="btn btn--primary" href="#enquire">
              Enquire Through AEVUM
            </a>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="vendor-profile-layout">
            <div className="vendor-profile-main">
              <p className="eyebrow eyebrow--plain">About the partner</p>
              <p className="vendor-profile__description">{vendor.description}</p>
              {vendor.priceNote ? (
                <p className="vendor-profile__note">
                  <strong>Pricing note:</strong> {vendor.priceNote}
                </p>
              ) : null}
              <div className="vendor-profile__assurance">
                <h2 className="vendor-profile__subheading">How AEVUM handles your enquiry</h2>
                <ul className="bullet-list">
                  <li>AEVUM reviews your brief and coordinates with the vendor on your behalf.</li>
                  <li>Vendor private contact numbers are never displayed or shared on this website.</li>
                  <li>Your enquiry goes only to AEVUM Events &amp; Productions — never directly to vendors.</li>
                  <li>Availability, scope and final pricing are confirmed by AEVUM before any commitment.</li>
                </ul>
              </div>
            </div>

            <div className="vendor-gallery">
              {photos.length > 0 ? (
                photos.map((photo, index) => (
                  <figure key={`${photo.url}-${index}`} className="vendor-gallery__item">
                    <img
                      src={photo.url}
                      alt={photo.alt || `${vendor.businessName} work ${index + 1}`}
                      loading="lazy"
                    />
                  </figure>
                ))
              ) : (
                <MediaPlaceholder name={vendor.businessName} kind="Partner photos coming soon" />
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="enquire" className="section section--tinted">
        <div className="container">
          <div className="enquire-layout">
            <div>
              <p className="eyebrow">
                <span className="eyebrow__line" aria-hidden="true" />
                Enquire Through AEVUM
              </p>
              <h2 className="section-title">Interested in {vendor.businessName}?</h2>
              <p className="section-lead">
                Share your event details below. AEVUM will prepare a WhatsApp message on your behalf
                and follow up personally. This enquiry is not forwarded to the vendor.
              </p>
            </div>
            <div className="enquiry-card">
              <EnquiryForm
                prefill={{
                  vendorInterest: `${vendor.businessName} (${category?.name || vendor.categorySlug})`,
                  vendorSlug: vendor.slug,
                }}
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */

export function ServicesPage() {
  const { status, data, error } = usePublicSite();
  const services = data?.services || [];

  if (status === "loading") return <LoadingState label="Event Services" />;
  if (status === "error") return <ErrorState message={error} />;

  return (
    <main className="page-main">
      <section className="page-hero">
        <div className="container">
          <Reveal>
            <p className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              Our Event Services
            </p>
            <h1 className="page-hero__title">One vision for every occasion.</h1>
            <p className="page-hero__lead">
              From intimate proposals to full-scale live productions, AEVUM plans, designs and
              coordinates the details so you can be present for the moment.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="service-detail-grid">
            {services.map((service, index) => (
              <article key={service.id} className="service-detail-card">
                <p className="service-detail-card__index">{String(index + 1).padStart(2, "0")}</p>
                <p className="eyebrow eyebrow--plain">{service.eyebrow || "Service"}</p>
                <h2 className="service-detail-card__title">{service.title}</h2>
                <p className="service-detail-card__summary">{service.summary}</p>
                {service.packages?.length ? (
                  <p className="service-detail-card__meta">
                    {service.packages.length} {service.packages.length === 1 ? "package" : "packages"} available
                  </p>
                ) : null}
                <a className="btn btn--ghost btn--sm" href={`/services/${service.slug}`}>
                  Explore {service.title}
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export function ServiceDetailPage({ slug }) {
  const { status, data, error } = usePublicSite();
  const service = (data?.services || []).find((item) => item.slug === slug);

  if (status === "loading") return <LoadingState label="Service Details" />;
  if (status === "error") return <ErrorState message={error} />;

  if (!service) {
    return (
      <main className="page-main">
        <section className="page-hero page-hero--compact">
          <div className="container">
            <p className="eyebrow eyebrow--plain">Event services</p>
            <h1 className="page-hero__title">Service not found.</h1>
            <p className="page-hero__lead">
              This service page is unavailable. Browse all AEVUM event services instead.
            </p>
            <div className="hero__actions">
              <a className="btn btn--primary" href="/services">
                View all services
              </a>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const prefillEventType = SERVICE_EVENT_TYPE[service.slug] || "";
  const packages = service.packages || [];

  return (
    <main className="page-main">
      <section className="page-hero">
        <div className="container">
          <a className="breadcrumb-link" href="/services">
            &larr; All Services
          </a>
          <Reveal>
            <p className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              {service.eyebrow || "AEVUM Service"}
            </p>
            <h1 className="page-hero__title">{service.title}</h1>
            <p className="page-hero__lead">{service.summary}</p>
            <div className="hero__actions">
              <a className="btn btn--primary" href="#enquire">
                Plan Your {service.title.replace(/s$/, "")}
              </a>
              <a className="btn btn--ghost" href="/contact">
                Contact AEVUM
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container service-detail-layout">
          <div className="service-detail-main">
            <p className="eyebrow eyebrow--plain">The AEVUM approach</p>
            <div className="service-detail-copy">
              {String(service.description || "")
                .split(/\n{2,}/)
                .filter(Boolean)
                .map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
            </div>

            {service.highlights?.length ? (
              <div className="service-detail-block">
                <h2 className="service-detail-heading">What&rsquo;s included in our planning</h2>
                <ul className="bullet-list">
                  {service.highlights.map((highlight, index) => (
                    <li key={index}>{highlight}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {service.process?.length ? (
              <div className="service-detail-block">
                <h2 className="service-detail-heading">How we work together</h2>
                <ol className="service-process-list">
                  {service.process.map((step, index) => (
                    <li key={index}>
                      <span className="service-process-list__num">{String(index + 1).padStart(2, "0")}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
          </div>

          <aside className="service-detail-aside">
            <div className="aside-card">
              <p className="eyebrow eyebrow--plain">At a glance</p>
              <h2 className="aside-card__title">{service.title}</h2>
              <p className="aside-card__text">{service.summary}</p>
              <a className="btn btn--primary btn--wide" href="#enquire">
                Send an enquiry
              </a>
              <p className="aside-card__hint">
                Enquiries go only to AEVUM. We coordinate every vendor on your behalf.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className="section section--tinted">
        <div className="container">
          <header className="section-heading-block">
            <p className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              Packages
            </p>
            <h2 className="section-title">Planning packages</h2>
            <p className="section-lead">
              Indicative packages that AEVUM can tailor to your venue, guest count and vision. Final
              pricing is confirmed after a personal consultation.
            </p>
          </header>

          {packages.length === 0 ? (
            <div className="empty-state empty-state--compact">
              <h3 className="empty-state__title">Packages are prepared on consultation.</h3>
              <p className="empty-state__text">
                AEVUM does not publish generic pricing. Share your brief and we will prepare a
                detailed proposal for your event.
              </p>
            </div>
          ) : (
            <div className="package-grid">
              {packages.map((pkg) => (
                <article key={pkg.id} className="package-card">
                  <p className="eyebrow eyebrow--plain">AEVUM package</p>
                  <h3 className="package-card__name">{pkg.name}</h3>
                  <p className="package-card__desc">{pkg.description}</p>
                  <p className="package-card__price">
                    {pkg.price !== null && pkg.price !== undefined && pkg.price !== ""
                      ? formatPrice(pkg.price)
                      : "Custom quote"}
                  </p>
                  {pkg.priceNote ? <p className="package-card__note">{pkg.priceNote}</p> : null}
                  {pkg.inclusions?.length ? (
                    <ul className="bullet-list bullet-list--compact">
                      {pkg.inclusions.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {service.faqs?.length ? (
        <section className="section">
          <div className="container service-detail-layout">
            <div className="service-detail-main">
              <p className="eyebrow eyebrow--plain">Questions</p>
              <h2 className="section-title">Frequently asked</h2>
              <div className="faq-list">
                {service.faqs.map((faq, index) => (
                  <details key={index} className="faq-item">
                    <summary>{faq.question}</summary>
                    <p>{faq.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section id="enquire" className="section section--tinted">
        <div className="container">
          <div className="enquire-layout">
            <div>
              <p className="eyebrow">
                <span className="eyebrow__line" aria-hidden="true" />
                Plan Your Event
              </p>
              <h2 className="section-title">Tell us about your {service.title.toLowerCase()}.</h2>
              <p className="section-lead">
                Share your date, guest count and ideas. We will prepare a WhatsApp enquiry for you to
                send directly to AEVUM.
              </p>
            </div>
            <div className="enquiry-card">
              <EnquiryForm
                prefill={{
                  eventType: prefillEventType,
                  serviceSlug: service.slug,
                }}
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Portfolio                                                           */
/* ------------------------------------------------------------------ */

const PORTFOLIO_GROUPS = [
  {
    kind: "project",
    title: "Actual AEVUM Projects",
    badge: "AEVUM Project",
    description:
      "Events planned and produced by AEVUM Events & Productions. Published only after real, approved project material is available.",
    emptyText:
      "No AEVUM project images have been published yet. Every entry here will be a real, completed and approved AEVUM project — never a placeholder presented as a past event.",
  },
  {
    kind: "vendor-showcase",
    title: "Vendor Showcases",
    badge: "Vendor Showcase",
    description:
      "Work by verified vendor partners, clearly attributed to them. A vendor showcase is never presented as an AEVUM project.",
    emptyText:
      "Vendor showcases appear here only after a verified partner is listed and their approved work is shared with AEVUM.",
  },
  {
    kind: "concept",
    title: "Concept & Event Designs",
    badge: "Concept Design",
    description:
      "Concept designs and styling ideas created by AEVUM to explore themes. These are not completed events.",
    emptyText:
      "Concept designs will be added here as they are developed by AEVUM.",
  },
];

export function PortfolioPage() {
  const { status, data, error } = usePublicSite();

  if (status === "loading") return <LoadingState label="Portfolio" />;
  if (status === "error") return <ErrorState message={error} />;

  const entries = data?.portfolio || [];
  const content = data?.content || {};

  return (
    <main className="page-main">
      <section className="page-hero">
        <div className="container">
          <Reveal>
            <p className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              Portfolio
            </p>
            <h1 className="page-hero__title">Real work, honestly presented.</h1>
            <p className="page-hero__lead">
              {content.portfolioLead}
            </p>
          </Reveal>
        </div>
      </section>

      {PORTFOLIO_GROUPS.map((group, groupIndex) => {
        const items = entries.filter((entry) => entry.kind === group.kind);
        return (
          <section
            key={group.kind}
            className={`section${groupIndex % 2 === 1 ? " section--tinted" : ""}`}
            id={group.kind}
          >
            <div className="container">
              <header className="section-heading-block">
                <p className="eyebrow">
                  <span className="eyebrow__line" aria-hidden="true" />
                  {group.title}
                </p>
                <h2 className="section-title">{group.title}</h2>
                <p className="section-lead">{group.description}</p>
              </header>

              {items.length === 0 ? (
                <div className="empty-state empty-state--compact">
                  <h3 className="empty-state__title">Not published yet</h3>
                  <p className="empty-state__text">{group.emptyText}</p>
                </div>
              ) : (
                <div className="portfolio-grid">
                  {items.map((entry) => {
                    const image = entry.imageUrls?.[0];
                    return (
                      <article key={entry.id} className={`portfolio-card portfolio-card--${entry.kind}`}>
                        <div className="portfolio-card__media">
                          {image ? (
                            <img src={image} alt={entry.title} loading="lazy" />
                          ) : (
                            <MediaPlaceholder name={entry.title} kind={group.badge} />
                          )}
                        </div>
                        <div className="portfolio-card__body">
                          <span className={`kind-badge kind-badge--${entry.kind}`}>{group.badge}</span>
                          <h3 className="portfolio-card__title">{entry.title}</h3>
                          <p className="portfolio-card__summary">{entry.summary}</p>
                          {entry.vendor ? (
                            <p className="portfolio-card__attribution">
                              Vendor partner:{" "}
                              <a href={`/vendors/${entry.vendor.slug}`}>{entry.vendor.businessName}</a>
                              {" "}— not an AEVUM project.
                            </p>
                          ) : null}
                          {entry.conceptPalette ? (
                            <p className="portfolio-card__palette">Palette: {entry.conceptPalette}</p>
                          ) : null}
                          {entry.description ? (
                            <p className="portfolio-card__description">{entry.description}</p>
                          ) : null}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {group.kind === "vendor-showcase" ? (
                <p className="section-footnote">
                  <a className="text-link" href="/vendors">
                    Explore the Vendor Portfolio
                  </a>
                </p>
              ) : null}
            </div>
          </section>
        );
      })}
    </main>
  );
}
