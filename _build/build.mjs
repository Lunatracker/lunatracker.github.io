// Builds every page of lunatracker.app from the data in content.mjs.
// Run from anywhere:  node _build/build.mjs
// No dependencies. The generated .html files are committed; GitHub Pages
// ignores this underscore folder.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  APP_STORE,
  PLAY_STORE,
  SITE,
  CONTACT,
  colors,
  articles,
  questionSections,
  homeFaq,
} from "./content.mjs";
import { interactives } from "./interactives.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..");
const icons = JSON.parse(readFileSync(join(here, "icons.json"), "utf8"));
const CSS_VERSION = "20261213g";
const YEAR = 2026;
// When the Learn articles went live on the site. Give an article an `updated`
// date in content.mjs when its copy changes.
const ARTICLES_PUBLISHED = "2026-09-16";
// One identity for the company and the app across every page, so search
// engines and AI assistants tie this site, both store listings and every
// name the app goes by to the same thing. Other apps are also called Luna;
// disambiguatingDescription says which one this is without naming them.
const APPLE_DEVELOPER = "https://apps.apple.com/us/developer/dotty-apps/id1830002651";
const PLAY_DEVELOPER = "https://play.google.com/store/apps/developer?id=Dotty+Apps";
const ORG = {
  "@type": "Organization",
  "@id": `${SITE}#organization`,
  name: "Dotty Apps LLC",
  alternateName: "Dotty Apps",
  url: SITE,
  email: CONTACT,
  sameAs: [APPLE_DEVELOPER, PLAY_DEVELOPER],
};
// Articles and interactives credit "The Luna team"; a separate node, so it
// doesn't reuse the company's @id under another name.
const TEAM = { "@type": "Organization", name: "The Luna team", url: SITE, parentOrganization: { "@id": ORG["@id"] } };
// The store titles are set for store search and differ; list them all here.
const APP_NAME = "Luna Period Tracker for Teens";
const APP_ALSO_KNOWN_AS = ["Luna", "Luna Teen First Period Tracker", "Luna: First Period Tracker"];
const APP_DISAMBIGUATION =
  "Made by Dotty Apps LLC (App Store id1607897488, Google Play com.evolutus.luna); not affiliated with other apps named Luna.";
const appEntity = () => ({
  "@context": "https://schema.org",
  "@type": "MobileApplication",
  "@id": `${SITE}#app`,
  name: APP_NAME,
  alternateName: APP_ALSO_KNOWN_AS,
  disambiguatingDescription: APP_DISAMBIGUATION,
  operatingSystem: "iOS, Android",
  applicationCategory: "HealthApplication",
  url: SITE,
  image: `${SITE}images/phone.png`,
  description:
    "Luna is a period tracker built for teens, tweens, and anyone starting their period. Cycle predictions designed for teen bodies, prep-day reminders, interactive lessons, a Question Box of answers, and an optional parent link. No ads, and your data is never sold.",
  author: ORG,
  publisher: { "@id": ORG["@id"] },
  installUrl: APP_STORE,
  downloadUrl: [APP_STORE, PLAY_STORE],
  sameAs: [APP_STORE, PLAY_STORE],
});

/* ---------------------------------------------------------------- helpers */

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const paras = (text) =>
  text
    .split("\n\n")
    .map((p) => `<p>${esc(p)}</p>`)
    .join("\n");

const icon = (name, cls = "") =>
  `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${icons[name]}"/></svg>`;

// White titles on every colored card, as in the app's Learn tab.
const tone = () => "tone-light";
const accentStyle = (color) => `--accent:${colors[color]}`;

const wordCount = (a) =>
  [a.intro || "", ...a.sections.map((s) => `${s.header || ""} ${s.text}`),
    ...(a.parts || []).map((p) => p.text)]
    .join(" ")
    .split(/\s+/).length;
const readMins = (a) => Math.max(1, Math.round(wordCount(a) / 200));

// width/height attributes read from the PNG header, so images reserve space.
const dims = (src) => {
  const b = readFileSync(join(out, src));
  return `width="${b.readUInt32BE(16)}" height="${b.readUInt32BE(20)}"`;
};

const updated = (a) => a.updated || ARTICLES_PUBLISHED;
const longDate = (iso) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

// The app's CardDecor: four dots and an arc, five fixed layouts.
const DOTS = [
  [[16, "top:10px;left:18px"], [24, "top:22px;left:38px"], [10, "top:60px;left:48px"], [18, "top:20px;right:22px"]],
  [[20, "top:18px;right:20px"], [14, "top:42px;right:32px"], [10, "top:65px;right:18px"], [12, "bottom:20px;left:20px"]],
  [[18, "top:16px;right:24px"], [12, "bottom:18px;left:20px"], [22, "bottom:40px;right:30px"], [8, "top:50px;left:25px"]],
  [[16, "top:20px;left:22px"], [20, "top:50px;right:40px"], [12, "bottom:30px;right:20px"], [14, "bottom:55px;left:45px"]],
  [[22, "top:22px;right:18px"], [14, "top:55px;right:28px"], [10, "top:85px;right:16px"], [16, "bottom:25px;left:22px"]],
];
const decor = (index) =>
  `<span class="decor" aria-hidden="true"><span class="decor-arc"></span>${DOTS[index % DOTS.length]
    .map(([size, pos], i) => `<span class="dot dot-${i}" style="width:${size}px;height:${size}px;${pos}"></span>`)
    .join("")}</span>`;

const brandMark = (size = 40) =>
  `<span class="brand-mark" style="--size:${size}px" aria-hidden="true">${icon("moonWaningCrescent")}</span>`;

/* ------------------------------------------------------------- page parts */

const NAV = [
  ["features.html", "Features", "features"],
  ["learn.html", "Learn", "learn"],
  ["interactives.html", "Interactives", "interactives"],
  ["questions.html", "Question Box", "questions"],
  ["parents.html", "For Parents", "parents"],
];

