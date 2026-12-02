/**
 * Who the business is, for the structured data given to Google and AI search tools.
 * The name is the one the site header shows (Header in the CMS), so it changes with it.
 * ORG_ID is the identifier of the business's own entry, printed on the homepage by
 * site-header.njk; the team's Person entries and others point at it so search engines
 * know they're the same business.
 */
const fs = require("fs");
const path = require("path");
const links = require("../_data/links.js")();

const FALLBACK = "Kelly Marie Wellbeing";
const ORG_ID = links.site + "/#organization";

function businessName() {
  try {
    const header = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "content", "header.json"), "utf8")) || {};
    const name = [header.logoLine1, header.logoLine2].map((s) => (typeof s === "string" ? s.trim() : "")).filter(Boolean).join(" ");
    return name || FALLBACK;
  } catch {
    return FALLBACK;
  }
}

// A site path as a full address, which structured data needs; full addresses pass through.
const absolute = (src) => (!src ? "" : /^https?:\/\//.test(src) ? src : links.site + src);

module.exports = { businessName, ORG_ID, absolute, site: links.site };
