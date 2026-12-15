import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  escapeHtml,
  parseFrontmatter,
  renderMarkdown,
  estimateReadingMinutes
} from "./markdown.mjs";
import { renderDiagram } from "./diagrams.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CONTENT_DIR = path.join(ROOT, "content");
const WRITING_DIR = path.join(CONTENT_DIR, "writing");
const ASSETS_DIR = path.join(ROOT, "src", "assets");

function resolveOutDir() {
  const idx = process.argv.indexOf("--out");
  if (idx !== -1 && process.argv[idx + 1]) {
    return path.resolve(ROOT, process.argv[idx + 1]);
  }
  return path.join(ROOT, "dist");
}

const DIST_DIR = resolveOutDir();
const MANAGED_DIRS = ["assets", "research", "writing", "projects"];
const MANAGED_FILES = ["index.html", "404.html", "favicon.svg", "rss.xml", ".nojekyll"];

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeOut(relPath, content) {
  const full = path.join(DIST_DIR, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
}

function formatDate(isoDate) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC"
  });
}

function loadPosts() {
  const files = fs
    .readdirSync(WRITING_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort();

  const posts = files.map((file) => {
    const raw = fs.readFileSync(path.join(WRITING_DIR, file), "utf8");
    const { meta, body } = parseFrontmatter(raw);
    const { html, headings } = renderMarkdown(body);
    const slug = meta.slug || file.replace(/\.md$/, "");
    const readingMinutes = estimateReadingMinutes(body);
    return {
      title: meta.title || slug,
      slug,
      date: meta.date || "2026-01-01",
      category: meta.category || "Essay",
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      summary: meta.summary || "",
      diagram: meta.diagram || "",
      readingMinutes,
      html,
      headings
    };
  });

  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

function pageShell({
  title,
  description,
  activeNav,
  depth = 0,
  profile,
  bodyHtml
}) {
  const prefix = depth === 0 ? "./" : "../".repeat(depth);
  const fullTitle =
    title === profile.shortName
      ? `${profile.fullName} | ${profile.title}`
      : `${title} | ${profile.shortName}`;

  const navItems = [
    { key: "home", label: "Overview", href: `${prefix}` },
    { key: "research", label: "Research", href: `${prefix}research/` },
    { key: "writing", label: "Writing", href: `${prefix}writing/` },
    { key: "projects", label: "Projects", href: `${prefix}projects/` }
  ];

  const navHtml = navItems
    .map((item) => {
      const current = item.key === activeNav ? ' aria-current="page"' : "";
      return `<a href="${item.href}"${current}>${item.label}</a>`;
    })
    .join("");

  const footerLinks = profile.links
    .map(
      (l) =>
        `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)}</a>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta property="og:title" content="${escapeHtml(fullTitle)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:type" content="website">
  <link rel="icon" type="image/svg+xml" href="${prefix}favicon.svg">
  <link rel="alternate" type="application/rss+xml" title="${escapeHtml(profile.shortName)} Writing" href="${prefix}rss.xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${prefix}assets/styles.css">
  <script>
    (function () {
      try {
        var saved = localStorage.getItem("theme");
        var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
        document.documentElement.setAttribute("data-theme", saved || (prefersDark ? "dark" : "light"));
      } catch (_) {}
    })();
  </script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="${prefix}">${escapeHtml(profile.shortName)}</a>
      <div class="nav-group">
        <nav class="site-nav" aria-label="Primary">
          ${navHtml}
        </nav>
        <button type="button" class="theme-toggle" data-theme-toggle>Dark</button>
      </div>
    </div>
  </header>
  <main id="main">
    ${bodyHtml}
  </main>
  <footer class="site-footer">
    <div class="container footer-inner">
      <div>${escapeHtml(profile.fullName)}</div>
      <div class="footer-links">
        ${footerLinks}
        <a href="${prefix}rss.xml">RSS</a>
      </div>
    </div>
  </footer>
  <script src="${prefix}assets/app.js" defer></script>
</body>
</html>`;
}

function renderPaperRow(paper) {
  const linkHtml = paper.doi
    ? `<a class="doi-link" href="${escapeHtml(`https://doi.org/${paper.doi}`)}" target="_blank" rel="noopener noreferrer">doi:${escapeHtml(paper.doi)}</a>`
    : paper.url
      ? `<a class="doi-link" href="${escapeHtml(paper.url)}" target="_blank" rel="noopener noreferrer">Link &rarr;</a>`
      : "";
  return `<li class="paper-row">
    <h3 class="paper-title">${escapeHtml(paper.title)}</h3>
    <p class="paper-authors">${escapeHtml(paper.authors)} (${paper.year}). <span class="paper-venue">${escapeHtml(paper.venue)}</span>.</p>
    <p class="paper-takeaway">${escapeHtml(paper.takeaway)}</p>
    ${linkHtml}
  </li>`;
}

function renderPostRow(post, prefix) {
  const tagsAttr = [post.category, ...post.tags].join("|");
  return `<li class="post-row" data-filter-group="writing" data-filter-tags="${escapeHtml(tagsAttr)}">
    <time class="post-date" datetime="${escapeHtml(post.date)}">${escapeHtml(formatDate(post.date))}</time>
    <div>
      <h3 class="item-title">
        <a href="${prefix}writing/${escapeHtml(post.slug)}/">${escapeHtml(post.title)}</a>
        <span class="post-cat">${escapeHtml(post.category)}</span>
      </h3>
      <p class="item-desc">${escapeHtml(post.summary)}</p>
    </div>
  </li>`;
}

function renderProjectRow(project, compact = false, prefix = "./") {
  const filterTokens = [project.category, ...project.tags].join("|");
  const linksHtml =
    project.links && project.links.length > 0
      ? `<div class="item-links">${project.links
          .map((l) => {
            const isExternal = /^https?:\/\//.test(l.url);
            const href = isExternal ? l.url : `${prefix}${l.url.replace(/^\.\//, "")}`;
            const attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : ' target="_blank"';
            return `<a href="${escapeHtml(href)}"${attrs}>${escapeHtml(l.label)} &rarr;</a>`;
          })
          .join("")}</div>`
      : "";

  const bulletsHtml =
    !compact && project.highlights && project.highlights.length > 0
      ? `<ul class="item-bullets">${project.highlights
          .map((h) => `<li>${escapeHtml(h)}</li>`)
          .join("")}</ul>`
      : "";

  return `<li class="ruled-item" data-filter-group="projects" data-filter-tags="${escapeHtml(filterTokens)}">
    <div class="item-top">
      <h3 class="item-title">${escapeHtml(project.name)}</h3>
      <span class="item-meta">${escapeHtml(project.category)} &middot; ${escapeHtml(project.status)}</span>
    </div>
    <p class="item-desc">${escapeHtml(compact ? project.tagline : project.description)}</p>
    ${bulletsHtml}
    ${linksHtml}
  </li>`;
}

function buildHomePage(profile, research, posts, projectsData) {
  const bioHtml = profile.bio.map((p) => `<p>${escapeHtml(p)}</p>`).join("");

  const linksHtml = profile.links
    .map(
      (l) =>
        `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)}<span class="link-hint">(${escapeHtml(l.handle)})</span></a>`
    )
    .join("");

  const expRows = profile.affiliations
    .map(
      (a) => `<li class="exp-row">
        <div class="exp-sector">${escapeHtml(a.sector)}<div class="exp-period">${escapeHtml(a.period || "")}</div></div>
        <div>
          <div class="exp-org">${escapeHtml(a.org)} <span class="exp-role">&middot; ${escapeHtml(a.role)}</span></div>
          <p class="exp-focus">${escapeHtml(a.focus)}</p>
        </div>
      </li>`
    )
    .join("");

  const eduRows = (profile.education || [])
    .map(
      (e) => `<li class="exp-row">
        <div class="exp-sector">${escapeHtml(e.year)}</div>
        <div>
          <div class="exp-org">${escapeHtml(e.degree)} <span class="exp-role">&middot; ${escapeHtml(e.institution)}</span></div>
          <p class="exp-focus">${escapeHtml(e.focus)}</p>
        </div>
      </li>`
    )
    .join("");

  const researchRows = research.areas
    .map((area) => {
      const top = area.papers[0];
      return `<li class="ruled-item">
        <div class="item-top">
          <h3 class="item-title"><a href="./research/#${escapeHtml(area.id)}">${escapeHtml(area.name)}</a></h3>
          <span class="item-meta">${area.papers.length} papers</span>
        </div>
        <p class="item-desc">${escapeHtml(area.summary)}</p>
        <p class="item-note">Representative paper: ${escapeHtml(top.title)} (${escapeHtml(top.venue)}, ${top.year}) &middot; <a class="doi-link" href="https://doi.org/${escapeHtml(top.doi)}" target="_blank" rel="noopener noreferrer">doi:${escapeHtml(top.doi)}</a></p>
      </li>`;
    })
    .join("");

  const postRows = posts.map((post) => renderPostRow(post, "./")).join("");

  const featuredIds = [
    "pinder-plinder",
    "domario",
    "cofold-review",
    "openfda-faers",
    "pseudo-optical-nn"
  ];
  const featuredProjects = featuredIds
    .map((id) => projectsData.projects.find((p) => p.id === id))
    .filter(Boolean)
    .map((p) => renderProjectRow(p, true, "./"))
    .join("");

  const bodyHtml = `
    <div class="container">
      <section class="hero">
        <p class="kicker">${escapeHtml(profile.kicker)}</p>
        <h1>${escapeHtml(profile.fullName)}</h1>
        <p class="hero-lead">${escapeHtml(profile.tagline)}</p>
        <div class="hero-bio">${bioHtml}</div>
        <div class="inline-links">${linksHtml}</div>
      </section>

      <section class="section">
        <div class="section-head">
          <h2>Experience</h2>
        </div>
        <ul class="exp-list">${expRows}</ul>
      </section>

      <section class="section">
        <div class="section-head">
          <h2>Education</h2>
        </div>
        <ul class="exp-list">${eduRows}</ul>
      </section>

      <section class="section">
        <div class="section-head">
          <h2>Research highlights</h2>
          <a class="section-more" href="./research/">All areas &amp; papers &rarr;</a>
        </div>
        <ul class="ruled-list">${researchRows}</ul>
      </section>

      <section class="section">
        <div class="section-head">
          <h2>Writing</h2>
          <a class="section-more" href="./writing/">Filter by topic &rarr;</a>
        </div>
        <ul class="ruled-list">${postRows}</ul>
      </section>

      <section class="section">
        <div class="section-head">
          <h2>Selected projects &amp; earlier work</h2>
          <a class="section-more" href="./projects/">All ${projectsData.projects.length} projects &rarr;</a>
        </div>
        <ul class="ruled-list">${featuredProjects}</ul>
      </section>
    </div>
  `;

  return pageShell({
    title: profile.shortName,
    description: `${profile.fullName}: ${profile.tagline}`,
    activeNav: "home",
    depth: 0,
    profile,
    bodyHtml
  });
}

function buildResearchPage(profile, research) {
  const filterBtns = [
    `<button type="button" class="filter-btn is-active" data-filter="all" aria-pressed="true">All (${research.areas.length})</button>`,
    ...research.areas.map(
      (a) =>
        `<button type="button" class="filter-btn" data-filter="${escapeHtml(a.id)}" aria-pressed="false">${escapeHtml(a.tag)}</button>`
    )
  ].join("");

  const areaBlocks = research.areas
    .map((area) => {
      const bullets = area.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("");
      const papers = area.papers.map(renderPaperRow).join("");
      return `<section class="area-section" id="${escapeHtml(area.id)}" data-filter-group="research" data-filter-tags="${escapeHtml(area.id)}">
        <p class="kicker">${escapeHtml(area.tag)}</p>
        <h2>${escapeHtml(area.name)}</h2>
        <p class="area-summary">${escapeHtml(area.summary)}</p>
        <ul class="item-bullets">${bullets}</ul>
        <ul class="paper-list">${papers}</ul>
      </section>`;
    })
    .join("");

  const scholarLink = profile.links.find((l) => l.label === "Google Scholar");

  const bodyHtml = `
    <div class="container">
      <header class="page-intro">
        <p class="kicker">Research profile</p>
        <h1>Research highlights by area</h1>
        <p>${escapeHtml(research.intro)}</p>
        ${
          scholarLink
            ? `<p class="page-intro-link"><a href="${escapeHtml(scholarLink.url)}" target="_blank" rel="noopener noreferrer">Complete publication list on Google Scholar &rarr;</a></p>`
            : ""
        }
      </header>
      <div class="filter-bar" data-filter-bar="research" role="group" aria-label="Filter research areas">
        ${filterBtns}
      </div>
      ${areaBlocks}
    </div>
  `;

  return pageShell({
    title: "Research",
    description: "Research areas and selected publications of Alexander Goncearenco.",
    activeNav: "research",
    depth: 1,
    profile,
    bodyHtml
  });
}

function buildWritingIndexPage(profile, posts) {
  const categories = Array.from(new Set(posts.map((p) => p.category)));
  const filterBtns = [
    `<button type="button" class="filter-btn is-active" data-filter="all" aria-pressed="true">All (${posts.length})</button>`,
    ...categories.map(
      (cat) =>
        `<button type="button" class="filter-btn" data-filter="${escapeHtml(cat)}" aria-pressed="false">${escapeHtml(cat)}</button>`
    )
  ].join("");

  const rows = posts.map((post) => renderPostRow(post, "../")).join("");

  const bodyHtml = `
    <div class="container">
      <header class="page-intro">
        <p class="kicker">Writing &amp; technical notes</p>
        <h1>Opinions on biomolecular AI, data integrity, and research systems</h1>
        <p>Notes on agentic research architectures, reproducibility, genomic privacy, out-of-distribution evaluation, assay contextualization, and scaling bottlenecks.</p>
      </header>
      <div class="filter-bar" data-filter-bar="writing" role="group" aria-label="Filter essays by category">
        ${filterBtns}
      </div>
      <ul class="ruled-list">${rows}</ul>
    </div>
  `;

  return pageShell({
    title: "Writing",
    description: "Technical notes and opinions by Alex Goncearenco on biomolecular AI, reproducibility, privacy, and drug discovery.",
    activeNav: "writing",
    depth: 1,
    profile,
    bodyHtml
  });
}

function buildEssayPage(profile, post, index, posts) {
  const tocItems = post.headings
    .filter((h) => h.level === 2)
    .map((h) => `<li><a href="#${escapeHtml(h.id)}">${escapeHtml(h.text)}</a></li>`)
    .join("");

  const diagramHtml = post.diagram ? renderDiagram(post.diagram) : "";
  const prevPost = index < posts.length - 1 ? posts[index + 1] : null;
  const nextPost = index > 0 ? posts[index - 1] : null;

  const bodyHtml = `
    <div class="container-wide article-layout">
      <article class="prose">
        <header class="article-header">
          <a class="article-back" href="../">&larr; Writing</a>
          <h1>${escapeHtml(post.title)}</h1>
          <p class="article-summary">${escapeHtml(post.summary)}</p>
          <div class="article-meta">
            <span>${escapeHtml(profile.shortName)}</span>
            <span>&middot;</span>
            <time datetime="${escapeHtml(post.date)}">${escapeHtml(formatDate(post.date))}</time>
            <span>&middot;</span>
            <span>${escapeHtml(post.category)}</span>
            <span>&middot;</span>
            <span>${post.readingMinutes} min read</span>
          </div>
        </header>
        ${diagramHtml}
        ${post.html}
        <nav class="article-nav" aria-label="Adjacent essays">
          <div>${
            prevPost
              ? `<a href="../${escapeHtml(prevPost.slug)}/">&larr; ${escapeHtml(prevPost.title)}</a>`
              : `<a href="../">&larr; All writing</a>`
          }</div>
          <div>${
            nextPost
              ? `<a href="../${escapeHtml(nextPost.slug)}/">${escapeHtml(nextPost.title)} &rarr;</a>`
              : ""
          }</div>
        </nav>
      </article>
      <aside class="toc" aria-label="Table of contents">
        <p class="toc-title">On this page</p>
        <ul>${tocItems}</ul>
      </aside>
    </div>
  `;

  return pageShell({
    title: post.title,
    description: post.summary,
    activeNav: "writing",
    depth: 2,
    profile,
    bodyHtml
  });
}

function buildProjectsPage(profile, projectsData) {
  const categories = Array.from(new Set(projectsData.projects.map((p) => p.category)));
  const filterBtns = [
    `<button type="button" class="filter-btn is-active" data-filter="all" aria-pressed="true">All (${projectsData.projects.length})</button>`,
    ...categories.map(
      (cat) =>
        `<button type="button" class="filter-btn" data-filter="${escapeHtml(cat)}" aria-pressed="false">${escapeHtml(cat)}</button>`
    )
  ].join("");

  const rows = projectsData.projects.map((p) => renderProjectRow(p, false, "../")).join("");

  const bodyHtml = `
    <div class="container">
      <header class="page-intro">
        <p class="kicker">Projects &amp; tools</p>
        <h1>Software, educational resources, mini-games, and earlier work</h1>
        <p>${escapeHtml(projectsData.intro)}</p>
      </header>
      <div class="filter-bar" data-filter-bar="projects" role="group" aria-label="Filter projects by category">
        ${filterBtns}
      </div>
      <ul class="ruled-list">${rows}</ul>
    </div>
  `;

  return pageShell({
    title: "Projects",
    description: "Open-source bioinformatics tools, reproducible pipelines, educational reviews, mini-games, and earlier student projects by Alex Goncearenco.",
    activeNav: "projects",
    depth: 1,
    profile,
    bodyHtml
  });
}

function build404Page(profile) {
  const bodyHtml = `
    <div class="container">
      <header class="page-intro">
        <p class="kicker">404</p>
        <h1>Page not found</h1>
        <p>The page you requested does not exist at this address.</p>
        <p class="page-intro-link"><a href="./">Return to overview &rarr;</a></p>
      </header>
    </div>
  `;

  return pageShell({
    title: "Page not found",
    description: "Page not found.",
    activeNav: "",
    depth: 0,
    profile,
    bodyHtml
  });
}

function buildRss(profile, posts) {
  const base = profile.siteUrl.replace(/\/$/, "");
  const items = posts
    .map(
      (p) => `    <item>
      <title>${escapeHtml(p.title)}</title>
      <link>${base}/writing/${escapeHtml(p.slug)}/</link>
      <guid>${base}/writing/${escapeHtml(p.slug)}/</guid>
      <pubDate>${new Date(`${p.date}T00:00:00Z`).toUTCString()}</pubDate>
      <description>${escapeHtml(p.summary)}</description>
    </item>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeHtml(profile.shortName)} Writing</title>
    <link>${base}/writing/</link>
    <description>${escapeHtml(profile.tagline)}</description>
    <language>en-us</language>
