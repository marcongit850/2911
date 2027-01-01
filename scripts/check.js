import { existsSync, readFileSync } from "node:fs";

const copyFiles = [
  "index.html",
  "404.html",
  "README.md",
  "ARCHITECTURE.md",
  "styles.css",
  "robots.txt",
  "_headers",
  "wrangler.jsonc",
  "contact.js",
  "site.js",
  "worker.js",
  "sitemap.xml",
];

const dash = /[\u2013\u2014]|&mdash;|&ndash;|&#8211;|&#8212;|&#x2013;|&#x2014;/i;

function fail(message) {
  console.error(message);
  process.exit(1);
}

for (const file of copyFiles) {
  if (!existsSync(file)) fail(`Missing ${file}`);
  const text = readFileSync(file, "utf8");
  if (dash.test(text)) fail(`${file} contains an en dash or em dash`);
}

const html = readFileSync("index.html", "utf8");
const missing = readFileSync("404.html", "utf8");
const wrangler = readFileSync("wrangler.jsonc", "utf8");
const worker = readFileSync("worker.js", "utf8");
const visible = `${html}\n${missing}`;

if (!/<form\b[^>]*action="\/api\/contact"/i.test(html)) fail("Home page needs the contact form");
if (/<form\b/i.test(missing)) fail("404 page must not include a form");
if (!html.includes('id="contact-dialog"')) fail("Contact buttons need a form dialog");
if (!html.includes("data-open-contact")) fail("Contact buttons must open the form");
const aboutStart = html.indexOf('id="about"');
const aboutEnd = aboutStart === -1 ? -1 : html.indexOf("</section>", aboutStart);
if (aboutStart === -1 || aboutEnd === -1) fail("Missing look-back section");
const aboutHtml = html.slice(aboutStart, aboutEnd);
if (/<img\b/i.test(aboutHtml)) fail("Look back section must not include an image");
if (/<a\b/i.test(aboutHtml)) fail("Look back section must not include a link");
if (existsSync("images/look-back.png")) fail("Do not include the look-back collage");
if (html.includes("whatshappening") || missing.includes("whatshappening")) fail("Old brand host is still in the page");
if (/What's Happening/i.test(visible)) fail("Old brand name is still in the page");
if (/Protect\s*30A/i.test(visible)) fail("Reference screenshot content is on the page");
if (/\/dash/.test(html) || /\/dash/.test(worker) || /\/dash/.test(wrangler)) fail("Do not include the team dashboard");
if (html.includes("Meet the Team") || html.includes("Current Projects") || html.includes("Digital Properties")) {
  fail("Home page must not include the team or projects sections");
}
if (html.includes('id="team"') || html.includes('id="projects"') || html.includes('id="featured"') || html.includes('src="/team.js"')) {
  fail("Home page must not keep team or projects markup");
}
if (existsSync("team.js") || existsSync("data/team.json") || existsSync("photos")) {
  fail("Remove unused team files");
}

for (const id of ["work", "approach", "about", "contact"]) {
  if (!html.includes(`id="${id}"`)) fail(`Missing #${id}`);
}
if (!/<h1\b/i.test(html)) fail("Missing h1");
if (!html.includes("A Legacy of Ideas Brought to Life")) fail("Missing look-back heading");
if (!html.includes("Over the years, we've transformed ideas into successful businesses, products, publications, and platforms.")) {
  fail("Look-back text changed");
}
if (!html.includes("We don't just create ideas. We build them, grow them, and turn them into opportunities.")) {
  fail("Missing look-back closing line");
}
if (!html.includes(">Contact Us</a>")) fail("A contact control must say Contact Us");
if (!html.includes("IDEAS • SOFTWARE • DIGITAL BRANDS")) fail("Missing hero eyebrow");
if (!html.includes("2911 Studio transforms ideas into innovative software, financial applications, digital platforms, and media brands. Combining technology, creativity, and decades of business experience, we develop solutions that solve real-world challenges, connect people, and create new opportunities.")) {
  fail("Missing hero line");
}
if (html.includes('class="footer-site"') || missing.includes('class="footer-site"')) fail("Do not show the site name in the footer");
if (/watch our story/i.test(html)) fail("Do not link a story video");
if (html.includes('id="contact-title"') || html.includes('class="contact-band"')) fail("Do not show a Contact Us section at the bottom");
if (!html.includes('<footer id="contact"')) fail("Footer keeps the contact target");
if (!html.includes("What We Do")) fail("Missing What We Do");
if (!html.includes("Ideas. Technology.")) fail("Missing what we do headline");
if (!html.includes("From Concept")) fail("Missing approach headline");
if (!html.includes("Have an idea?")) fail("Missing closing headline");
if (!html.includes("Local roots.")) fail("Missing script line");
if (!html.includes(">Let's Talk")) fail("Header needs Let's Talk");
if (!html.includes(">Get In Touch")) fail("Closing band needs Get In Touch");
for (const label of [
  "Websites &amp; Digital Platforms",
  "Software Development",
  "Finance Applications",
  "Media Brands &amp; Content",
  "Marketing &amp; Brand Development",
  "Partnerships &amp; New Ventures",
  "Understand Your Goals",
  "Create Smart Solutions",
  "Launch and Grow",
]) {
  if (!html.includes(label)) fail(`Missing ${label}`);
}

if (!worker.includes("env.RESEND_API_KEY")) fail("Worker must read RESEND_API_KEY");
if (!worker.includes("env.CONTACT_EMAIL")) fail("Worker must read CONTACT_EMAIL");
if (!worker.includes("Your message could not be sent.")) fail("Missing not-sent message");
if (!worker.includes("onboarding@resend.dev")) fail("Sender must stay on the Resend onboarding address");
const emails = worker.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
if (emails.some((address) => address.toLowerCase() !== "onboarding@resend.dev")) {
  fail(`Worker has an unexpected email address: ${emails.join(", ")}`);
}
if (/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(visible)) fail("Do not show an email address on the page");
if (/\b\d{3}[-.)\s]\d{3}[-.\s]\d{4}\b/.test(visible)) fail("Unexpected phone number");