function head({ title, description, path, root, extra = "", ogImage, noindex = false }) {
  const url = SITE + path;
  const image = ogImage ? SITE + ogImage : `${SITE}images/phone.png`;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    ${noindex ? `<meta name="robots" content="noindex" />` : `<link rel="canonical" href="${url}" />`}
    <link rel="icon" type="image/png" href="${root}images/base.png" />
    <link rel="apple-touch-icon" href="${root}images/base.png" />
    <meta name="theme-color" content="#fff0db" />

    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Assistant:wght@400;500;600;700;800&family=Caveat:wght@600&family=Outfit:wght@500&display=swap"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="${root}styles.css?v=${CSS_VERSION}" />

    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Luna" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${image}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="apple-itunes-app" content="app-id=1607897488" />
${extra}
    <script>document.documentElement.classList.add("js")</script>
    <script src="${root}site.js?v=${CSS_VERSION}" defer></script>
  </head>`;
}

function nav(root, active) {
  const links = NAV.map(
    ([href, label, key]) =>
      `<a href="${root}${href}"${key === active ? ' aria-current="page"' : ""}>${label}</a>`
  ).join("\n          ");
  return `
  <body>
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header">
      <div class="nav-inner">
        <a class="brand brand-header" href="${root || "./"}" aria-label="Luna home">
          <img class="brand-moon" src="${root}images/splash-icon.png" alt="" width="454" height="495" />
          <span class="wordmark">Luna</span>
        </a>
        <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">
          <span class="visually-hidden">Menu</span>
          ${icon("menu", "icon-open")}${icon("close", "icon-close")}
        </button>
        <nav class="site-nav" id="site-nav" aria-label="Main">
          ${links}
          <a class="btn btn-small" href="${root || "./"}#download">Get the app</a>
        </nav>
      </div>
    </header>`;
}

const badges = (root, id) => `<div class="store-badges">
          <a href="${APP_STORE}" target="_blank" rel="noopener" id="${id}-app-store">
            <img src="${root}images/appstore.png" alt="Download Luna on the App Store" width="219" height="65" />
          </a>
          <a href="${PLAY_STORE}" target="_blank" rel="noopener" id="${id}-play-store">
            <img src="${root}images/playstore.png" alt="Get Luna on Google Play" width="221" height="66" />
          </a>
        </div>`;

function downloadBand(root, id = "download", copy = {}) {
  const {
    title = "Get Luna on your phone",
    text = "Track your period, get a heads-up before it starts, and learn how your body works.",
  } = copy;
  return `
    <section class="download-band" id="${id}" aria-labelledby="${id}-title">
      <div class="hero-card download-card" style="${accentStyle("purple")}">
        ${decor(2)}
        <span class="hero-ring"><span class="moon-badge"><img src="${root}images/splash-icon.png" alt="" width="454" height="495" /></span></span>
        <h2 id="${id}-title">${title}</h2>
        <p>${text}</p>
        ${badges(root, id)}
      </div>
    </section>`;
}

function footer(root) {
  const learnLinks = articles
    .map((a) => `<li><a href="${root}learn/${a.slug}.html">${esc(a.card)}</a></li>`)
    .join("\n              ");
  const interactiveLinks = interactives
    .map((x) => `<li><a href="${root}interactives/${x.slug}.html">${esc(x.card)}</a></li>`)
    .join("\n              ");
  return `
    <footer class="site-footer">
      <div class="footer-inner">
        <div class="footer-brand">
          <a class="brand" href="${root || "./"}">${brandMark(34)}<span class="wordmark">Luna</span></a>
          <p>The period tracker made for teens and tweens. Made by a teacher.</p>
          <p class="footer-maker">Luna Period Tracker for Teens is made by Dotty Apps LLC, on the App Store and Google Play.</p>
          ${badges(root, "footer")}
        </div>
        <div class="footer-cols">
          <div>
            <h2>The app</h2>
            <ul>
              <li><a href="${root}features.html">Features</a></li>
              <li><a href="${root}parents.html">For parents</a></li>
              <li><a href="${root || "./"}#faq">FAQ</a></li>
              <li><a href="${root || "./"}#download">Download</a></li>
            </ul>
          </div>
          <div>
            <h2>Learn</h2>
            <ul>
              <li><a href="${root}learn.html">All articles</a></li>
              ${learnLinks}
              <li><a href="${root}questions.html">Question Box</a></li>
            </ul>
          </div>
          <div>
            <h2>Interactives</h2>
            <ul>
              <li><a href="${root}interactives.html">All interactives</a></li>
              ${interactiveLinks}
            </ul>
          </div>
          <div>
            <h2>Company</h2>
            <ul>
              <li><a href="mailto:${CONTACT}">Contact us</a></li>
              <li><a href="${root}privacy.html">Privacy Policy</a></li>
              <li><a href="${root}health-data-privacy.html">Consumer Health Data Privacy Policy</a></li>
              <li><a href="${root}terms.html">Terms of Service</a></li>
            </ul>
          </div>
        </div>
      </div>
      <p class="footer-note">
        Luna's articles are for learning, not medical advice. If you're worried about your health, talk to a doctor or a trusted adult.
      </p>
      <p class="footer-copy">&copy; Dotty Apps LLC ${YEAR}. All rights reserved.</p>
    </footer>
  </body>
</html>
`;
}

function learnCard(a, root, index, headingLevel = "h3") {
  return `<a class="learn-card ${tone(a.color)}" href="${root}learn/${a.slug}.html" style="${accentStyle(a.color)}">
            <span class="learn-card-top">
              ${decor(index)}
              <span class="icon-ring">${icon(a.icon)}</span>
              <${headingLevel} class="learn-card-title">${esc(a.card)}</${headingLevel}>
            </span>
            <span class="learn-card-body">
              <span class="learn-card-blurb">${esc(a.blurb)}</span>
              <span class="learn-card-meta">${a.kind ? "Interactive · " : ""}${readMins(a)} min read ${icon("arrowRight")}</span>
            </span>
          </a>`;
}

const questionBoxCard = (root, index, headingLevel = "h3") => {
  return `<a class="learn-card tone-light" href="${root}questions.html" style="${accentStyle("blue")}">
            <span class="learn-card-top">
              ${decor(index)}
              <span class="icon-ring">${icon("cloudQuestion")}</span>
              <${headingLevel} class="learn-card-title">Question Box</${headingLevel}>
            </span>
            <span class="learn-card-body">
              <span class="learn-card-blurb">Real questions about periods, puberty and more, answered in plain words.</span>
              <span class="learn-card-meta">${questionSections.length} topics ${icon("arrowRight")}</span>
            </span>
          </a>`;
};

function sourceLink(src) {
  if (!src) return "";
  return `<p class="source">Source: <a href="${src.url}" target="_blank" rel="noopener noreferrer">${esc(src.label)}</a></p>`;
}

const jsonLd = (obj) =>
  `    <script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n    </script>`;

function write(path, html) {
  const file = join(out, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  console.log("wrote", path);
}

/* ------------------------------------------------------------------ home */

function homePage() {
  const root = "";
  const app = appEntity();
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: homeFaq.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  const sampleQs = [
    questionSections[0].items[1],
    questionSections[1].items[2],
    questionSections[2].items[2],
  ];

  return (
    head({
      title: "Luna: Period Tracker for Teens & Tweens",
      description:
        "Luna is a period tracker made for teens and tweens: predictions designed for young cycles, prep-day reminders, interactive lessons, and no ads, ever.",
      path: "",
      root,
      extra: `${jsonLd(app)}\n${jsonLd(faq)}`,
    }) +
    nav(root, "home") +
    `
    <main id="main">
      <section class="home-hero">
        <div class="home-hero-inner">
          <div class="home-hero-copy reveal">
            <div class="hero-lockup">
              <p class="hero-tagline">Period tracker <span class="squiggle">for teens</span> <span class="tagline-note">and tweens</span></p>
            </div>
            <h1>Feel <span class="highlight">great</span> about your period.</h1>
            <p class="lede">
              Luna helps you know when your period is coming, get ready for it,
              and understand what your body is doing. Made by a teacher, for
              the students who asked for it.
            </p>
            ${badges(root, "hero")}
            <ul class="hero-points">
              <li>${icon("checkCircle")} No ads, ever</li>
              <li>${icon("checkCircle")} Your data is never sold</li>
              <li>${icon("checkCircle")} Passcode lock</li>
            </ul>
          </div>
          <div class="home-hero-art reveal">
            <span class="blob blob-pink" aria-hidden="true"></span>
            <span class="blob blob-teal" aria-hidden="true"></span>
            <span class="blob blob-orange" aria-hidden="true"></span>
            <img class="phone" src="images/phone.png" alt="The Luna calendar, with period days in purple and prep days in teal" width="452" height="928" fetchpriority="high" />
            <div class="float-chip chip-reminder" aria-hidden="true">
              <span class="chip-icon">${icon("bellRing")}</span>
              <span><strong>Reminder</strong><br />Event tomorrow.</span>
            </div>
            <div class="float-chip chip-prep" aria-hidden="true">
              <span class="swatch swatch-prep"></span> Prep day
              <span class="swatch swatch-period"></span> Period day
            </div>
          </div>
        </div>
      </section>

      <section class="section" aria-labelledby="peek-title">
        <div class="container">
          <header class="section-head reveal">
            <p class="eyebrow">What's inside</p>
            <h2 id="peek-title">Everything you need, nothing you don't</h2>
            <p>Having a period is a lot to manage, but there's no need to be surprised.</p>
          </header>
          <div class="tile-grid">
            ${[
              ["pink", "calendarHeart", "A calendar that's yours", "Pick your own colors, add stickers, and see when your next period is coming."],
              ["blue", "imageMultiple", "Backgrounds and themes", "Choose a photo, a color, or use a picture of your own."],
              ["green", "bookOpenVariant", "Learn the real stuff", "Short, honest answers to the things everyone wonders about."],
              ["purple", "accountHeart", "Link a parent, if you want", "A parent or guardian can follow along and help. Your notes are never shared."],
            ]
              .map(
                ([c, i, t, d], n) => `<article class="feature-tile reveal" style="${accentStyle(c)}">
              <span class="feature-tile-art">${decor(n)}<span class="icon-ring">${icon(i)}</span></span>
              <h3>${t}</h3>
              <p>${d}</p>
            </article>`
              )
              .join("\n            ")}
          </div>
          <p class="center"><a class="btn btn-outline" href="features.html">See all features ${icon("arrowRight")}</a></p>
        </div>
      </section>

      <section class="section section-white" aria-label="How Luna helps">
        <div class="container rows">
          <article class="row reveal">
            <div class="row-media">
              <img src="images/pic02.jpg" alt="Luna calendar showing predicted period days and prep days" width="620" height="769" loading="lazy" />
              <span class="note note-a" aria-hidden="true">no surprises!</span>
            </div>
            <div class="row-copy">
              <p class="eyebrow" style="${accentStyle("pink")}">Track</p>
              <h2>Know when it's coming</h2>
              <p>
                Log your period and Luna learns your rhythm, with predictions
                designed for teen bodies, whose cycles are often still settling
                in. Prep days and a discreet reminder give you time to pack a
                pad before the next one starts.
              </p>
              <a class="text-link" href="features.html#track">How tracking works ${icon("arrowRight")}</a>
            </div>
          </article>
          <article class="row row-flip reveal">
            <div class="row-media">
              <img src="images/pic01.jpg" alt="Interactive lesson in Luna showing the menstrual cycle at ovulation" width="620" height="760" loading="lazy" />
              <span class="note note-b" aria-hidden="true">actually interesting</span>
            </div>
            <div class="row-copy">
              <p class="eyebrow" style="${accentStyle("green")}">Learn</p>
              <h2>See how periods work</h2>
              <p>
                What actually makes a period happen? Interactive lessons walk
                you through your cycle step by step, so your body makes sense
                instead of feeling like a mystery.
              </p>
              <a class="text-link" href="learn/how-periods-work.html">Try the cycle lesson ${icon("arrowRight")}</a>
            </div>
          </article>
          <article class="row reveal">
            <div class="row-media">
              <img src="images/pic03.jpg" alt="Luna's Question Box, with topics like periods as a teen, how periods work, and self care" width="620" height="760" loading="lazy" />
              <span class="note note-c" aria-hidden="true">ask away!</span>
            </div>
            <div class="row-copy">
              <p class="eyebrow" style="${accentStyle("blue")}">Ask</p>
              <h2>Questions? Answered.</h2>
              <p>
                "How do I use pads and tampons?" "Is there a lot of blood?"
                The Question Box has clear, judgment-free answers, sorted by
                topic.
              </p>
              <a class="text-link" href="questions.html">Open the Question Box ${icon("arrowRight")}</a>
            </div>
          </article>
        </div>
      </section>

      <section class="section" aria-labelledby="learn-title">
        <div class="container">
          <header class="section-head reveal">
            <p class="eyebrow">From the Learn tab</p>
            <h2 id="learn-title">Read it here, too</h2>
            <p>Every lesson from the app, now on the web.</p>
          </header>
          <div class="learn-grid">
          ${articles.slice(0, 3).map((a, i) => learnCard(a, root, i)).join("\n          ")}
          </div>
          <p class="center"><a class="btn btn-outline" href="learn.html">See all articles ${icon("arrowRight")}</a></p>
        </div>
      </section>

      <section class="section section-white" aria-labelledby="qbox-title">
        <div class="container narrow">
          <header class="section-head reveal">
            <p class="eyebrow">Question Box</p>
            <h2 id="qbox-title">Things everyone wonders about</h2>
          </header>
          <div class="qa-list reveal">
            ${sampleQs.map((item) => qa(item)).join("\n            ")}
          </div>
          <p class="center"><a class="btn" href="questions.html">See all the questions ${icon("arrowRight")}</a></p>
        </div>
      </section>

      <section class="section" aria-labelledby="parents-title">
        <div class="container">
          <div class="split-card reveal" style="${accentStyle("blue")}">
            <div class="split-card-copy">
              <p class="eyebrow">For parents &amp; guardians</p>
              <h2 id="parents-title">Help without hovering</h2>
              <p>
                With a parent account, you can link to your child's Luna, see
                when their next period is likely, and get a heads-up so
                supplies are ready. Their private notes stay private.
              </p>
              <a class="btn" href="parents.html">Luna for parents ${icon("arrowRight")}</a>
            </div>
            <div class="split-card-art" aria-hidden="true">
              ${decor(4)}
              <span class="icon-ring big">${icon("handHeart")}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="promise" aria-labelledby="promise-title">
        <h2 id="promise-title" class="handwritten">the Luna promise ♡</h2>
        <ul>
          <li>${icon("advertisementsOff")} No ads, ever</li>
          <li>${icon("shieldCheck")} Your data is never sold</li>
          <li>${icon("lock")} Optional passcode lock</li>
        </ul>
      </section>

      <section class="section" aria-labelledby="about-title">
        <div class="container narrow">
          <div class="about-tile reveal">
            <span class="icon-ring solid" style="${accentStyle("orange")}">${icon("school")}</span>
            <div>
              <p class="eyebrow">Why Luna exists</p>
              <h2 id="about-title">Made by a teacher</h2>
              <p>
                Luna was created by a middle school teacher who wanted
                something genuinely helpful for their students: a period
                tracker without ads or grown-up assumptions.
              </p>
              <a class="text-link" href="mailto:${CONTACT}">${icon("email")} ${CONTACT}</a>
            </div>
          </div>
        </div>
      </section>

      <section class="section section-white" id="faq" aria-labelledby="faq-title">
        <div class="container narrow">
          <header class="section-head reveal">
            <p class="eyebrow">FAQ</p>
            <h2 id="faq-title">Questions about the app</h2>
          </header>
          <div class="qa-list">
            ${homeFaq.map((item) => qa({ q: item.q, a: item.a })).join("\n            ")}
          </div>
        </div>
      </section>
${downloadBand(root)}
    </main>` +
    footer(root)
  );
}

function qa(item, id) {
  return `<details class="qa"${id ? ` id="${id}"` : ""}>
              <summary><span>${esc(item.q)}</span>${icon("chevronDown", "qa-chevron")}</summary>
              <div class="qa-body">
                ${paras(item.a)}
                ${sourceLink(item.source)}
              </div>
            </details>`;
}

/* -------------------------------------------------------------- features */

function featuresPage() {
  const root = "";
  const blocks = [
    {
      id: "track",
      color: "pink",
      icon: "calendarHeart",
      eyebrow: "Track",
      title: "A calendar that knows teen cycles",
      text: "Log period days with a tap and Luna predicts what's next. Predictions are built for young cycles, which can be anywhere from about 20 to 45 days apart while they settle in, and they keep getting better as you log.",
      points: [
        "Period days and prep days, right on the calendar",
        "Pick your own period, prep-day and today colors",
        "Adjust how Luna predicts in Settings",
      ],
      img: ["images/pic02.jpg", "Luna calendar with predicted period and prep days", 620, 769],
    },
    {
      id: "prep",
      color: "primary",
      icon: "bellRing",
      eyebrow: "Get ready",
      title: "Prep days and discreet reminders",
      text: "Prep days show up before your period is expected, so you have time to pack a pad or pop some supplies in your bag. Turn on notifications and Luna sends a reminder that just says \"Event tomorrow.\" Nobody looking over your shoulder will know what it's about.",
      points: ["Turn prep days on or off", "Reminders that don't give anything away"],
    },
    {
      id: "log",
      color: "orange",
      icon: "notebook",
      eyebrow: "Log your day",
      title: "Symptoms, flow and notes",
      text: "Tap a day to log how it went. Over time you'll learn the signs that your period is on its way.",
      points: [
        "Flow: spotting, light, medium or heavy",
        "Cramps, bloating, sore breasts, headaches, back pain, nausea and discharge",
        "Moods, plus your own custom symptoms",
        "Private notes for anything else",
      ],
      symptoms: true,
    },
    {
      id: "yours",
      color: "blue",
      icon: "palette",
      eyebrow: "Make it yours",
      title: "Backgrounds, colors and stickers",
      text: "Choose a photo background, a color, or a picture of your own. Decorate your calendar with stickers, and pick what shows on your home page.",
      points: ["Photo and color themes", "Use your own picture", "Calendar stickers"],
    },
    {
      id: "learn",
      color: "green",
      icon: "bookOpenVariant",
      eyebrow: "Learn",
      title: "Lessons and a Question Box",
      text: "Lessons cover first periods, supplies, cramps, hormones and more, including interactive diagrams of the reproductive system and the menstrual cycle. The Question Box answers real questions, sorted by topic.",
      points: [],
      links: true,
      img: ["images/pic03.jpg", "Luna's Question Box topics", 620, 760],
    },
    {
      id: "private",
      color: "purple",
      icon: "shieldLock",
      eyebrow: "Private",
      title: "Private by design",
      text: "Luna has no ads and never sells your data. Lock the app with a passcode, and keep your notes to yourself, even from a linked parent.",
      points: ["Optional passcode lock", "No ads, ever", "Your data is never sold", "Notes are never shared with a parent"],
    },
    {
      id: "plus",
      color: "pink",
      icon: "cloudUpload",
      eyebrow: "Luna+",
      title: "Back up with Luna+",
      text: "Luna+ is Luna's subscription. Sign in to back up your data, so it's safe if you lose your phone and ready on a new one. Luna+ also unlocks photo backgrounds and calendar stickers.",
      points: ["Cloud backup and restore", "Photo backgrounds and your own pictures", "Calendar stickers", "A parent's Luna+ can cover their linked child's backup"],
    },
    {
      id: "parents",
      color: "blue",
      icon: "accountHeart",
      eyebrow: "Family",
      title: "Link a parent, if you want",
      text: "A parent or guardian can link to your Luna with a short code, follow along with your cycle, and get a heads-up before your period so they can help.",
      points: [],
      more: ["parents.html", "Luna for parents"],
    },
  ];

  const symptomRow = `<div class="symptom-row" aria-hidden="true">
                ${["cramps", "bloat", "headache", "moody", "happy", "acne"]
                  .map((s) => `<img src="images/symptoms/${s}.png" alt="" width="48" height="48" loading="lazy" />`)
                  .join("")}
              </div>`;

  const body = blocks
    .map((b, i) => {
      const media = b.img
        ? `<div class="row-media"><img src="${b.img[0]}" alt="${esc(b.img[1])}" width="${b.img[2]}" height="${b.img[3]}" loading="lazy" /></div>`
        : `<div class="row-media row-media-art ${tone(b.color)}" style="${accentStyle(b.color)}" aria-hidden="true">${decor(i)}<span class="icon-ring big">${icon(b.icon)}</span></div>`;
      const links = b.links
        ? `<ul class="chip-list">${articles
            .map((a) => `<li><a class="chip" style="${accentStyle(a.color)}" href="learn/${a.slug}.html">${esc(a.card)}</a></li>`)
            .join("")}<li><a class="chip" style="${accentStyle("blue")}" href="questions.html">Question Box</a></li></ul>`
        : "";
      return `
          <article class="row${i % 2 ? " row-flip" : ""} reveal" id="${b.id}">
            ${media}
            <div class="row-copy">
              <p class="eyebrow" style="${accentStyle(b.color)}">${icon(b.icon)} ${b.eyebrow}</p>
              <h2>${esc(b.title)}</h2>
              <p>${esc(b.text)}</p>
              ${b.symptoms ? symptomRow : ""}
              ${b.points.length ? `<ul class="checks">${b.points.map((p) => `<li>${icon("checkCircle")} ${esc(p)}</li>`).join("")}</ul>` : ""}
              ${links}
              ${b.more ? `<a class="text-link" href="${b.more[0]}">${b.more[1]} ${icon("arrowRight")}</a>` : ""}
            </div>
          </article>`;
    })
    .join("");

  return (
    head({
      title: "Features: Luna Period Tracker for Teens",
      description:
        "Teen-friendly period predictions, prep days, discreet reminders, symptom and mood logging, lessons, a Question Box, passcode lock and parent linking.",
      path: "features.html",
      root,
    }) +
    nav(root, "features") +
    `
    <main id="main">
      <section class="page-hero">
        <div class="hero-card page-hero-card tone-light" style="${accentStyle("pink")}">
          ${decor(1)}
          <span class="icon-ring">${icon("star")}</span>
          <h1>What Luna can do</h1>
        </div>
        <p class="page-hero-sub">A period tracker that fits the way young cycles actually work, and looks the way you want it to.</p>
        <nav class="jump-links" aria-label="Features on this page">
          ${blocks.map((b) => `<a href="#${b.id}" style="${accentStyle(b.color)}">${b.eyebrow}</a>`).join("\n          ")}
        </nav>
      </section>
      <section class="section section-white">
        <div class="container rows">${body}
        </div>
      </section>
${downloadBand(root)}
    </main>` +
    footer(root)
  );
}

/* --------------------------------------------------------------- parents */

function parentsPage() {
  const root = "";
  const talking = questionSections.find((s) => s.id === "talking-to-adults");
  const steps = [
    ["Download Luna", "Install Luna on your phone and choose \"I'm a parent.\""],
    ["Get a link code", "Subscribe to Luna+ and Luna gives you a short code. Your Luna+ covers your child's subscription, too."],
    ["Your child says yes", "They enter the code on their phone and accept the link. Then you can follow along from yours."],
  ];
  const faq = [
    {
      q: "What can I see once we're linked?",
      a: "You can see your child's cycle calendar and symptoms, when their next period is likely to start, and add or change entries for them when they ask. You never see their notes, or what they read or look at in the app. You also get a private notes space of your own for each child.",
    },
    {
      q: "Can I track for a child who doesn't have a phone yet?",
      a: "Yes. Choose \"I'm a parent,\" then \"I'm tracking for my child.\" You'll answer a few questions about their cycle, then log their periods and symptoms on your own phone and see when the next one is likely. This doesn't need Luna+. When your child gets Luna on their own phone, you can link with them and their history moves over.",
    },
    {
      q: "Does my child need their own subscription?",
      a: "No. Linking a child needs Luna+ on your account, and your Luna+ covers your linked child's subscription too, including their backup.",
    },
    {
      q: "What is a Lunagram?",
      a: "A little card of encouragement you send your linked child from your home screen. Pick a message (for period days, big days, or just because), sign it, choose a card design and add a note if you like.",
    },
    {
      q: "Can I track my own cycle, too?",
      a: "Yes. Parents can track their own cycle alongside their child's.",
    },
    {
      q: "Can I link more than one child?",
      a: "Yes, you can link up to four children and switch between them.",
    },
  ];
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
  const rows = [
    {
      color: "blue",
      title: "See their cycle at a glance",
      text: "Follow your child's calendar from your own phone: their period length, cycle length, when the next one is likely, and the symptoms they tend to get before and during it.",
      img: ["images/parents/diary.jpg", "A parent's view of their child's cycle in Luna: period length, cycle length, days until the next period, and symptoms logged on period days"],
    },
    {
      color: "pink",
      title: "Help when they ask",
      text: "Log a period day, flow or symptom for your child when they ask you to, right from your phone. Predictions are built for young cycles, so you both know what's coming.",
      img: ["images/parents/day-sheet.jpg", "Logging a period day in Luna, with heavy flow and cramps selected"],
    },
    {
      color: "orange",
      title: "Send them support",
      text: "A Lunagram is a little card of encouragement, sent right in the app. Pick a message for period days, a big day ahead, or just because, and sign it from you.",
      img: ["images/parents/lunagram.jpg", "A Lunagram card reading \"You've got this, and I'm so proud of you!\" from Mom"],
    },
    {
      color: "green",
      title: "Start the conversation",
      text: "Lessons explain periods and puberty in a friendly, age-appropriate way, including what to expect before a first period.",
      img: ["images/pic01.jpg", "Interactive lesson in Luna showing the menstrual cycle at ovulation", 620, 760],
      link: ["learn.html", "Read the lessons"],
    },
  ];

  return (
    head({
      title: "Luna for Parents: Help Your Child Track Their Period",
      description:
        "Follow your child's cycle from your own phone, get a heads-up the day before their period, and send encouragement. Their private notes stay private.",
      path: "parents.html",
      root,
      extra: `${jsonLd(appEntity())}
${jsonLd(faqLd)}`,
    }) +
    nav(root, "parents") +
    `
    <main id="main">
      <section class="home-hero">
        <div class="home-hero-inner">
          <div class="home-hero-copy reveal">
            <div class="hero-lockup">
              <p class="hero-tagline">Period tracker <span class="squiggle">for teens</span> <span class="tagline-note">and their parents</span></p>
            </div>
            <h1>Help them feel <span class="highlight">confident</span> about their period.</h1>
            <p class="lede">
              Luna is a period tracker built for tweens and teens, with a
              parent connection built in. Follow your child's cycle from your
              own phone, get a heads-up before their period, and help them be
              ready without hovering.
            </p>
            ${badges(root, "hero")}
            <ul class="hero-points">
              <li>${icon("checkCircle")} No ads, ever</li>
              <li>${icon("checkCircle")} Data is never sold</li>
              <li>${icon("checkCircle")} Encrypted on the device</li>
            </ul>
          </div>
          <div class="home-hero-art reveal">
            <span class="blob blob-pink" aria-hidden="true"></span>
            <span class="blob blob-teal" aria-hidden="true"></span>
            <span class="blob blob-orange" aria-hidden="true"></span>
            <div class="duo">
              <img class="duo-phone duo-child" src="images/phone.png" alt="Your child's Luna calendar, with period days in purple and prep days in teal" width="452" height="928" />
              <img class="duo-phone duo-parent" src="images/parents/phone-parent.png" alt="The parent's view in Luna: 3 days until Maya's next period, on the same calendar" width="452" height="928" fetchpriority="high" />
              <div class="float-chip duo-chip-linked" aria-hidden="true">
                <span class="chip-icon">${icon("cellphoneLink")}</span>
                <span><strong>Linked</strong><br />Maya's phone</span>
              </div>
              <div class="float-chip duo-chip-lunagram" aria-hidden="true">
                <span class="chip-icon chip-icon-pink">${icon("heart")}</span>
                <span><strong>Lunagram sent</strong><br />You've got this!</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section" aria-labelledby="peek-title">
        <div class="container">
          <header class="section-head reveal">
            <h2 id="peek-title">Give them the confidence to manage their period</h2>
          </header>
          <div class="tile-grid">
            ${[
              ["blue", "cellphoneLink", "Track together", "Link to your child's Luna and follow their calendar, predicted periods and prep days."],
              ["primary", "bellRing", "A heads-up the day before", "Luna lets you know the day before a period is likely, so supplies are ready."],
              ["orange", "calendarHeart", "No phone yet? No problem.", "Track their cycle on your phone, then pass it over when they're ready."],
              ["pink", "heart", "Send a Lunagram", "A little card of encouragement for period days, big days, or just because."],
            ]
              .map(
                ([c, i, t, d], n) => `<article class="feature-tile reveal" style="${accentStyle(c)}">
              <span class="feature-tile-art">${decor(n)}<span class="icon-ring">${icon(i)}</span></span>
              <h3>${esc(t)}</h3>
              <p>${esc(d)}</p>
            </article>`
              )
              .join("\n            ")}
          </div>
        </div>
      </section>

      <section class="section section-white" aria-label="How Luna helps parents">
        <div class="container rows">${rows
          .map(
            (r, i) => `
          <article class="row${i % 2 ? " row-flip" : ""} reveal">
            <div class="row-media">
              <img src="${r.img[0]}" alt="${esc(r.img[1])}" width="${r.img[2] || 620}" height="${r.img[3] || 768}" loading="lazy" />
            </div>
            <div class="row-copy">
              <h2>${esc(r.title)}</h2>
              <p>${esc(r.text)}</p>
              ${r.link ? `<a class="text-link" href="${r.link[0]}">${r.link[1]} ${icon("arrowRight")}</a>` : ""}
            </div>
          </article>`
          )
          .join("")}
        </div>
      </section>

      <section class="section" aria-labelledby="link-title">
        <div class="container">
          <header class="section-head reveal">
            <h2 id="link-title">Linked in three steps</h2>
          </header>
          <ol class="steps">
            ${steps
              .map(
                ([t, d], i) => `<li class="step reveal">
              <span class="step-num">${i + 1}</span>
              <h3>${t}</h3>
              <p>${esc(d)}</p>
            </li>`
              )
              .join("\n            ")}
          </ol>
        </div>
      </section>

      <section class="section section-white" aria-labelledby="see-title">
        <div class="container">
          <header class="section-head reveal">
            <h2 id="see-title">Helpful, not hovering</h2>
            <p>Your child always knows what you can see.</p>
          </header>
          <div class="tile-grid two">
            ${[
              ["blue", "accountHeart", "What you can see", ["Their cycle calendar and symptoms", "When their next period is likely", "Prep days and a heads-up the day before", "Add or change entries when they ask"]],
              ["purple", "shieldLock", "What stays theirs", ["Their private notes, always", "What they read or look at in the app", "An optional passcode on their phone", "No ads, and their data is never sold"]],
            ]
              .map(
                ([c, i, t, items], n) => `<article class="feature-tile see-tile reveal" style="${accentStyle(c)}">
              <span class="feature-tile-art">${decor(n + 2)}<span class="icon-ring">${icon(i)}</span></span>
              <h3>${t}</h3>
              <ul class="checks">${items.map((p) => `<li>${icon("checkCircle")} ${esc(p)}</li>`).join("")}</ul>
            </article>`
              )
              .join("\n            ")}
          </div>
        </div>
      </section>

      <section class="section" aria-labelledby="talk-title">
        <div class="container narrow">
          <header class="section-head reveal">
            <h2 id="talk-title">What we tell teens about talking to you</h2>
            <p>If your child seems hesitant, these answers from the app might help you start the conversation, too.</p>
          </header>
          <div class="qa-list">
            ${talking.items.map((item) => qa(item)).join("\n            ")}
          </div>
          <p class="center"><a class="btn btn-outline" href="questions.html">See all the questions ${icon("arrowRight")}</a></p>
        </div>
      </section>

      <section class="promise" aria-labelledby="promise-title">
        <h2 id="promise-title" class="handwritten">the Luna promise ♡</h2>
        <ul>
          <li>${icon("advertisementsOff")} No ads, ever</li>
          <li>${icon("shieldCheck")} Data is never sold</li>
          <li>${icon("lock")} Encrypted on the device</li>
        </ul>
      </section>

      <section class="section" aria-labelledby="about-title">
        <div class="container narrow">
          <div class="about-tile reveal">
            <span class="icon-ring solid" style="${accentStyle("orange")}">${icon("school")}</span>
            <div>
              <h2 id="about-title">Made by a teacher</h2>
              <p>
                Luna was created by a middle school teacher who wanted
                something genuinely helpful for their students: a period
                tracker without ads or grown-up assumptions, that families
                can use together.
              </p>
              <a class="text-link" href="mailto:${CONTACT}">${icon("email")} ${CONTACT}</a>
            </div>
          </div>
        </div>
      </section>

      <section class="section section-white" id="faq" aria-labelledby="pfaq-title">
        <div class="container narrow">
          <header class="section-head reveal">
            <h2 id="pfaq-title">Questions from parents</h2>
          </header>
          <div class="qa-list">
            ${faq.map((item) => qa(item)).join("\n            ")}
          </div>
          <p class="center muted">Something else? Email us at <a href="mailto:${CONTACT}">${CONTACT}</a>.</p>
        </div>
      </section>
${downloadBand(root, "download", {
  title: "Get Luna for your family",
  text: "Download Luna, choose \"I'm a parent,\" and help your child feel confident with their period.",
})}
    </main>` +
    footer(root)
  );
}

/* ----------------------------------------------------------------- learn */

function learnHub() {
  const root = "";
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: articles.map((a, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE}learn/${a.slug}.html`,
      name: a.title,
    })),
  };
  return (
    head({
      title: "Learn: Period Lessons for Teens | Luna",
      description:
        "Period lessons for teens: normal teen periods, period supplies, cramps, your first period, the reproductive system, the menstrual cycle and hormones.",
      path: "learn.html",
      root,
      extra: jsonLd(list),
    }) +
    nav(root, "learn") +
    `
    <main id="main">
      <section class="page-hero">
        <div class="hero-card page-hero-card tone-light" style="${accentStyle("green")}">
          ${decor(0)}
          <span class="icon-ring">${icon("bookOpenVariant")}</span>
          <h1>Learn the real stuff</h1>
        </div>
        <p class="page-hero-sub">Every lesson from the app's Learn tab. Short, honest, and written for teens and tweens.</p>
      </section>
      <section class="section">
        <div class="container">
          <div class="learn-grid">
          ${articles.map((a, i) => learnCard(a, root, i, "h2")).join("\n          ")}
          ${questionBoxCard(root, articles.length, "h2")}
          </div>
          <p class="center"><a class="btn btn-outline" href="interactives.html">Try the interactives ${icon("arrowRight")}</a></p>
        </div>
      </section>
${downloadBand(root)}
    </main>` +
    footer(root)
  );
}

