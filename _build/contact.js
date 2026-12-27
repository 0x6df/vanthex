/* Contact details, contact form, social links and privacy link.
   Everything comes from `contact` in _build/site.config.js. An empty value is simply not shown, so the site
   never publishes a sample phone number, a dead link or a form that goes nowhere.
   build.js writes these blocks into index.html between the <!--NAME-START--> / <!--NAME-END--> markers. */
const { contact: C } = require("./site.config.js");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const icon = (id, size) => `<svg width="${size}" height="${size}"><use href="#${id}"/></svg>`;

if (C.formEndpoint && !(C.privacyUrl.en && C.privacyUrl.tr))
  throw new Error("site.config.js: the contact form collects personal data, so formEndpoint needs privacyUrl (en and tr) too");

const mail = size => C.email ? `<a href="mailto:${esc(C.email)}">${icon("i-mail", size)}<span>${esc(C.email)}</span></a>` : "";
const phone = size => C.phone ? `<a href="tel:${esc(C.phone.replace(/[^+\d]/g, ""))}">${icon("i-phone", size)}<span>${esc(C.phone)}</span></a>` : "";
const place = size => `<span>${icon("i-pin", size)}<span data-i18n="ct.addr">Istanbul, Türkiye</span></span>`;
const reachable = !!(C.email || C.phone || C.formEndpoint);
const lines = list => list.filter(Boolean).join("\n          ");

const SOCIAL = [["linkedin", "LinkedIn", "i-in", 15], ["x", "X", "i-x", 14], ["youtube", "YouTube", "i-yt", 16]];
const social = () => {
  const links = SOCIAL.filter(([k]) => C.social[k])
    .map(([k, name, id, size]) => `<a href="${esc(C.social[k])}" aria-label="${name}" rel="noopener">${icon(id, size)}</a>`);
  return links.length ? `<div class="social">${links.join("")}</div>` : "";
};
const privacy = () => `<a href="${esc(C.privacyUrl.en)}" data-href-tr="${esc(C.privacyUrl.tr)}" data-i18n="ft.privacy">Privacy Notice (KVKK)</a>`;

const catalogue = `<a class="dl-card" href="downloads/Vanthex_Service-Catalogue_EN.pdf" data-href-en="downloads/Vanthex_Service-Catalogue_EN.pdf" data-href-tr="downloads/Vanthex_Hizmet-Katalogu_TR.pdf" download>
          <span class="dl-ic">${icon("i-doc", 26)}<b>PDF</b></span>
          <span class="dl-txt"><strong data-i18n="dl.title">Service Catalogue</strong></span>
          <span class="dl-go">${icon("i-download", 18)}<span data-i18n="dl.cat">Download</span></span>
        </a>`;

const OPTIONS = [["int", "Internal Network Penetration Test"], ["ext", "External Network Penetration Test"], ["web", "Web Application Penetration Test"],
  ["mob", "Mobile Application Penetration Test"], ["api", "API Security Test"], ["cld", "Cloud Security Assessment"], ["wif", "Wireless Network Penetration Test"],
  ["dos", "DoS / DDoS Resilience Test"], ["se", "Social Engineering / Phishing"], ["aw", "Security Awareness Training"],
  ["comp", "Compliance-driven testing (PCI, BDDK, ISO…)"], ["other", "Not sure yet"]];
const form = () => `<form id="contactForm" action="${esc(C.formEndpoint)}" method="post" novalidate>
        <div class="row2">
          <label><span data-i18n="f.name">Full name</span><input name="name" required autocomplete="name"></label>
          <label><span data-i18n="f.company">Company</span><input name="company" autocomplete="organization"></label>
        </div>
        <div class="row2">
          <label><span data-i18n="f.email">Work email</span><input name="email" type="email" required autocomplete="email"></label>
          <label><span data-i18n="f.phone">Phone</span><input name="phone" type="tel" autocomplete="tel"></label>
        </div>
        <label><span data-i18n="f.service">Service of interest</span>
          <select name="service">
            ${OPTIONS.map(([k, en]) => `<option data-i18n="opt.${k}">${en}</option>`).join("\n            ")}
          </select>
        </label>
        <label><span data-i18n="f.msg">Tell us about your project</span><textarea name="message"></textarea></label>
        <label class="consent"><input type="checkbox" required><span data-i18n="f.consent">I have read the privacy notice (KVKK / GDPR) and agree that my information will be processed to respond to my request.</span></label>
        <p class="consent-link">${privacy()}</p>
        <button class="btn btn-primary" type="submit" style="justify-self:start"><span data-i18n="f.send">Send request</span>${icon("i-arrow", 18)}</button>
        <p class="form-note" id="formNote" role="status"></p>
      </form>`;

const contactSection = () => `<div>
        <div class="kicker" data-i18n="ct.kicker">Contact</div>
        <h2 data-i18n="ct.title">Let's talk about your security</h2>
        ${reachable
    ? `<p class="ct-lead" data-i18n="ct.lead">Tell us about your environment and we'll get back to you within one business day with a tailored proposal.</p>`
    : `<p class="ct-lead"><span data-i18n="ct.soon">Our contact details will be published here soon.</span> <span data-i18n="ct.soon2">Until then, our service catalogue explains the scope, method and deliverables of every service.</span></p>`}
        <div class="office">
          <h3 data-i18n="ct.office">Istanbul office</h3>
          ${lines([place(20), phone(20), mail(20)])}
        </div>
      </div>
      <div>${C.formEndpoint ? form() : catalogue}</div>`;

const BLOCKS = {
  UTIL: () => lines([mail(14), phone(14)]) || place(14),
  "SOCIAL-TOP": social,
  "SOCIAL-FOOT": social,
  CONTACT: contactSection,
  PRIVACY: () => C.privacyUrl.en && C.privacyUrl.tr ? `<li>${privacy()}</li>` : "",
};

// index.html with every contact block refreshed
function fill(html) {
  for (const [name, make] of Object.entries(BLOCKS)) {
    const a = `<!--${name}-START-->`, b = `<!--${name}-END-->`, i = html.indexOf(a), j = html.indexOf(b);
    if (i < 0 || j < i) throw new Error("index.html: marker missing: " + name);
    html = html.slice(0, i + a.length) + make() + html.slice(j);
  }
  return html;
}

// Vulnerability-disclosure address (RFC 9116). Browsers and scanners look for it at the root of a domain,
// so it only takes effect once the site runs on its own domain.
const securityTxt = base => C.email
  ? `Contact: mailto:${C.email}\nExpires: ${new Date(Date.now() + 365 * 864e5).toISOString().slice(0, 10)}T00:00:00Z\nPreferred-Languages: tr, en\nCanonical: ${base}.well-known/security.txt\n` : "";

module.exports = { fill, securityTxt };
