/**
 * /llms.txt: a plain-text guide to the site for AI tools (see llmstxt.org), built from
 * the same CMS content as the pages each time the site is published, so it can't drift
 * out of step with them. Nothing here is written by hand: change the pages in the CMS
 * and this follows.
 *
 * Only pages that are in the main menu are listed (so a hidden page, or an unpublished
 * shop, isn't), and the FAQs are the Training & Coaching page's own.
 */
const clean = (value) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "");

class LlmsTxt {
  data() {
    return { permalink: "/llms.txt", eleventyExcludeFromCollections: true };
  }

  render({ content, pages, counsellingPage, shopPage, links, mainNav }) {
    const site = content.site || {};
    const descriptions = site.descriptions || {};
    const header = content.header || {};
    const name = [clean(header.logoLine1), clean(header.logoLine2)].filter(Boolean).join(" ") || "Kelly Marie Wellbeing";
    const url = (path) => links.site + path;
    const shown = new Set(mainNav.map((item) => item.id));
    const out = [];
    const line = (text = "") => out.push(text);
    const item = (label, href, note) => line(`- [${label}](${url(href)})${note ? `: ${clean(note)}` : ""}`);

    line(`# ${name}`);
    line();
    if (site.organisationDescription || site.description) line(`> ${clean(site.organisationDescription || site.description)}`);
    line();
    // Where the business is based and works: the homepage's location line.
    if (content.hero && content.hero.locationLine) {
      line(clean(content.hero.locationLine));
      line();
    }

    // ── Training & Coaching ──
    const training = pages["training-coaching"];
    if (training && shown.has("training-coaching")) {
      line(`## ${clean(training.heading) || "Training & Coaching"}`);
      line();
      item(clean(training.heading) || "Training & Coaching", "/training-coaching/", descriptions.trainingCoaching);
      line();
      if (training.intro) line(clean(training.intro));
      if (training.proofLine) line(clean(training.proofLine));
      if (training.locationLine) line(clean(training.locationLine));
      line();
      for (const card of training.cards || []) {
        if (card.title) line(`- ${clean(card.title)}: ${clean(card.description)}`);
      }
      if ((training.checklistItems || []).length) {
        line();
        line(`${clean(training.checklistTitle) || "Sessions can cover"}:`);
        for (const point of training.checklistItems) line(`- ${clean(point.text)}`);
      }
      const faqs = (training.faqs || []).filter((faq) => faq.question && faq.answer);
      if (faqs.length) {
        line();
        line(`### ${clean(training.faqsTitle) || "Common questions"}`);
        line();
        for (const faq of faqs) {
          line(`Q: ${clean(faq.question)}`);
          line(`A: ${clean(faq.answer)}`);
          line();
        }
        out.pop();
      }
      line();
      item(clean(content.calculator && content.calculator.heading) || "Cost calculator", links.calculator,
        content.calculator && content.calculator.shareDescription);
      line();
    }

    // ── Counselling ──
    if (shown.has("counselling")) {
      const hero = counsellingPage.hero || {};
      const services = counsellingPage.services || {};
      line("## Counselling");
      line();
      item("Counselling", "/counselling/", descriptions.counselling);
      line();
      if (hero.paragraph1) line(clean(hero.paragraph1));
      line();
      for (const card of services.cards || []) {
        if (card.title) line(`- ${clean(card.title)}: ${clean(card.description)}`);
      }
      line();
    }

    // ── Shop ──
    if (shown.has("shop") && shopPage.published) {
      line(`## ${clean(shopPage.heading) || "Shop"}`);
      line();
      item(clean(shopPage.heading) || "Shop", "/shop/", descriptions.shop);
      line();
      for (const range of shopPage.rangeItems || []) line(`- ${clean(range.text)}`);
      const packs = shopPage.pricing.packs || [];
      if (packs.length) {
        line();
        for (const pack of packs) line(`- ${pack.name} pack: ${pack.price}, ${clean(pack.setsText)} (${clean(pack.detailText)})`);
        if (shopPage.pricing.footnote) line(clean(shopPage.pricing.footnote));
      }
      line();
    }

    // ── Podcast ──
    const podcast = pages.podcast;
    if (podcast && shown.has("podcast")) {
      line(`## ${clean(podcast.heading) || "Podcast"}`);
      line();
      item(clean(podcast.heading) || "Podcast", "/podcast/", descriptions.podcast);
      for (const link of podcast.links || []) {
        if (link.label && /^https:\/\//.test(link.href)) line(`- [${clean(link.label)}](${link.href})`);
      }
      line();
    }

    // ── Team and contact ──
    const team = pages["meet-the-team"];
    if (team && shown.has("meet-the-team")) {
      line("## Team");
      line();
      item(clean(team.heading) || "Meet the Team", "/meet-the-team/", descriptions.meetTheTeam);
      for (const person of team.people || []) {
        const about = [clean(person.role), clean(person.credentials)].filter(Boolean).join(", ");
        line(`- ${clean(person.name)}${about ? `: ${about}` : ""}`);
      }
      line();
    }

    line("## Contact");
    line();
    if (shown.has("contact")) item("Contact", links.contact, descriptions.contact);
    if (content.contact && content.contact.email) line(`- Email: ${clean(content.contact.email)}`);
    line();

    return out.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
  }
}

module.exports = LlmsTxt;