function bodyInteractive(a) {
  const layers = a.parts
    .map(({ id, img, box: [x, y, w, h], name }) => {
      const style = `left:${((x / 721) * 100).toFixed(3)}%;top:${((y / 596) * 100).toFixed(3)}%;width:${((w / 721) * 100).toFixed(3)}%;height:${((h / 596) * 100).toFixed(3)}%`;
      return `<img class="body-layer" data-part="${id}" src="../${img}" alt="" ${dims(img)} style="${style}" />`;
    })
    .join("\n              ");
  const buttons = a.parts
    .map(({ id, name }) => `<button type="button" class="chip" data-part="${id}" aria-pressed="false">${name}</button>`)
    .join("\n              ");
  const texts = a.parts
    .map(({ id, name, text }) => `<template data-part="${id}"><h2>${name}</h2><p>${esc(text)}</p></template>`)
    .join("\n            ");
  return `
        <div class="interactive body-diagram tile" data-body-diagram>
          <div class="body-stage">
            <img class="body-base" src="../images/learn/body/FRSdiagram.png" alt="Diagram of the internal female reproductive system" width="721" height="596" />
              ${layers}
          </div>
          <div class="body-panel">
            <div class="chip-list" role="group" aria-label="Parts of the reproductive system">
              ${buttons}
            </div>
            <div class="body-text" aria-live="polite">
              <p>${esc(a.intro)}</p>
            </div>
            ${texts}
          </div>
        </div>`;
}

