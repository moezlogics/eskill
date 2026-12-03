// Adds the SEO content to an EXISTING database (keeps everything else):
//   npm run seo-update            -> only fills SEO fields that are empty
//   npm run seo-update -- --force -> overwrites SEO fields with the latest copy
import mongoose from "mongoose";
import { PROGRAM_SEO, PAGE_SEO, PAGE_SEO_TEXT, EXTRA_POSTS } from "../src/lib/seo-content.js";

for (const f of [".env.local", ".env"]) { try { process.loadEnvFile(f); } catch {} }
const FORCE = process.argv.includes("--force");
const empty = (v) => v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length);

async function main() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI missing - add it to .env or .env.local");
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;

  // Programs
  let n = 0;
  for (const [slug, seo] of Object.entries(PROGRAM_SEO)) {
    const c = await db.collection("courses").findOne({ slug });
    if (!c) continue;
    const set = {};
    for (const k of ["focusKeyword", "keywords", "seoTitle", "seoDescription", "seoContent"]) if (FORCE || empty(c[k])) set[k] = seo[k];
    const have = new Set((c.faqs || []).map((f) => f.question));
    const add = (seo.faqs || []).filter(([q]) => !have.has(q)).map(([question, answer]) => ({ _id: new mongoose.Types.ObjectId(), question, answer }));
    if (add.length) set.faqs = [...(c.faqs || []), ...add];
    if (Object.keys(set).length) { await db.collection("courses").updateOne({ _id: c._id }, { $set: set }); n++; }
  }
  console.log(`[ok] SEO added to ${n} programs`);

  // Page SEO + SEO text blocks + location
  const s = (await db.collection("settings").findOne({ key: "site" })) || {};
  const set = {};
  for (const [k, v] of Object.entries({ ...PAGE_SEO, ...PAGE_SEO_TEXT, city: "Multan", region: "Punjab" })) if (v && (FORCE || empty(s[k]))) set[k] = v;
  if (FORCE || empty(s.areaServed)) set.areaServed = ["Pakistan"];
  if (Object.keys(set).length) await db.collection("settings").updateOne({ key: "site" }, { $set: set }, { upsert: true });
  console.log(`[ok] ${Object.keys(set).length} page SEO settings filled`);

  // Rename the old Multan-focused post if it exists
  const old = EXTRA_POSTS.find((x) => x.slug === "how-to-choose-a-digital-marketing-course");
  if (old) await db.collection("posts").updateOne({ slug: "digital-marketing-course-in-multan" }, { $set: { ...old, updatedAt: new Date() } });

  // New blog posts
  let p = 0;
  for (const post of EXTRA_POSTS) {
    if (await db.collection("posts").findOne({ slug: post.slug })) continue;
    const now = new Date();
    await db.collection("posts").insertOne({ ...post, author: "Skill School Team", published: true, createdAt: now, updatedAt: now, __v: 0 });
    p++;
  }
  console.log(`[ok] ${p} new blog posts added`);
}

main().catch((e) => { console.error("[error]", e.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
