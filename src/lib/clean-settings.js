// Accept whatever admins paste (full tags, snippets, URLs) and keep only the value the site needs.
const str = (v) => (typeof v === "string" ? v.trim() : v);

export function verificationCode(v = "") {
  const s = String(v).trim();
  return (s.match(/content=["']([^"']+)["']/i)?.[1] || s.replace(/^google-site-verification[=:]\s*/i, "")).trim().replace(/["'<>\s]/g, "");
}
export const ga4Code = (v = "") => (String(v).match(/G-[A-Z0-9]{4,}/i)?.[0] || "").toUpperCase();
export const mapSrc = (v = "") => { const s = String(v).trim(); return s.match(/src=["']([^"']+)["']/i)?.[1] || s; };
export function siteUrl(v = "") {
  let s = String(v).trim().replace(/\/+$/, "");
  if (s && !/^https?:\/\//i.test(s)) s = `https://${s}`;
  return s;
}

export function cleanSettings(data) {
  for (const [k, v] of Object.entries(data)) data[k] = str(v);
  if ("googleVerification" in data) data.googleVerification = verificationCode(data.googleVerification);
  if ("ga4Id" in data) data.ga4Id = ga4Code(data.ga4Id);
  if ("mapEmbed" in data) data.mapEmbed = mapSrc(data.mapEmbed);
  if ("siteUrl" in data) data.siteUrl = siteUrl(data.siteUrl);
  if ("whatsapp" in data) data.whatsapp = String(data.whatsapp || "").replace(/\D/g, "");
  return data;
}
