const content = require("./content.js");
const links = require("./links.js")();
const pages = require("./pages.js");

// Who the business is, as structured data for Google and AI search tools, printed on
// the homepage by site-header.njk. Everything comes from the CMS:
//   name, logo        Header
//   sameAs            Footer's social links
//   email             Contact page
//   description, location (town and region, no street address), areas served and the
//   online training note   Page settings
// The Person entries on Meet the Team point at this entry's @id (src/lib/business.js).
const clean = (value) => (typeof value === "string" ? value.trim() : "");
const AREA_TYPES = new Set(["City", "AdministrativeArea", "Country"]);

module.exports = () => {
  const c = content();
  const site = c.site || {};
  const header = c.header || {};
  const footer = c.footer || {};
  const location = site.location || {};
  const training = pages()["training-coaching"] || {};

  const areaServed = (Array.isArray(site.areaServed) ? site.areaServed : [])
    .filter((area) => area && clean(area.name))
    .map((area) => ({ "@type": AREA_TYPES.has(area.type) ? area.type : "Place", name: clean(area.name) }));

  const address = {
    "@type": "PostalAddress",
    ...(clean(location.city) && { addressLocality: clean(location.city) }),
    ...(clean(location.region) && { addressRegion: clean(location.region) }),
    ...(clean(location.country) && { addressCountry: clean(location.country) }),
  };

  // Training is offered online as well as in the places above.
  const onlineNote = clean(site.onlineNote);
  const trainingUrl = links.site + "/training-coaching/";
  const offer = onlineNote && {
    "@type": "Offer",
    itemOffered: {
      "@type": "Service",
      name: clean(training.heading) || "Training & Coaching",
      url: trainingUrl,
      ...(areaServed.length && { areaServed }),
      availableChannel: { "@type": "ServiceChannel", name: "Online", description: onlineNote, serviceUrl: trainingUrl },
    },
  };

  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": links.site + "/#organization",
    name: [clean(header.logoLine1), clean(header.logoLine2)].filter(Boolean).join(" "),
    url: links.site + "/",
    logo: links.site + (clean(header.logoImage) || "/images/share-image.jpg"),
    image: links.site + "/images/share-image.jpg",
    email: clean((c.contact || {}).email),
    description: clean(site.organisationDescription) || clean(site.description),
    sameAs: (footer.socialLinks || []).map((link) => clean(link && link.href)).filter(Boolean),
    ...(Object.keys(address).length > 1 && { address }),
    ...(areaServed.length && { areaServed }),
    ...(offer && { makesOffer: offer }),
  };
};
