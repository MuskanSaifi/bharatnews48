import sanitizeHtml, { type Tag } from "sanitize-html";

const ALLOWED = sanitizeHtml.defaults.allowedTags.concat([
  "img",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "iframe",
  "figure",
  "figcaption",
  "u",
  "s",
  "span",
  "video",
]);

export function sanitizeArticle(html: string) {
  return sanitizeHtml(html || "", {
    allowedTags: ALLOWED,
    allowedAttributes: {
      a: ["href", "target", "rel", "title"],
      img: ["src", "alt", "title"],
      iframe: ["src", "title", "allow", "allowfullscreen"],
      video: ["src", "controls", "poster"],
      span: ["class"],
    },
    allowedIframeHostnames: ["www.youtube.com", "www.youtube-nocookie.com"],
    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs): Tag => {
        const href = attribs.href || "";
        if (!href || href.trim().toLowerCase().startsWith("javascript:")) {
          return { tagName: "span", attribs: {} };
        }
        return {
          tagName,
          attribs: { href, rel: "noopener noreferrer", target: href.startsWith("/") ? "_self" : "_blank" },
        };
      },
      img: (tagName, attribs): Tag => {
        const src = attribs.src || "";
        const safe = src.startsWith("/uploads/") || src.startsWith("https://") || src.startsWith("http://localhost");
        if (!safe) return { tagName: "span", attribs: {} };
        return { tagName, attribs: { src, alt: attribs.alt || "", title: attribs.title || "" } };
      },
      video: (tagName, attribs): Tag => {
        const src = attribs.src || "";
        const safe = src.startsWith("/uploads/") || src.startsWith("https://") || src.startsWith("http://localhost");
        if (!safe) return { tagName: "span", attribs: {} };
        return { tagName, attribs: { src, controls: "controls", poster: attribs.poster || "" } };
      },
    },
  });
}