${items}
  </channel>
</rss>
`;
}

const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="#185a63"/>
  <text x="32" y="42" text-anchor="middle" font-family="Georgia, serif" font-size="28" font-weight="600" fill="#fcfbf9">AG</text>
</svg>
`;

export function build() {
  fs.mkdirSync(DIST_DIR, { recursive: true });
  for (const dir of MANAGED_DIRS) {
    fs.rmSync(path.join(DIST_DIR, dir), { recursive: true, force: true });
  }
  for (const file of MANAGED_FILES) {
    fs.rmSync(path.join(DIST_DIR, file), { force: true });
  }
  fs.mkdirSync(path.join(DIST_DIR, "assets"), { recursive: true });

  const profile = readJson(path.join(CONTENT_DIR, "profile.json"));
  const research = readJson(path.join(CONTENT_DIR, "research.json"));
  const projectsData = readJson(path.join(CONTENT_DIR, "projects.json"));
  const posts = loadPosts();

  fs.cpSync(ASSETS_DIR, path.join(DIST_DIR, "assets"), { recursive: true });
  writeOut("favicon.svg", FAVICON_SVG);
  writeOut(".nojekyll", "");

  writeOut("index.html", buildHomePage(profile, research, posts, projectsData));
  writeOut("research/index.html", buildResearchPage(profile, research));
  writeOut("writing/index.html", buildWritingIndexPage(profile, posts));
  writeOut("projects/index.html", buildProjectsPage(profile, projectsData));
  writeOut("404.html", build404Page(profile));
  writeOut("rss.xml", buildRss(profile, posts));

  posts.forEach((post, idx) => {
    writeOut(`writing/${post.slug}/index.html`, buildEssayPage(profile, post, idx, posts));
  });

  const outLabel = path.relative(ROOT, DIST_DIR) || ".";
  console.log(
    `Built static site into ${outLabel}/ (${posts.length} essays, ${research.areas.length} research areas, ${projectsData.projects.length} projects).`
  );
}

build();
