// Seed data for AEVUM Events & Productions.
// Important: no fictitious vendors, completed AEVUM projects, reviews or client
// stories are seeded. Services describe capabilities and working approach.

export const CONTENT_KEYS = [
  "heroSubtitle",
  "aboutIntro",
  "portfolioLead",
  "contactLead",
  "enquiryNotice",
  "footerNote",
];

export const CONTENT_SEED = {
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

export const CATEGORY_SEED = [
  {
    id: "cat-decoration",
    slug: "decoration",
    name: "Decoration",
    description:
      "Décor partners for mandaps, stages, entrances, tables and venue styling whose work and pricing AEVUM verifies before publishing.",
  },
  {
    id: "cat-photography",
    slug: "photography",
    name: "Photography",
    description:
      "Wedding, portrait and event photography partners, reviewed for portfolio quality, professionalism and clear deliverables.",
  },
  {
    id: "cat-videography",
    slug: "videography",
    name: "Videography",
    description:
      "Cinematography and event film partners for highlight films, full coverage and edited visual stories.",
  },
  {
    id: "cat-catering",
    slug: "catering",
    name: "Catering",
    description:
      "Catering teams and food service partners across Odia, Indian and contemporary menus, verified for hygiene and service standards.",
  },
  {
    id: "cat-venues",
    slug: "venues",
    name: "Venues",
    description:
      "Banquet halls, heritage properties, resorts, lawns and intimate event spaces with verified capacity and starting price details.",
  },
  {
    id: "cat-cakes",
    slug: "cakes",
    name: "Cakes",
    description:
      "Celebration cake designers and boutique bakeries for custom designs, dessert tables and milestone cakes.",
  },
  {
    id: "cat-florists",
    slug: "florists",
    name: "Florists",
    description:
      "Floral designers and flower suppliers for installations, mandap florals, bouquets and fresh entrance arrangements.",
  },
  {
    id: "cat-djs",
    slug: "djs",
    name: "DJs",
    description:
      "DJs and music selectors for weddings, parties, college festivals and corporate evenings, verified for professional equipment.",
  },
  {
    id: "cat-sound-light",
    slug: "sound-light",
    name: "Sound & Lighting",
    description:
      "Audio, lighting and visual equipment partners for clear sound coverage, stage lighting and atmospheric venue illumination.",
  },
  {
    id: "cat-event-production",
    slug: "event-production",
    name: "Event Production",
    description:
      "Stage, technical and show production partners supporting AEVUM-led events from setup through show flow and wrap-up.",
  },
];

export const SERVICE_SEED = [
  {
    id: "svc-weddings",
    slug: "weddings",
    title: "Weddings",
    eyebrow: "Service 01",
    summary:
      "End-to-end planning, design and on-ground production for weddings, receptions and every ceremony in between.",
    description:
      "An Odia wedding carries its own rhythm — haldi, mehendi, rituals, the reception, the farewell — and each moment asks something different of the venue, the family and the production team. AEVUM Events & Productions brings those moving parts into one plan: a single design language, a clear timeline, and one team accountable for how the days feel.\n\nWe begin with your priorities, not a fixed package. Whether you need a full planning mandate or focused design and production support, every scope is written down, every partner is agreed with you, and every cost is placed in an itemised budget before work begins.",
    highlights: [
      "Venue shortlisting and site visits across Berhampur, Odisha and beyond",
      "Mandap, stage, entrance and reception décor direction",
      "Vendor coordination for photography, catering, florals, music and more",
      "Guest travel, stay and hospitality planning",
      "Detailed ceremony and reception timelines",
      "On-day production, vendor calls and contingency planning",
    ],
    process: [
      {
        title: "Discovery",
        text: "We understand your dates, guest count, family rituals, must-haves and budget range.",
      },
      {
        title: "Concept & proposal",
        text: "You receive a design direction, venue and vendor plan, and an itemised estimate.",
      },
      {
        title: "Bookings & detail",
        text: "Approved partners are reserved, timelines are drafted and decisions are logged in one place.",
      },
      {
        title: "Production & wrap-up",
        text: "Our team runs setup and show flow on the day, then closes the loop on reconciliation.",
      },
    ],
    faqs: [
      {
        question: "Can AEVUM manage only part of a wedding?",
        answer:
          "Yes. Scope can cover full planning, design and décor, or production-day coordination. The proposal states exactly what AEVUM owns and what remains with you.",
      },
      {
        question: "How far in advance should we begin?",
        answer:
          "Three to six months is a comfortable planning window for a full wedding, though shorter timelines can work when the scope is focused. Share your date and we will be straightforward about what is achievable.",
      },
    ],
  },
  {
    id: "svc-birthdays",
    slug: "birthdays",
    title: "Birthdays",
    eyebrow: "Service 02",
    summary:
      "Theme-led birthday planning and production for milestone parties, family gatherings and children's celebrations.",
    description:
      "A birthday should feel personal — recognisably about the person at the centre of it. AEVUM helps you shape a clear theme and palette, then carries it through décor, lighting, cake design, food and guest flow so the celebration feels like one considered experience rather than a collection of separate orders.\n\nWe plan for the practicalities as carefully as the visual details: venue access, setup windows, seating, entertainment cues and a hosting timeline that lets your family spend the evening together instead of managing it.",
    highlights: [
      "Theme, colour palette and décor concept development",
      "Venue selection and layout for the guest list",
      "Cake designer, caterer and entertainment coordination",
      "Custom invitation wording and guest communication guidance",
      "Games, speeches, cake-cutting and show-flow timeline",
      "Setup supervision and on-day coordination",
    ],
    process: [
      {
        title: "Brief & mood",
        text: "Tell us who the celebration is for, the guest count, preferred date and the feeling you want.",
      },
      {
        title: "Design & plan",
        text: "We propose a theme direction, vendor plan, timeline and itemised budget.",
      },
      {
        title: "Confirm & prep",
        text: "Approved elements are booked and a minute-by-minute run sheet is prepared.",
      },
      {
        title: "Celebrate",
        text: "We coordinate setup and the running order so hosts can stay present.",
      },
    ],
    faqs: [
      {
        question: "Do you plan children's birthdays as well as milestone birthdays?",
        answer:
          "Yes. The scale changes with guest count and venue, but the same process applies: clear theme, reliable partners and a calm host experience.",
      },
      {
        question: "Can you work with a venue we already booked?",
        answer:
          "Absolutely. We review the venue's rules, access timings and technical limitations before proposing décor and entertainment.",
      },
    ],
  },
  {
    id: "svc-anniversaries",
    slug: "anniversaries",
    title: "Anniversaries",
    eyebrow: "Service 03",
    summary:
      "Considered celebrations for milestone anniversaries, family reunions and renewal-of-vows gatherings.",
    description:
      "An anniversary celebration is a chance to gather the people who have shared the journey. AEVUM plans the occasion around that story — a refined palette, a warm guest experience, thoughtful food and music, and a timeline that makes room for the memories that matter.\n\nFrom an intimate dinner for close family to a milestone reception with a large guest list, we keep the design cohesive and the coordination discreet. Every vendor remains accountable through AEVUM, and every approved detail is documented in the final run sheet.",
    highlights: [
      "Concept and décor direction shaped around the couple or family",
      "Intimate dinner or larger reception planning",
      "Photography, film, floral and catering coordination",
      "Live or recorded music planning",
      "Guest hospitality and seating arrangements",
      "Cue-to-cue hosting schedule for speeches and special moments",
    ],
    process: [
      {
        title: "Share your story",
        text: "We learn about the milestone, guests, venue preferences and the atmosphere you have in mind.",
      },
      {
        title: "Shape the evening",
        text: "AEVUM proposes the design, partners and budget with clear inclusions.",
      },
      {
        title: "Coordinate details",
        text: "Bookings, timings, menu and guest arrangements are confirmed and documented.",
      },
      {
        title: "Host with ease",
        text: "We run the setup and schedule, with a single point of contact throughout.",
      },
    ],
    faqs: [
      {
        question: "Can AEVUM arrange a surprise anniversary gathering?",
        answer:
          "Yes, with careful planning around guest communication and venue logistics. We will agree confidentiality and contingency steps with the family before confirming anything.",
      },
      {
        question: "Can you handle a renewal of vows or vow-renewal ceremony?",
        answer:
          "Yes. We can coordinate the ceremony flow, décor, seating, music and hospitality as part of the larger celebration.",
      },
    ],
  },
  {
    id: "svc-private-parties",
    slug: "private-parties",
    title: "Private Parties",
    eyebrow: "Service 04",
    summary:
      "Private dinners, cocktail evenings, sundowners and festive gatherings produced with a refined, personal touch.",
    description:
      "Some of the best evenings are the ones held for a tight circle — a terrace dinner, a rooftop sundowner, a cocktail night or a festive party at home. AEVUM brings structure and polish to these private occasions without making them feel corporate or overproduced.\n\nWe consider the space as it is, then improve flow, lighting, comfort and sound. Our team coordinates catering, bar service where applicable, décor, music and staffing so the host can enjoy the gathering while AEVUM keeps the details moving.",
    highlights: [
      "Home, terrace, resort and restaurant venue planning",
      "Cocktail, dinner and sundowner format design",
      "Lighting, floral and table-top styling",
      "Catering and beverage service coordination",
      "Music, sound and entertainment management",
      "Guest list, entry and hospitality flow",
    ],
    process: [
      {
        title: "Occasion brief",
        text: "We discuss the guest profile, format, venue constraints and what a great evening looks like for you.",
      },
      {
        title: "Curation",
        text: "AEVUM proposes the atmosphere, menu direction, partners and cost plan.",
      },
      {
        title: "Production",
        text: "Vendors are scheduled, setup timelines confirmed and access details shared with the venue.",
      },
      {
        title: "Evening flow",
        text: "Our coordinator manages arrivals, service cues and wrap-up quietly in the background.",
      },
    ],
    faqs: [
      {
        question: "Can you organise a private party at a residence?",
        answer:
          "Yes. We assess access, power, washroom and noise considerations first, then design a setup that works respectfully within the space.",
      },
      {
        question: "Is alcohol service included?",
        answer:
          "AEVUM coordinates beverage partners where permitted by the venue and applicable law. Any licensed service remains subject to the partner's licensing and the host's approvals.",
      },
    ],
  },
  {
    id: "svc-proposals",
    slug: "proposals",
    title: "Proposals",
    eyebrow: "Service 05",
    summary:
      "Secret, thoughtfully staged proposal settings and celebration setups — from an intimate terrace moment to a room full of family.",
    description:
      "A proposal is a private story before it is an event. AEVUM works discreetly with the person planning the question to design a setting that feels authentic to the couple — not a generic template. We handle the logistics and timing so the moment stays unhurried and personal.\n\nThe scope can be as contained as a candlelit corner with florals and a musician, or a full surprise gathering with family and a filmed reveal. We confirm a plan, a backup plan and a clear arrival timeline, and on the day our team stays out of sight until the moment is ready.",
    highlights: [
      "Confidential planning and discreet vendor coordination",
      "Intimate or surprise proposal concept design",
      "Floral, candle, lighting and signage styling",
      "Live musician, playlist or curated sound setup",
      "Photography and videography coordination for the reveal",
      "Timeline, contingency and on-site coordination",
    ],
    process: [
      {
        title: "Private brief",
        text: "We speak confidentially about the couple, location options, date and the type of moment you imagine.",
      },
      {
        title: "Setting & plan",
        text: "AEVUM proposes the setup design, partners and a precise arrival and reveal timeline.",
      },
      {
        title: "Rehearsal of logistics",
        text: "Access, setup window, weather backup and vendor calls are confirmed in advance.",
      },
      {
        title: "The moment",
        text: "Our team sets up discreetly, cues the reveal and captures the celebration afterwards.",
      },
    ],
    faqs: [
      {
        question: "Can you keep the planning a secret from family and friends?",
        answer:
          "Yes. We agree communication boundaries upfront and keep all vendor coordination through AEVUM until the reveal is ready.",
      },
      {
        question: "What happens if the weather changes on the day?",
        answer:
          "Every outdoor proposal plan includes a covered backup option or an agreed reschedule window before the setup is confirmed.",
      },
    ],
  },
  {
    id: "svc-college-events",
    slug: "college-events",
    title: "College Events",
    eyebrow: "Service 06",
    summary:
      "Festivals, cultural nights, convocations and campus celebrations planned with student teams.",
    description:
      "College events have energy, ambition and a tight budget — and usually a passionate student team with exams in the middle of everything. AEVUM acts as the production and planning backbone: we translate the committee's ideas into a workable schedule, stage design, sound and lighting plan, and clear vendor responsibilities.\n\nWe respect the institution's approval processes and work alongside faculty and student coordinators rather than around them. Crowd movement, access control, event permissions and contingency planning are treated as core parts of the event, not afterthoughts.",
    highlights: [
      "Festival and cultural-night planning with student committees",
      "Stage, backstage and venue layout design",
      "Sound, lighting, LED and AV planning",
      "Artist hospitality and green-room coordination",
      "Crowd flow, entry and exit planning",
      "Permission checklist and campus authority coordination",
    ],
    process: [
      {
        title: "Committee briefing",
        text: "We meet the core team to understand the event calendar, approvals, audience size and budget.",
      },
      {
        title: "Event blueprint",
        text: "AEVUM provides a production plan, schedule, partner scope and cost structure.",
      },
      {
        title: "Build-up",
        text: "Technical requirements, vendors and campus permissions are tracked through a shared checklist.",
      },
      {
        title: "Festival days",
        text: "Our team runs stage flow, technical cues and backstage coordination with the organisers.",
      },
    ],
    faqs: [
      {
        question: "Can AEVUM work with a limited college budget?",
        answer:
          "Yes. We prioritise the essentials — clear sound, safe crowd flow, confident stage design — and present options for the committee to choose from.",
      },
      {
        question: "Does AEVUM handle campus permissions?",
        answer:
          "We prepare the technical and production details required for internal approvals and support the student team in submitting them to the college authorities. Final approval always rests with the institution.",
      },
    ],
  },
  {
    id: "svc-corporate-events",
    slug: "corporate-events",
    title: "Corporate Events",
    eyebrow: "Service 07",
    summary:
      "Launches, annual days, award nights, conferences and offsites produced with clarity and brand discipline.",
    description:
      "A corporate event has to do a job — introduce a product, align a team, recognise performance or host partners — while making the brand feel confident. AEVUM plans around that objective first, then brings design, staging, brand application, content and hospitality together into a single operational plan.\n\nWe work directly with your marketing, HR or leadership team, document approvals clearly, and run rehearsals where needed so speakers and presentations land on cue. Vendor partners remain coordinated through AEVUM, simplifying the process for your internal stakeholders.",
    highlights: [
      "Product launches, conferences, annual days and offsites",
      "Stage design, backdrop and brand environment application",
      "AV, projection, LED and presentation rehearsal management",
      "Registration, seating and guest hospitality flow",
      "Award evening formatting and show-flow production",
      "Run sheets, vendor calls and on-site production team",
    ],
    process: [
      {
        title: "Objectives & brief",
        text: "We align on the purpose, audience, brand guidelines, venue and budget.",
      },
      {
        title: "Production proposal",
        text: "AEVUM presents the event concept, technical plan, schedule and itemised budget.",
      },
      {
        title: "Build-up & rehearsal",
        text: "Content flow, branding, vendor schedules and speaker rehearsal are coordinated.",
      },
      {
        title: "Event delivery",
        text: "Our team runs the show and wraps up with a reconciliation and debrief.",
      },
    ],
    faqs: [
      {
        question: "Can you coordinate with our internal marketing team?",
        answer:
          "Yes. We work as an extension of your team, agreeing an approval process and single point of contact for proposals, branding and content.",
      },
      {
        question: "Do you support multi-city corporate events?",
        answer:
          "We can plan and produce events across India through vetted local partners. Scope, timelines and cost are clarified upfront for each city.",
      },
    ],
  },
  {
    id: "svc-concerts",
    slug: "concerts",
    title: "Concerts",
    eyebrow: "Service 08",
    summary:
      "Live music events and concerts supported by credible stage, sound, lighting and crowd-management planning.",
    description:
      "A live concert lives or dies on technical reliability and audience experience. AEVUM plans and produces the event environment around the performance — stage layout, audio coverage, lighting design, artist requirements, backstage hospitality and audience flow — so the show can run on time and at its best.\n\nWe coordinate with the venue, artist management and local authorities where required, and create clear documentation for setup, soundcheck and show call. Ticketing can be handled through the client's chosen platform; AEVUM focuses on producing the live experience around it.",
    highlights: [
      "Stage design, trussing and roof planning with technical partners",
      "Sound coverage design for the venue and audience size",
      "Stage and atmospheric lighting plan",
      "Artist liaison, stage management and hospitality coordination",
      "Crowd movement, barricading and emergency access planning",
      "Soundcheck and show-call scheduling",
    ],
    process: [
      {
        title: "Event scope",
        text: "We review the artist rider, venue, audience capacity, date and operational constraints.",
      },
      {
        title: "Technical plan",
        text: "Production partners, stage design, equipment scope and budget are finalised.",
      },
      {
        title: "Load-in & soundcheck",
        text: "Setup schedules, safety checks and soundcheck windows are coordinated with all parties.",
      },
      {
        title: "Show call",
        text: "AEVUM's team manages cues, stage changes and coordination from doors to wrap-up.",
      },
    ],
    faqs: [
      {
        question: "Do you sell concert tickets?",
        answer:
          "No. Ticketing stays on your chosen ticketing platform. AEVUM plans and produces the live event around the audience experience.",
      },
      {
        question: "Can AEVUM coordinate with artist management?",
        answer:
          "Yes. We collect technical and hospitality riders, share venue details and coordinate arrival, soundcheck and stage timings with the artist's team.",
      },
    ],
  },
  {
    id: "svc-live-productions",
    slug: "live-productions",
    title: "Live Productions",
    eyebrow: "Service 09",
    summary:
      "Technical production, stage design and show calling for ceremonies, launches, performances and live shows.",
    description:
      "Live production is the layer that turns a plan into a show. AEVUM designs the technical framework — stage, sound, lighting, screens and backstage flow — then calls the cues that keep speeches, performances and ceremonies aligned with the running order.\n\nWe prepare cue sheets, conduct technical rehearsals and keep a clear communication channel between the client, performers and technical crews. The result is a show that feels effortless to the audience and predictable for everyone operating behind the scenes.",
    highlights: [
      "Stage and set concept with technical drawings and setup plan",
      "Professional audio, lighting and screen-content planning",
      "Cue sheets and show-calling for live segments",
      "Technical rehearsals and soundcheck scheduling",
      "Backstage, artist and VIP movement coordination",
      "Contingency planning for power, weather and cue changes",
    ],
    process: [
      {
        title: "Production brief",
        text: "We map the show segments, performers, technical needs and venue constraints.",
      },
      {
        title: "Technical design",
        text: "Stage, rigging, sound, lighting and screen plans are agreed with partners.",
      },
      {
        title: "Rehearsal",
        text: "Cue sheets are finalised and a technical rehearsal is run before the live show.",
      },
      {
        title: "Show call",
        text: "Our production lead calls cues and coordinates the crew from start to finish.",
      },
    ],
    faqs: [
      {
        question: "Can AEVUM provide technical equipment directly?",
        answer:
          "AEVUM plans the production and coordinates verified technical partners. The proposal lists the equipment and partner clearly so costs and responsibilities are transparent.",
      },
      {
        question: "Do you run rehearsals before the event?",
        answer:
          "For any event with timed speeches, performances or complex cues, we recommend a technical rehearsal or soundcheck window and schedule it with the venue.",
      },
    ],
  },
];

export const PORTFOLIO_SEED = [
  {
    id: "pf-concept-ivory-reception",
    kind: "concept",
    title: "Ivory & Rose Gold Reception Concept",
    summary:
      "A calm, candlelit reception direction built around ivory drapery, rose-gold accents and one continuous floral line.",
    description:
      "A concept design study by AEVUM Events & Productions — not a completed event. The imagined reception uses soft ivory layers, rose-gold metal accents and a restrained floral line running from the entrance to the stage.\n\nNo client, venue, date or vendor collaboration is implied. The concept is published as a reference for the kind of design direction we can develop with a client.",
    imageUrls: [],
    conceptPalette: "Ivory #F7F3EA · Rose gold #B88778 · Warm charcoal #302B29",
    vendorId: null,
    isPublished: true,
    isFeatured: false,
  },
  {
    id: "pf-concept-coastal-dinner",
    kind: "concept",
    title: "Coastal Engagement Dinner Concept",
    summary:
      "An intimate outdoor dinner direction with sand-toned linen, salt-washed florals and warm festoon light.",
    description:
      "A concept design study by AEVUM Events & Productions — not a completed event. The imagined setting is a small coastal dinner with long tables, low floral arrangements and a warm string-light canopy after sunset.\n\nNo client, venue, date or vendor collaboration is implied. It illustrates an approach, not work delivered by AEVUM.",
    imageUrls: [],
    conceptPalette: "Sand #EADFD0 · Sea glass #B8C9C0 · Terracotta #B88778",
    vendorId: null,
    isPublished: true,
    isFeatured: false,
  },
  {
    id: "pf-concept-charcoal-gala",
    kind: "concept",
    title: "Charcoal & Brass Corporate Gala Concept",
    summary:
      "A formal award-night direction with a charcoal stage, slender brass lighting lines and a clean content backdrop.",
    description:
      "A concept design study by AEVUM Events & Productions — not a completed event. The imagined gala centres on a dark, elegant stage with brass-toned line lighting, crisp projection and a clear award flow.\n\nNo client, venue, date or vendor collaboration is implied. It is an original design exploration shared as a visual reference.",
    imageUrls: [],
    conceptPalette: "Charcoal #302B29 · Antique brass #B88778 · Warm ivory #F7F3EA",
    vendorId: null,
    isPublished: true,
    isFeatured: false,
  },
];

const clone = (value) => JSON.parse(JSON.stringify(value));

export function createSeedState() {
  const now = new Date().toISOString();
  return {
    meta: { version: 1, createdAt: now, updatedAt: now },
    content: { ...CONTENT_SEED },
    categories: CATEGORY_SEED.map((category, index) => ({
      ...clone(category),
      sortOrder: (index + 1) * 10,
      isCore: true,
      createdAt: now,
      updatedAt: now,
    })),
    vendors: [],
    services: SERVICE_SEED.map((service) => ({
      ...clone(service),
      isPublished: true,
      createdAt: now,
      updatedAt: now,
    })),
    packages: [],
    portfolio: PORTFOLIO_SEED.map((entry) => ({
      ...clone(entry),
      createdAt: now,
      updatedAt: now,
    })),
    enquiries: [],
  };
}
