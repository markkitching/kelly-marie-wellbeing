const fs = require("fs");
const path = require("path");
const shopPage = require("./shopPage.js");

const FILE = path.join(__dirname, "..", "content", "terms.json");
const CONTENT = path.join(__dirname, "..", "content");

// The Terms of Sale page (src/terms.njk), from "Terms of sale" in the CMS. Each section's
// text is plain writing with three small extras, so the editor never types HTML:
//   - a blank line starts a new paragraph, a single line break is a line break
//   - [words](/address) is a link
//   - {business}, {address}, {email} and {whatHelps} are filled in from elsewhere
//     (Header, Page: Shop and Contact page), so they can't drift out of step.
// Read fresh each time, so `eleventy --serve` picks up edits.
const read = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) || {};
  } catch {
    console.warn(`[content] ${path.basename(file)} is empty or invalid`);
    return {};
  }
};
const clean = (value) => (typeof value === "string" ? value.trim() : "");
const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Only site addresses, web links and email links become links; anything else is left as
// the words the editor typed.
const SAFE_LINK = /^(\/|https:\/\/|mailto:)/;

function render(text, values) {
  const paragraphs = clean(text).split(/\r?\n\s*\r?\n/).map((p) => p.trim()).filter(Boolean);
  return paragraphs.map((p) => {
    let html = escapeHtml(p)
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (all, label, href) => {
        const url = href.replace(/&amp;/g, "&");
        return SAFE_LINK.test(url) ? `<a href="${escapeHtml(url)}">${label}</a>` : all;
      })
      .replace(/\{(\w+)\}/g, (all, key) => (key in values ? values[key] : all))
      .replace(/\r?\n/g, "<br />\n");
    return html;
  });
}

module.exports = () => {
  const raw = read(FILE);
  const header = read(path.join(CONTENT, "header.json"));
  const contact = read(path.join(CONTENT, "contact.json"));
  const shop = shopPage();
  const email = clean(contact.email);
  // Already HTML: the values the editor's text can ask for.
  const values = {
    business: escapeHtml([clean(header.logoLine1), clean(header.logoLine2)].filter(Boolean).join(" ")),
    address: shop.address ? escapeHtml(shop.address) : "<strong>[business address to be added]</strong>",
    email: email ? `<a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>` : "",
    whatHelps: escapeHtml(shop.series.quickTips || "What Helps"),
  };
  return {
    heading: clean(raw.heading) || "Terms of Sale",
    lastUpdated: clean(raw.lastUpdated),
    intro: render(raw.intro, values),
    sections: (Array.isArray(raw.sections) ? raw.sections : [])
      .filter((s) => s && (clean(s.heading) || clean(s.text)))
      .map((s) => ({ heading: clean(s.heading), paragraphs: render(s.text, values) })),
  };
};
