// One-off import of the WordPress articles into Supabase (safe to re-run: upserts by slug).
//
// Usage (PowerShell):
//   $env:SUPABASE_URL="https://<ref>.supabase.co"; $env:SUPABASE_SECRET_KEY="sb_secret_..."; node scripts/import-wordpress.mjs
// The secret key bypasses RLS; never commit it.
import { createClient } from "@supabase/supabase-js";
import sanitizeHtml from "sanitize-html";
import sharp from "sharp";

const WP = process.env.WP_BASE ?? "https://ilkerinconsulting.com";
const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("Set SUPABASE_URL and SUPABASE_SECRET_KEY");

const supabase = createClient(url, key, { auth: { persistSession: false } });

// Fixes agreed in the plan (milestone M8): slug typo, and re-filing the data article.
const SLUG_FIXES = { "pricing-for-digital-financila-products": "pricing-for-digital-financial-products" };
const CATEGORY_OVERRIDES = { "data-compliance-and-governance": ["technology-and-data", "tax-and-compliance"] };

const decode = (s) =>
  s
    .replace(/&#8217;|&rsquo;/g, "’")
    .replace(/&#8216;|&lsquo;/g, "‘")
    .replace(/&#8220;|&ldquo;/g, "“")
    .replace(/&#8221;|&rdquo;/g, "”")
    .replace(/&#8211;|&ndash;/g, "–")
    .replace(/&#8212;|&mdash;/g, "—")
    .replace(/&#8230;|&hellip;/g, "…")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");

const sanitize = (html) =>
  sanitizeHtml(html, {
    allowedTags: ["p", "h2", "h3", "h4", "strong", "em", "ul", "ol", "li", "a", "blockquote", "br"],
    allowedAttributes: { a: ["href"], ol: ["start"] },
    allowedSchemes: ["https", "http", "mailto"],
    transformTags: { b: "strong", i: "em", h1: "h2" },
    exclusiveFilter: (frame) => frame.tag === "p" && !frame.text.trim(),
  });

/** Some WordPress posts fake structure with bold paragraphs and "•" lines; make it real. */
function restructure(html) {
  let s = html
    .replace(/<p>\s*(<br\s*\/?>\s*)+/g, "<p>") // stray leading line breaks
    .replace(/(\s*<br\s*\/?>)+\s*<\/p>/g, "</p>")
    // "<p><strong>Heading</strong></p>" -> <h2>
    .replace(/<p>\s*<strong>([^<]{3,120})<\/strong>\s*:?\s*<\/p>/g, (_, t) =>
      /^\d+\.\s/.test(t) ? `<h3>${t.replace(/^\d+\.\s*/, "")}</h3>` : `<h2>${t}</h2>`,
    )
    // "<p>1. <strong>Sub-heading</strong></p>" -> <h3>
    .replace(/<p>\s*\d+\.\s*<strong>([^<]{3,120})<\/strong>\s*:?\s*<\/p>/g, "<h3>$1</h3>")
    // One-item numbered list used as a heading: "<ol start=2><li><strong>VAT</strong></li></ol>" -> <h3>
    .replace(/<ol(?:\s+start="\d+")?>\s*<li>\s*<strong>([^<]{3,120})<\/strong>\s*<\/li>\s*<\/ol>/g, "<h3>$1</h3>")
    // One-item bullet list used as a sub-heading: "<ul><li>Standard Rate</li></ul>" -> <h4>
    .replace(/<ul>\s*<li>\s*([^<.]{2,80})\s*<\/li>\s*<\/ul>/g, "<h4>$1</h4>");
  // Consecutive "<p>• ...</p>" -> one <ul>
  s = s.replace(/(?:<p>\s*[•·▪-]\s*[\s\S]*?<\/p>\s*)+/g, (block) => {
    const items = [...block.matchAll(/<p>\s*[•·▪-]\s*([\s\S]*?)<\/p>/g)].map((m) => `<li>${m[1].trim()}</li>`);
    return `<ul>${items.join("")}</ul>`;
  });
  return s;
}

/** Brand name agreed in M0: always "Ilkerin Consulting". */
const fixBrand = (s) => s.replace(/ILKERIN Consult(?:ants|ing)/g, "Ilkerin Consulting").replace(/ILKERIN/g, "Ilkerin");

const cleanBody = (html) => fixBrand(restructure(sanitize(html))).replace(/\n{2,}/g, "\n").trim();

async function uploadCover(slug, sourceUrl) {
  const res = await fetch(sourceUrl);
  if (!res.ok) throw new Error(`download failed ${res.status} ${sourceUrl}`);
  const webp = await sharp(Buffer.from(await res.arrayBuffer()))
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();
  const path = `insights/${slug}.webp`;
  const { error } = await supabase.storage.from("media").upload(path, webp, { contentType: "image/webp", upsert: true });
  if (error) throw error;
  return supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
}

const [posts, wpCats] = await Promise.all([
  fetch(`${WP}/wp-json/wp/v2/posts?per_page=100&_embed=1`).then((r) => r.json()),
  fetch(`${WP}/wp-json/wp/v2/categories?per_page=100`).then((r) => r.json()),
]);
const wpCatSlug = Object.fromEntries(wpCats.map((c) => [c.id, c.slug]));

const { data: cats, error: catErr } = await supabase.from("categories").select("id, slug");
if (catErr) throw catErr;
const catId = Object.fromEntries(cats.map((c) => [c.slug, c.id]));

for (const p of posts) {
  const slug = SLUG_FIXES[p.slug] ?? p.slug;
  const title = decode(p.title.rendered);
  const excerpt = decode(p.excerpt.rendered.replace(/<[^>]+>/g, "").replace(/\s*\[…\]|\s*\[&hellip;\]/g, "").trim());
  const shortExcerpt = excerpt.length > 300 ? `${excerpt.slice(0, 297).replace(/\s+\S*$/, "")}…` : excerpt;
  const media = p._embedded?.["wp:featuredmedia"]?.[0];
  const cover = media?.source_url ? await uploadCover(slug, media.source_url) : null;

  const row = {
    slug,
    title,
    excerpt: shortExcerpt,
    body_html: cleanBody(decode(p.content.rendered)),
    cover_image_url: cover,
    cover_image_alt: media?.alt_text ? decode(media.alt_text) : title,
    status: "published",
    published_at: `${p.date_gmt}Z`,
    seo_title: title.length <= 60 ? title : null,
    seo_description: shortExcerpt.length <= 160 ? shortExcerpt : `${shortExcerpt.slice(0, 157).replace(/\s+\S*$/, "")}…`,
  };

  const { data: saved, error } = await supabase.from("posts").upsert(row, { onConflict: "slug" }).select("id").single();
  if (error) throw error;

  const catSlugs = CATEGORY_OVERRIDES[slug] ?? p.categories.map((id) => wpCatSlug[id]).filter((s) => s && s !== "uncategorized");
  await supabase.from("post_categories").delete().eq("post_id", saved.id);
  const links = catSlugs.filter((s) => catId[s]).map((s) => ({ post_id: saved.id, category_id: catId[s] }));
  if (links.length) {
    const { error: linkErr } = await supabase.from("post_categories").insert(links);
    if (linkErr) throw linkErr;
  }

  console.log(`✓ ${slug} | ${row.body_html.length} chars | cover: ${cover ? "uploaded" : "none"} | categories: ${catSlugs.join(", ")}`);
}