function cycleInteractive(a) {
  // Donut proportions follow the app's chart: period, lining, ovulation, lining.
  const phases = [
    ["period", 0.18, colors.purple, "Period"],
    ["lining1", 0.28, colors.primary, "Lining builds"],
    ["ovulation", 0.07, "#FF9F1C", "Ovulation"],
    ["lining2", 0.47, colors.primary, "Lining builds"],
  ];
  const r = 70;
  const c = 2 * Math.PI * r;
  let offset = 0;
  const arcs = phases
    .map(([id, frac, color]) => {
      const len = frac * c;
      const arc = `<circle class="cycle-arc" data-phase="${id}" r="${r}" cx="100" cy="100" stroke="${color}" stroke-dasharray="${(len - 3).toFixed(2)} ${(c - len + 3).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" />`;
      offset += len;
      return arc;
    })
    .join("\n                ");
  const steps = a.sections
    .map(
      (s, i) => `<li class="cycle-step${i === 0 ? " is-active" : ""}" data-phase="${s.phase}" data-img="../${s.img}"${i ? " hidden" : ""}>
                <p class="cycle-count">Step ${i + 1} of ${a.sections.length}</p>
                <h2>${esc(s.header)}</h2>
                ${paras(s.text)}
              </li>`
    )
    .join("\n              ");
  return `
        <div class="interactive cycle tile" data-cycle>
          <div class="cycle-visual">
            <img class="cycle-img" src="../${a.sections[0].img}" alt="The uterus and ovaries at this step of the cycle" width="490" height="490" />
            <svg class="cycle-wheel" viewBox="0 0 200 200" role="img" aria-label="Menstrual cycle wheel">
              <g transform="rotate(-90 100 100)">
                ${arcs}
              </g>
              <text x="100" y="106" text-anchor="middle" class="cycle-label">${phases[0][3]}</text>
            </svg>
          </div>
          <div class="cycle-copy">
            <ol class="cycle-steps">
              ${steps}
            </ol>
            <div class="cycle-controls">
              <button type="button" class="btn btn-outline" data-cycle-prev disabled>${icon("arrowLeft")} Back</button>
              <button type="button" class="btn" data-cycle-next>Next ${icon("arrowRight")}</button>
            </div>
          </div>
        </div>`;
}

