import "server-only";
import sanitizeHtml from "sanitize-html";

const SITE_HOSTS = ["ilkerinconsulting.com", "www.ilkerinconsulting.com"];

/**
 * Sanitises article HTML before rendering. Content is written by staff, but we
 * still allow only a small set of tags so a pasted snippet can never inject script.
 */
export function sanitizeArticleHtml(html: string) {
  return normalizeHeadings(sanitizeHtml(html, {
    allowedTags: [
      "p", "h2", "h3", "h4", "strong", "em", "u", "s", "ul", "ol", "li", "a", "blockquote",
      "br", "hr", "img", "figure", "figcaption", "table", "thead", "tbody", "tr", "th", "td", "code", "pre",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "width", "height", "loading"],
      ol: ["start"],
      th: ["colspan", "rowspan", "scope"],
      td: ["colspan", "rowspan"],
    },
    allowedSchemes: ["https", "http", "mailto", "tel"],
    allowedSchemesByTag: { img: ["https"] },
    transformTags: {
      h1: "h2",
      b: "strong",
      i: "em",
      a: (tagName, attribs) => {
        const href = attribs.href ?? "";
        let external = false;
        try {
          const u = new URL(href, "https://ilkerinconsulting.com");
          external = /^https?:$/.test(u.protocol) && !SITE_HOSTS.includes(u.hostname);
        } catch {
          // relative or malformed: treat as internal
        }
        const out: sanitizeHtml.Attributes = external
          ? { href, target: "_blank", rel: "noopener noreferrer" }
          : { href };
        return { tagName, attribs: out };
      },
      img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: "lazy" } }),
    },
  }));
}

/**
 * Article bodies sit under the page's H1, so headings must start at H2 and
 * never skip a level (H2 → H4 confuses screen-reader navigation). Levels are
 * lowered where needed: an H4 straight after an H2 becomes an H3.
 * Runs on sanitised HTML, so tags are well-formed and attribute-free.
 */
function normalizeHeadings(html: string) {
  let previous = 1; // the page H1
  const open: number[] = [];
  return html.replace(/<(\/?)h([2-4])>/g, (_tag, closing: string, level: string) => {
    if (closing) return `</h${open.pop() ?? level}>`;
    const fixed = Math.min(Number(level), previous + 1);
    previous = fixed;
    open.push(fixed);
    return `<h${fixed}>`;
  });
}

/** Plain-text word count of an HTML string. */
export function wordCount(html: string) {
  return html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
}

/** Minutes to read at ~220 words per minute (minimum 1). */
export function readingMinutes(html: string) {
  return Math.max(1, Math.round(wordCount(html) / 220));
}
