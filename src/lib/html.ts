import "server-only";
import sanitizeHtml from "sanitize-html";

const SITE_HOSTS = ["ilkerinconsulting.com", "www.ilkerinconsulting.com"];

/**
 * Sanitises article HTML before rendering. Content is written by staff, but we
 * still allow only a small set of tags so a pasted snippet can never inject script.
 */
export function sanitizeArticleHtml(html: string) {
  return sanitizeHtml(html, {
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