// Learn articles with a matching page in the Interactives section.
const INTERACTIVE_FOR = {
  "reproductive-system": ["reproductive-system", "Explore the labeled diagram"],
  "how-periods-work": ["menstrual-cycle", "Watch the cycle day by day"],
  hormones: ["what-is-a-hormone", "Try the hormone activity"],
};

function articlePage(a, index) {
  const root = "../";
  const others = articles
    .map((x, i) => [x, i])
    .filter(([x]) => x !== a);
  const next = [others[index % others.length], others[(index + 1) % others.length]];

  let body;
  if (a.kind === "body") {
    body = bodyInteractive(a);
  } else if (a.kind === "cycle") {
    body = `${cycleInteractive(a)}
        <noscript>${a.sections.map((s) => `<h2>${esc(s.header)}</h2>${paras(s.text)}`).join("")}</noscript>`;
  } else {
    body = a.sections
      .map((s, i) => {
        const img = s.img
          ? `<div class="section-art" style="${accentStyle(a.color)}"><img src="../${s.img}" alt="" ${dims(s.img)} loading="lazy" /></div>`
          : "";
        if (i === 0 && !s.header) {
          return `
        <div class="article-intro tile">
          <div class="section-art" style="${accentStyle(a.color)}"><img src="../${a.image}" alt="" ${dims(a.image)} /></div>
          <div>${paras(s.text)}</div>
        </div>`;
        }
        return `
        <section class="article-section tile${img ? " has-art" : ""}">
          ${img}
          <div>
            <h2>${esc(s.header)}</h2>
            ${paras(s.text)}
          </div>
        </section>`;
      })
      .join("");
    if (a.sections[0].header) {
      body =
        `
        <div class="article-intro tile only-art">
          <div class="section-art" style="${accentStyle(a.color)}"><img src="../${a.image}" alt="" ${dims(a.image)} /></div>
        </div>` + body;
    }
  }

  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.metaDescription || a.blurb,
    image: SITE + a.image,
    url: `${SITE}learn/${a.slug}.html`,
    mainEntityOfPage: `${SITE}learn/${a.slug}.html`,
    inLanguage: "en",
    datePublished: ARTICLES_PUBLISHED,
    dateModified: updated(a),
    author: TEAM,
    publisher: { ...ORG, logo: { "@type": "ImageObject", url: `${SITE}images/base.png` } },
    audience: { "@type": "PeopleAudience", suggestedMinAge: 9 },
  };

  return (
    head({
      title: `${a.seoTitle || a.title} | Luna`,
      description: a.metaDescription || a.blurb,
      path: `learn/${a.slug}.html`,
      root,
      extra: jsonLd(ld),
      ogImage: a.image,
    }) +
    nav(root, "learn") +
    `
    <main id="main" class="article">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="../learn.html">${icon("arrowLeft")} All articles</a>
      </nav>
      <header class="page-hero">
        <div class="hero-card page-hero-card ${tone(a.color)}" style="${accentStyle(a.color)}">
          ${decor(index)}
          <span class="icon-ring">${icon(a.icon)}</span>
          <h1>${esc(a.title)}</h1>
        </div>
        <p class="page-hero-sub">${esc(a.blurb)}</p>
        <p class="article-meta">${a.kind ? "Interactive · " : ""}${readMins(a)} min read · By the Luna team · Updated <time datetime="${updated(a)}">${longDate(updated(a))}</time></p>
      </header>
      <div class="article-body">${body}
        ${sourceLink(a.source)}
        ${INTERACTIVE_FOR[a.slug] ? `<p class="center"><a class="text-link" href="../interactives/${INTERACTIVE_FOR[a.slug][0]}.html">${INTERACTIVE_FOR[a.slug][1]} ${icon("arrowRight")}</a></p>` : ""}
      </div>

      <section class="section" aria-labelledby="more-title">
        <div class="container">
          <h2 class="more-title" id="more-title">Keep learning</h2>
          <div class="learn-grid">
          ${next.map(([x, i]) => learnCard(x, root, i)).join("\n          ")}
          ${questionBoxCard(root, index + 2)}
          </div>
        </div>
      </section>
${downloadBand(root)}
    </main>` +
    footer(root)
  );
}