const banned = ["marc", "douglass", "gainesville", "testimonial", "headquarters", "since 19", "since 20"];
const lowered = visible.toLowerCase();
for (const word of banned) {
  if (lowered.includes(word)) fail(`Unexpected claim or contact detail: ${word}`);
}

if (!/"name": "studio2911"/.test(wrangler)) fail("Worker name must be studio2911");
if (!/"previews"\s*:\s*\{\s*\}/.test(wrangler)) fail("wrangler.jsonc must include an empty previews object");
if (/"pattern"\s*:/.test(wrangler) || /custom_domain/i.test(wrangler) || /"routes"\s*:/.test(wrangler)) {
  fail("Do not configure a custom domain in wrangler.jsonc");
}
if (!wrangler.includes('"observability"')) fail("Enable Workers observability");
if (!wrangler.includes('"traces"')) fail("Enable Workers traces");
if (!html.includes('<link rel="canonical" href="https://2911studio.com/">')) fail("Home page needs the public canonical URL");
if (!html.includes("<title>2911 Studio | 2911studio.com</title>")) fail("Home title must use the public site name");
if (!missing.includes("<title>Page not found | 2911studio.com</title>")) fail("404 title must use the public site name");
const sitemap = readFileSync("sitemap.xml", "utf8");
if (!sitemap.includes("<loc>https://2911studio.com/</loc>")) fail("Sitemap loc");
if (!readFileSync("robots.txt", "utf8").includes("Sitemap: https://2911studio.com/sitemap.xml")) fail("robots.txt sitemap");
if (!missing.includes('href="/"')) fail("404 page needs a link home");

for (const page of [html, missing]) {
  for (const icon of ["/favicon.ico", "/favicon.svg", "/favicon.png", "/favicon-32.png", "/favicon-16.png", "/apple-touch-icon.png"]) {
    if (!page.includes(`href="${icon}"`)) fail(`Missing icon link ${icon}`);
  }
}
for (const icon of [
  "favicon.ico",
  "favicon.png",
  "favicon-32.png",
  "favicon-16.png",
  "favicon.svg",
  "apple-touch-icon.png",
  "fonts/montserrat-latin-700-normal.woff2",
  "fonts/source-sans-3-latin-400-normal.woff2",
  "images/logo-hero.png",
  "images/logo-hero.webp",
  "images/logo-footer.png",
  "images/logo-footer.webp",
  "fonts/playfair-display-latin-500-normal.woff2",
  "fonts/playfair-display-latin-500-italic.woff2",
  "fonts/great-vibes-latin-400-normal.woff2",
  "images/photos/hero-beach-640.webp",
  "images/photos/hero-beach-960.webp",
  "images/photos/hero-beach-1280.webp",
  "images/photos/hero-beach-640.jpg",
  "images/photos/hero-beach-960.jpg",
  "images/photos/hero-beach-1280.jpg",
  "images/photos/approach-beach-640.webp",
  "images/photos/approach-beach-1280.webp",
  "images/photos/approach-beach-1280.jpg",
  "images/photos/cta-boardwalk-640.webp",
  "images/photos/cta-boardwalk-1280.webp",
  "images/photos/cta-boardwalk-1280.jpg",
]) {
  if (!existsSync(icon)) fail(`Missing ${icon}`);
}

console.log("Site check passed.");
