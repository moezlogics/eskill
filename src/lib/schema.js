// schema.org structured data builders (JSON-LD). All values come from Settings / DB.
const base = (s) => (s.siteUrl || process.env.SITE_URL || "").replace(/\/$/, "");
const abs = (s, p) => (!p ? undefined : /^https?:/.test(p) ? p : base(s) + p);
const strip = (t = "") => String(t).replace(/[#*_`>-]/g, "").replace(/\s+/g, " ").trim();
const clean = (o) => JSON.parse(JSON.stringify(o)); // drop undefined

export const orgId = (s) => `${base(s)}/#organization`;

export function organization(s) {
  const sameAs = [s.facebook, s.instagram, s.youtube, s.linkedin, s.tiktok].filter(Boolean);
  return clean({
    "@context": "https://schema.org",
    "@type": ["EducationalOrganization", "LocalBusiness"],
    "@id": orgId(s),
    name: s.siteName,
    description: s.seoDescription || s.tagline,
    url: base(s) || undefined,
    logo: abs(s, s.logo || s.favicon),
    image: abs(s, s.ogImage || s.campusImage || s.logo),
    telephone: s.phone || undefined,
    email: s.email || undefined,
    address: { "@type": "PostalAddress", streetAddress: s.address || undefined, addressLocality: s.city || undefined, addressRegion: s.region || undefined, addressCountry: "PK" },
    areaServed: (s.areaServed || []).map((a) => (a === "Pakistan" ? { "@type": "Country", name: a } : { "@type": "City", name: a })),
    knowsLanguage: ["en", "ur"],
    openingHours: s.campusHours || undefined,
    sameAs: sameAs.length ? sameAs : undefined,
  });
}

export function website(s) {
  return clean({
    "@context": "https://schema.org", "@type": "WebSite", "@id": `${base(s)}/#website`,
    name: s.siteName, url: base(s) || undefined, inLanguage: "en-PK", publisher: { "@id": orgId(s) },
    potentialAction: base(s) ? { "@type": "SearchAction", target: `${base(s)}/courses?q={search_term_string}`, "query-input": "required name=search_term_string" } : undefined,
  });
}

export function breadcrumbs(s, items) {
  return clean({
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"], ...items].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(s, path) })),
  });
}

export function faqPage(faqs = []) {
  const list = faqs.filter((f) => f.question && f.answer);
  if (!list.length) return null;
  return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: list.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) };
}

export function course(s, c) {
  const place = { "@type": "Place", name: s.siteName, address: { "@type": "PostalAddress", streetAddress: s.address || undefined, addressLocality: s.city || undefined, addressCountry: "PK" } };
  return clean({
    "@context": "https://schema.org", "@type": "Course",
    name: c.title, description: c.seoDescription || c.subtitle || strip(c.intro),
    url: abs(s, `/courses/${c.slug}`), image: abs(s, c.ogImage || c.thumbnail || s.ogImage),
    provider: { "@type": "EducationalOrganization", "@id": orgId(s), name: s.siteName, url: base(s) || undefined },
    inLanguage: ["en", "ur"], educationalLevel: c.level, timeRequired: c.duration,
    teaches: c.outcomes?.length ? c.outcomes : undefined,
    coursePrerequisites: c.requirements?.length ? c.requirements : undefined,
    keywords: [c.focusKeyword, ...(c.keywords || [])].filter(Boolean).join(", ") || undefined,
    hasCourseInstance: (c.batches || []).filter((b) => b.startDate).map((b) => ({
      "@type": "CourseInstance", courseMode: "Onsite", startDate: String(b.startDate).slice(0, 10),
      courseSchedule: b.days ? { "@type": "Schedule", repeatFrequency: "P1W", description: [b.days, b.timing].filter(Boolean).join(", ") } : undefined,
      location: place,
    })),
  });
}

export function courseList(s, courses) {
  return { "@context": "https://schema.org", "@type": "ItemList", itemListElement: courses.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: abs(s, `/courses/${c.slug}`), name: c.title })) };
}

export function article(s, p) {
  return clean({
    "@context": "https://schema.org", "@type": "BlogPosting",
    headline: p.seoTitle || p.title, description: p.seoDescription || p.excerpt,
    image: abs(s, p.ogImage || p.cover || s.ogImage), datePublished: p.createdAt, dateModified: p.updatedAt,
    author: { "@type": "Organization", name: p.author || s.siteName }, publisher: { "@id": orgId(s) },
    mainEntityOfPage: abs(s, `/blog/${p.slug}`), keywords: (p.tags || []).join(", ") || undefined,
  });
}

export function event(s, e) {
  return clean({
    "@context": "https://schema.org", "@type": "EducationEvent",
    name: e.title, description: e.description, startDate: e.date ? String(e.date).slice(0, 10) : undefined,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode", eventStatus: "https://schema.org/EventScheduled",
    isAccessibleForFree: !!e.isFree, image: abs(s, e.image || s.ogImage),
    location: { "@type": "Place", name: s.siteName, address: { "@type": "PostalAddress", streetAddress: s.address || undefined, addressLocality: s.city || undefined, addressCountry: "PK" } },
    organizer: { "@id": orgId(s) },
  });
}

export function webPage(s, type, name, path, description) {
  return clean({ "@context": "https://schema.org", "@type": type, name, url: abs(s, path), description, isPartOf: { "@id": `${base(s)}/#website` } });
}