/* ------------------------------------------------------------- questions */

function questionsPage() {
  const root = "";
  const sections = questionSections
    .map(
      (s, i) => `
          <section class="q-section" id="${s.id}" aria-labelledby="${s.id}-title" data-q-section>
            <div class="q-section-head ${tone(s.color)}" style="${accentStyle(s.color)}">
              ${decor(i)}
              <span class="icon-ring">${icon(s.icon)}</span>
              <h2 id="${s.id}-title">${esc(s.title)}</h2>
              <span class="q-count">${s.items.length} questions</span>
            </div>
            <div class="qa-list">
            ${s.items.map((item, j) => qa(item, `${s.id}-${j + 1}`)).join("\n            ")}
            </div>
          </section>`
    )
    .join("");

  return (
    head({
      title: "Question Box: Period & Puberty Questions Answered | Luna",
      description: `Real questions from teens about periods, puberty, self care, the reproductive system and more, answered in plain words by the Luna app.`,
      path: "questions.html",
      root,
      extra: jsonLd({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: questionSections.flatMap((s) =>
          s.items.map(({ q, a }) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          }))
        ),
      }),
    }) +
    nav(root, "questions") +
    `
    <main id="main">
      <section class="page-hero">
        <div class="hero-card page-hero-card tone-light" style="${accentStyle("blue")}">
          ${decor(2)}
          <span class="icon-ring">${icon("cloudQuestion")}</span>
          <h1>Question Box</h1>
        </div>
        <p class="page-hero-sub">Questions about periods and growing up, answered in plain words. No question is weird.</p>
        <div class="q-search tile">
          ${icon("magnify")}
          <label class="visually-hidden" for="q-search">Search the questions</label>
          <input id="q-search" type="search" placeholder="Search, like &quot;cramps&quot; or &quot;tampon&quot;" autocomplete="off" data-q-search />
        </div>
        <p class="q-empty" data-q-empty hidden>No questions match that. Try another word.</p>
        <nav class="jump-links" aria-label="Question topics">
          ${questionSections.map((s) => `<a href="#${s.id}" style="${accentStyle(s.color)}">${esc(s.title)}</a>`).join("\n          ")}
        </nav>
      </section>
      <div class="container narrow q-sections">${sections}
      </div>
${downloadBand(root)}
    </main>` +
    footer(root)
  );
}

/* ---------------------------------------------------------- interactives */

// When the Interactives section went live. Give an interactive an `updated`
// date in interactives.mjs when it changes.
const INTERACTIVES_PUBLISHED = "2026-11-15";

const SEE_MORE = {
  title: "See more in the app",
  text: "Luna has more lessons like this one, plus a period tracker made for teens and tweens.",
};

const pct = (n, of) => `${((n / of) * 100).toFixed(3)}%`;
const textTemplate = (id, html) => `<template data-text="${id}">${html}</template>`;
const resetButton = (label = "Start over") =>
  `<button type="button" class="btn btn-outline btn-small" data-reset>${label}</button>`;

function interactiveCard(x, root, index, headingLevel = "h3") {
  return `<a class="learn-card tone-light" href="${root}interactives/${x.slug}.html" style="${accentStyle(x.color)}">
            <span class="learn-card-top">
              ${decor(index)}
              <span class="icon-ring">${icon(x.icon)}</span>
              <${headingLevel} class="learn-card-title">${esc(x.card)}</${headingLevel}>
            </span>
            <span class="learn-card-body">
              <span class="learn-card-blurb">${esc(x.blurb)}</span>
              <span class="learn-card-meta">Interactive ${icon("arrowRight")}</span>
            </span>
          </a>`;
}

// Labeled diagram. Reuses the Learn article's layers and site.js's
// setupBodyDiagram; the labels are buttons, so they work from the keyboard.
function frsInteractive(x) {
  const layers = x.parts
    .map(
      ({ id, img, box: [bx, by, bw, bh] }) =>
        `<img class="body-layer" data-part="${id}" src="../${img}" alt="" ${dims(img)} style="left:${pct(bx, 721)};top:${pct(by, 596)};width:${pct(bw, 721)};height:${pct(bh, 596)}" />`
    )
    .join("\n              ");
  const lines = x.parts
    .map(({ id, line: [x1, y1, x2, y2] }) => `<line data-part="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`)
    .join("\n              ");
  const labels = x.parts
    .map(
      ({ id, name, label: [lx, ly] }) =>
        `<button type="button" class="frs-label" data-part="${id}" aria-pressed="false" style="left:${pct(lx, 1718)};top:${pct(ly, 1219)}">${esc(name)}</button>`
    )
    .join("\n            ");
  const texts = x.parts
    .map(({ id, title, text }) => `<template data-part="${id}"><h2>${esc(title)}</h2>${paras(text)}</template>`)
    .join("\n            ");
  return `
        <div class="interactive tile body-diagram frs" data-body-diagram>
          <div class="frs-stage">
            <img class="frs-torso" src="../images/interactives/torso.png" alt="" width="1718" height="1219" />
            <div class="body-stage frs-organs">
              <img class="body-base" src="../images/learn/body/FRSdiagram.png" alt="Diagram of the internal female reproductive system" width="721" height="596" />
              ${layers}
            </div>
            <svg class="frs-lines" viewBox="0 0 1718 1219" aria-hidden="true">
              ${lines}
            </svg>
            ${labels}
          </div>
          <div class="body-panel">
            <div class="body-text" aria-live="polite">
              <h2>${esc(x.introTitle)}</h2>
              <p>${esc(x.intro)}</p>
            </div>
            ${texts}
          </div>
        </div>`;
}

// Brain -> hormone -> ovaries/testicles -> the rest of the body.
function beginsInteractive(x) {
  const figure = (who, w, gonad, alt) => `<div class="pb-figure pb-${who}" data-figure style="--gonad:${gonad}%">
              <img class="pb-body" src="../images/interactives/${who}.png" alt="${alt}" width="${w}" height="1265" />
              <button type="button" class="pb-zone" data-body disabled aria-label="Send a hormone messenger around this body"></button>
              <button type="button" class="pb-brain" data-brain aria-label="Brain: tap to make a hormone"><img src="../images/interactives/brain-small.png" alt="" width="179" height="115" /></button>
            </div>`;
  return `
        <div class="interactive tile pb" data-begins>
          <div class="pb-side">
            <div class="ix-panel" data-panel aria-live="polite">
              ${paras(x.steps.start)}
            </div>
            <p class="pb-key" data-key hidden><span class="pb-dot" aria-hidden="true"></span> Hormone</p>
            ${resetButton()}
            ${Object.entries(x.steps)
              .map(([id, text]) => textTemplate(id, paras(text)))
              .join("\n            ")}
          </div>
          <div class="pb-stage">
            ${figure("girl", 360, 53, "A girl, with the brain and the organs inside the body drawn in")}
            ${figure("boy", 382, 58, "A boy, with the brain and the organs inside the body drawn in")}
          </div>
        </div>`;
}

// Signal cells make hormones; only the cell with the matching receptor hears.
function hormoneInteractive(x) {
  const rows = [
    ["estrogen", 29.46, "signalCell", [197, 222], "receptorCell", [240, 232], "round"],
    ["testosterone", 74.1, "signalCell2", [199, 206], "receptorCell2", [225, 225], "diamond"],
  ];
  const stage = rows
    .map(
      ([type, y, sImg, [sw, sh], rImg, [rw, rh], shape]) => `<div class="rx" data-type="${type}" style="--x:64%;--y:${y}%;--a:180deg">
              <img class="rx-img" src="../images/interactives/${type}Receptor.png" alt="" width="224" height="180" />
              <span class="rx-seat" data-angle="180"></span>
            </div>
            <button type="button" class="hf-cell hf-receiver" data-receiver="${type}" style="--x:86%;--y:${y}%;--w:${rw}" aria-label="Receiving cell with a ${shape} receptor">
              <img src="../images/interactives/${rImg}.png" alt="" width="${rw}" height="${rh}" />
            </button>
            <button type="button" class="hf-cell hf-signal" data-make="${type}" style="--x:12%;--y:${y}%;--w:${sw}" aria-label="Signal cell: tap to make a ${shape} hormone">
              <img src="../images/interactives/${sImg}.png" alt="" width="${sw}" height="${sh}" />
            </button>
            <span class="hf-slot" data-slot="${type}" style="--x:30%;--y:${y}%"></span>`
    )
    .join("\n            ");
  return `
        <div class="interactive tile hf" data-hormone-lab>
          <div class="hf-stage">
            <span class="hf-col hf-col-a">Signal cells</span>
            <span class="hf-col hf-col-b">Receiving cells</span>
            ${stage}
          </div>
          <div class="hf-side">
            <div class="ix-panel" data-panel aria-live="polite">
              ${paras(x.text.intro)}
            </div>
            ${resetButton()}
            ${Object.entries(x.text)
              .map(([id, text]) => textTemplate(id, paras(text)))
              .join("\n            ")}
          </div>
        </div>`;
}

const hormoneButton = (type) =>
  `<button type="button" class="hormone hormone-${type}" data-type="${type}" aria-pressed="false" aria-label="${type === "estrogen" ? "Estrogen" : "Testosterone"}"><img src="../images/interactives/${type}.png" alt="" ${dims(`images/interactives/${type}.png`)} draggable="false" /></button>`;

// Drag estrogen and testosterone to the receptors around the body.
function changesInteractive(x) {
  const count = (type) => x.receptors.filter((r) => r.type === type).length;
  const tray = [
    ["testosterone", "Testosterone"],
    ["estrogen", "Estrogen"],
  ]
    .map(
      ([type, name]) => `<div class="ch-box ch-box-${type}">
                <h2>${name}</h2>
                <div class="ch-slots" data-home="${type}">
                  ${Array.from({ length: count(type) }, () => hormoneButton(type)).join("\n                  ")}
                </div>
              </div>`
    )
    .join("\n              ");
  const receptors = x.receptors
    .map(
      ({ id, type, at: [rx, ry], angle }) => `<div class="rx" data-part="${id}" data-type="${type}" style="--x:${pct(rx, 749)};--y:${pct(ry, 1252)};--a:${angle}deg">
                <img class="rx-img" src="../images/interactives/${type}Receptor.png" alt="" width="224" height="180" />
                <span class="rx-seat" data-angle="${angle}"></span>
                <button type="button" class="rx-btn" aria-label="Empty ${type} receptor"></button>
              </div>`
    )
    .join("\n              ");
  const texts = [
    ...x.receptors.map(({ id, title, text }) => textTemplate(id, `<h2>${esc(title)}</h2>${paras(text)}`)),
    textTemplate("intro", paras(x.intro)),
    ...Object.entries(x.text).map(([id, text]) => textTemplate(id, paras(text))),
  ].join("\n            ");
  return `
        <div class="interactive tile ch" data-changes>
          <div class="ch-arena">
            <div class="ch-tray">
              ${tray}
            </div>
            <div class="ch-stage">
              <img class="ch-girl" src="../images/interactives/girl-changes.png" alt="A girl in a swimsuit, with hormone receptors pointing at different parts of the body" width="449" height="1252" />
              ${receptors}
            </div>
          </div>
          <div class="ch-side">
            <div class="ix-panel" data-panel aria-live="polite">
              ${paras(x.intro)}
            </div>
            <div class="ix-row">
              <p class="ix-count"><span data-count>0</span> of ${x.receptors.length} changes</p>
              ${resetButton()}
            </div>
            ${texts}
          </div>
        </div>`;
}

// 28-day wheel. The lining is a 28-frame sprite, one frame per day.
function cycle28Interactive(x) {
  const phaseOf = (day) => x.phases.findIndex((p) => day >= p.from && day <= p.to);
  const days = Array.from({ length: 28 }, (_, i) => {
    const day = i + 1;
    const p = phaseOf(day);
    const angle = (i / 28) * 2 * Math.PI - Math.PI / 2;
    const left = (50 + 43.5 * Math.cos(angle)).toFixed(2);
    const top = (50 + 43.5 * Math.sin(angle)).toFixed(2);
    return `<li style="left:${left}%;top:${top}%"><button type="button" class="pc-day pc-${x.phases[p].id}" data-day="${day}" data-phase="${p}" aria-pressed="false" aria-label="Day ${day}: ${x.phases[p].label}">${day}</button></li>`;
  }).join("\n              ");
  const texts = x.phases
    .map((p, i) => textTemplate(i, `<h2>${esc(p.label)}</h2>${paras(p.text)}`))
    .join("\n            ");
  return `
        <div class="tile ix-intro">
          <div>${paras(x.intro)}</div>
        </div>
        <div class="interactive tile pc" data-cycle28>
          <div class="pc-stage" data-egg="ovary">
            <img class="pc-base" src="../images/learn/body/FRSdiagram.png" alt="The uterus, ovaries and fallopian tubes on this day of the cycle" width="721" height="596" />
            <span class="pc-sprite pc-left" data-lining></span>
            <span class="pc-sprite pc-right" data-lining></span>
            <span class="pc-sprite pc-top" data-lining></span>
            <img class="pc-mask" src="../images/interactives/uterus-mask.png" alt="" width="484" height="597" />
            <img class="pc-egg" src="../images/interactives/egg.png" alt="" width="29" height="29" />
          </div>
          <div class="pc-wheel">
            <ol class="pc-days" aria-label="Days of the cycle">
              ${days}
            </ol>
            <p class="pc-center"><strong data-phase-label>${esc(x.phases[0].label)}</strong><span data-day-label>Day 1</span></p>
          </div>
          <div class="pc-info">
            <div class="ix-panel" data-panel aria-live="polite">
              <h2>${esc(x.phases[0].label)}</h2>${paras(x.phases[0].text)}
            </div>
            <div class="pc-controls">
              <button type="button" class="btn btn-outline btn-small" data-prev>${icon("arrowLeft")} Day before</button>
              <button type="button" class="btn btn-outline btn-small" data-play aria-pressed="false">Play the cycle</button>
              <button type="button" class="btn btn-small" data-next>Next day ${icon("arrowRight")}</button>
            </div>
            <p class="pc-note">${esc(x.note)}</p>
            ${texts}
          </div>
        </div>`;
}

// Tap the brain for a feeling, then sort it. No right or wrong answers.
function feelingsInteractive(x) {
  const boxes = x.boxes
    .map(
      ({ id, title }) => `<div class="em-box em-${id}" data-box="${id}" role="group" aria-label="${esc(title)}">
              <h2>${esc(title)}</h2>
              <div class="em-list" data-list></div>
              <button type="button" class="em-put" data-put hidden>Put it here</button>
            </div>`
    )
    .join("\n            ");
  return `
        <div class="interactive tile em" data-feelings data-emotions="${esc(JSON.stringify(x.emotions))}">
          <div class="em-top">
            <div class="em-side">
              <div class="ix-panel" data-panel aria-live="polite">
                ${paras(x.intro)}
              </div>
              <div class="ix-row">
                <p class="ix-count"><span data-count>0</span> of ${x.emotions.length} feelings</p>
                ${resetButton()}
              </div>
            </div>
            <div class="em-maker">
              <button type="button" class="em-brain" data-brain aria-label="Brain: tap to make a feeling">
                <img src="../images/interactives/brain.png" alt="" width="752" height="667" draggable="false" />
              </button>
              <div class="em-pool" data-pool role="group" aria-label="Feelings to sort"></div>
            </div>
          </div>
          <div class="em-boxes">
            ${boxes}
          </div>
          ${textTemplate("intro", paras(x.intro))}
          ${textTemplate("done", paras(x.done))}
        </div>`;
}

const INTERACTIVE_KINDS = {
  frs: frsInteractive,
  begins: beginsInteractive,
  hormone: hormoneInteractive,
  changes: changesInteractive,
  cycle28: cycle28Interactive,
  feelings: feelingsInteractive,
};

function interactivePage(x, index) {
  const root = "../";
  const url = `${SITE}interactives/${x.slug}.html`;
  const others = interactives.map((o, i) => [o, i]).filter(([o]) => o !== x);
  const next = [0, 1, 2].map((n) => others[(index + n) % others.length]);
  const date = x.updated || INTERACTIVES_PUBLISHED;

  const resource = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: x.title,
    description: x.metaDescription,
    image: SITE + x.image,
    url,
    mainEntityOfPage: url,
    inLanguage: "en",
    learningResourceType: "Interactive activity",
    interactivityType: "active",
    datePublished: INTERACTIVES_PUBLISHED,
    dateModified: date,
    author: TEAM,
    publisher: { ...ORG, logo: { "@type": "ImageObject", url: `${SITE}images/base.png` } },
    audience: { "@type": "PeopleAudience", suggestedMinAge: 9 },
  };
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: x.questions.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    head({
      title: `${x.seoTitle || x.title} | Luna`,
      description: x.metaDescription,
      path: `interactives/${x.slug}.html`,
      root,
      extra: `${jsonLd(resource)}\n${jsonLd(faq)}\n    <script src="${root}interactives.js?v=${CSS_VERSION}" defer></script>`,
      ogImage: x.image,
    }) +
    nav(root, "interactives") +
    `
    <main id="main" class="article">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="../interactives.html">${icon("arrowLeft")} All interactives</a>
      </nav>
      <header class="page-hero">
        <div class="hero-card page-hero-card tone-light" style="${accentStyle(x.color)}">
          ${decor(index)}
          <span class="icon-ring">${icon(x.icon)}</span>
          <h1>${esc(x.title)}</h1>
        </div>
        <p class="page-hero-sub">${esc(x.blurb)}</p>
        <p class="article-meta">Interactive · By the Luna team · Updated <time datetime="${date}">${longDate(date)}</time></p>
      </header>
      <div class="article-body ix-body" style="${accentStyle(x.color)}">${INTERACTIVE_KINDS[x.kind](x)}
        <noscript><p class="ix-noscript">This activity needs JavaScript. You can still read the questions and answers below.</p></noscript>
        ${sourceLink(x.source)}
      </div>

      <section class="section ix-questions" aria-labelledby="ix-q-title">
        <div class="container narrow">
          <header class="section-head">
            <p class="eyebrow">Question box</p>
            <h2 id="ix-q-title">Questions about this</h2>
          </header>
          <div class="qa-list">
            ${x.questions.map((item) => qa(item)).join("\n            ")}
          </div>
        </div>
      </section>

      <section class="section section-white" aria-labelledby="more-title">
        <div class="container">
          <h2 class="more-title" id="more-title">More interactives</h2>
          <div class="learn-grid">
          ${next.map(([o, i]) => interactiveCard(o, root, i)).join("\n          ")}
          </div>
        </div>
      </section>
${downloadBand(root, "download", SEE_MORE)}
    </main>` +
    footer(root)
  );
}

function interactivesHub() {
  const root = "";
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: interactives.map((x, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE}interactives/${x.slug}.html`,
      name: x.title,
    })),
  };
  return (
    head({
      title: "Interactives: Puberty & Period Activities for Teens | Luna",
      description:
        "Hands-on puberty and period activities for teens and tweens: a labeled body diagram, how hormones work, the changes of puberty, a 28-day cycle wheel, and feelings.",
      path: "interactives.html",
      root,
      extra: jsonLd(list),
    }) +
    nav(root, "interactives") +
    `
    <main id="main">
      <section class="page-hero">
        <div class="hero-card page-hero-card tone-light" style="${accentStyle("primary")}">
          ${decor(4)}
          <span class="icon-ring">${icon("lightbulbOn")}</span>
          <h1>Learn by doing</h1>
        </div>
        <p class="page-hero-sub">Tap, drag and explore your way through puberty and the menstrual cycle.</p>
      </section>
      <section class="section">
        <div class="container">
          <div class="learn-grid">
          ${interactives.map((x, i) => interactiveCard(x, root, i, "h2")).join("\n          ")}
          </div>
          <p class="center"><a class="btn btn-outline" href="learn.html">Read the lessons ${icon("arrowRight")}</a></p>
        </div>
      </section>
${downloadBand(root, "download", { ...SEE_MORE, text: "Luna has more lessons like these, plus a period tracker made for teens and tweens." })}
    </main>` +
    footer(root)
  );
}

/* ----------------------------------------------------------------- legal */

function legalPage(slug, title, description) {
  const root = "";
  const inner = readFileSync(join(here, "content", `${slug}.html`), "utf8");
  return (
    head({ title, description, path: `${slug}.html`, root }) +
    nav(root, slug) +
    `
    <main id="main" class="legal tile">
${inner}
    </main>` +
    footer(root)
  );
}

/* ------------------------------------------------------------------- 404 */

// GitHub Pages serves this for any missing path, at any depth, so links are
// root-relative.
function notFoundPage() {
  const root = "/";
  return (
    head({
      title: "Page not found | Luna",
      description: "That page doesn't exist. Try Luna's lessons, the Question Box, or the home page.",
      path: "404.html",
      root,
      noindex: true,
    }) +
    nav(root, "") +
    `
    <main id="main">
      <section class="page-hero">
        <div class="hero-card page-hero-card tone-light" style="${accentStyle("purple")}">
          ${decor(3)}
          <span class="icon-ring">${icon("cloudQuestion")}</span>
          <h1>We can't find that page</h1>
        </div>
        <p class="page-hero-sub">It may have moved. Here are some good places to start.</p>
      </section>
      <section class="section">
        <div class="container">
          <div class="learn-grid">
          ${articles.slice(0, 2).map((a, i) => learnCard(a, root, i)).join("\n          ")}
          ${questionBoxCard(root, 2)}
          </div>
        </div>
      </section>
${downloadBand(root)}
    </main>` +
    footer(root)
  );
}

/* ----------------------------------------------------------------- build */

write("index.html", homePage());
write("features.html", featuresPage());
write("parents.html", parentsPage());
write("learn.html", learnHub());
articles.forEach((a, i) => write(`learn/${a.slug}.html`, articlePage(a, i)));
write("interactives.html", interactivesHub());
interactives.forEach((x, i) => write(`interactives/${x.slug}.html`, interactivePage(x, i)));
write("questions.html", questionsPage());
write("404.html", notFoundPage());
write(
  "privacy.html",
  legalPage(
    "privacy",
    "Privacy Policy | Luna Period Tracker",
    "Luna's Privacy Policy: what we collect, why we collect it, and your rights. Luna never sells your data and never shows ads."
  )
);
write(
  "health-data-privacy.html",
  legalPage(
    "health-data-privacy",
    "Consumer Health Data Privacy Policy | Luna Period Tracker",
    "Luna's Consumer Health Data Privacy Policy for Washington and Nevada residents: the health data we collect, how we use and share it, and your rights."
  )
);
write(
  "terms.html",
  legalPage(
    "terms",
    "Terms of Service | Luna Period Tracker",
    "Luna's Terms of Service: who can use the app, subscriptions, your content, and the rules we all agree to."
  )
);

const pages = [
  ["", "monthly"],
  ["features.html", "monthly"],
  ["parents.html", "monthly"],
  ["learn.html", "monthly"],
  ...articles.map((a) => [`learn/${a.slug}.html`, "yearly", updated(a)]),
  ["interactives.html", "monthly"],
  ...interactives.map((x) => [`interactives/${x.slug}.html`, "yearly", INTERACTIVES_PUBLISHED]),
  ["questions.html", "monthly"],
  ["privacy.html", "yearly"],
  ["health-data-privacy.html", "yearly"],
  ["terms.html", "yearly"],
];
const today = new Date().toISOString().slice(0, 10);
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    ([p, freq, lastmod = today]) => `  <url>
    <loc>${SITE}${p}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${freq}</changefreq>
  </url>`
  )
  .join("\n")}
</urlset>
`
);

// Plain-text overview for AI assistants (https://llmstxt.org).
write(
  "llms.txt",
  `# Luna Period Tracker for Teens

> Luna is a period tracker app for teens, tweens, and anyone starting their period, made by Dotty Apps LLC for iOS and Android. It has cycle predictions designed for young, still-irregular cycles, prep-day reminders before a period is due, symptom, flow and mood logging, interactive lessons, and a Question Box of answers to common period and puberty questions. Luna has no ads and never sells user data. A parent or guardian can optionally link to a child's Luna to see upcoming periods; the child's notes stay private. Luna+ is an optional subscription that adds backup, photo backgrounds and stickers, and covers a linked child's backup.

Also listed as: ${APP_ALSO_KNOWN_AS.filter((n) => n !== "Luna").map((n) => `"${n}"`).join(", ")} (App Store id1607897488, Google Play com.evolutus.luna). Developer: Dotty Apps LLC.

Not affiliated with other apps named Luna.

Contact: ${CONTACT}

## App

- [Home](${SITE}): what Luna is, who it's for, and an FAQ
- [Features](${SITE}features.html): everything the app does
- [For parents](${SITE}parents.html): how parent linking works and what parents can and can't see
- [App Store](${APP_STORE})
- [Google Play](${PLAY_STORE})

## Learn

Lessons for teens and pre-teens, written in plain words and copied from the app's Learn tab.

${articles.map((a) => `- [${a.title}](${SITE}learn/${a.slug}.html): ${a.metaDescription || a.blurb}`).join("\n")}
- [Question Box](${SITE}questions.html): ${questionSections.reduce((n, s) => n + s.items.length, 0)} questions about ${questionSections.map((s) => s.title.toLowerCase()).join(", ")}

## Interactives

Hands-on activities about puberty and the menstrual cycle, each with a short set of questions and answers.

${interactives.map((x) => `- [${x.title}](${SITE}interactives/${x.slug}.html): ${x.metaDescription}`).join("\n")}

## Policies

- [Privacy Policy](${SITE}privacy.html)
- [Consumer Health Data Privacy Policy](${SITE}health-data-privacy.html)
- [Terms of Service](${SITE}terms.html)
`
);
