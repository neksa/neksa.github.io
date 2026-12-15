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
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,600;1,6..72,400&display=swap" rel="stylesheet">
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
      <a class="brand" href="${prefix}">
        <span class="brand-mark" aria-hidden="true">AG</span>
        <span>${escapeHtml(profile.shortName)}</span>
      </a>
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
      <div>${escapeHtml(profile.fullName)} (${escapeHtml(profile.shortName)})</div>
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

function renderPaperCard(paper) {
  const doiUrl = `https://doi.org/${paper.doi}`;
  return `<article class="paper-item">
    <h3 class="paper-title">${escapeHtml(paper.title)}</h3>
    <p class="paper-meta">${escapeHtml(paper.authors)} (${paper.year}). <span class="paper-venue">${escapeHtml(paper.venue)}</span>.</p>
    <p class="paper-takeaway">${escapeHtml(paper.takeaway)}</p>
    <a class="doi-link" href="${escapeHtml(doiUrl)}" target="_blank" rel="noopener noreferrer">DOI: ${escapeHtml(paper.doi)} &rarr;</a>
  </article>`;
}

function renderEssayCard(post, prefix) {
  const tagsAttr = [post.category, ...post.tags].join("|");
  const tagsHtml = post.tags
    .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
    .join("");
  return `<article class="card" data-filter-group="writing" data-filter-tags="${escapeHtml(tagsAttr)}">
    <div class="card-meta">
      <span class="badge">${escapeHtml(post.category)}</span>
      <span class="meta-date">${escapeHtml(formatDate(post.date))} &middot; ${post.readingMinutes} min read</span>
    </div>
    <h3><a href="${prefix}writing/${escapeHtml(post.slug)}/">${escapeHtml(post.title)}</a></h3>
    <p>${escapeHtml(post.summary)}</p>
    <div class="tag-row">${tagsHtml}</div>
  </article>`;
}

function renderProjectCard(project) {
  const badgeClass = project.category === "Mini-Game" ? "badge badge-amber" : "badge";
  const linksHtml = project.links
    .map((l) => {
      const cls = l.primary ? "project-link is-primary" : "project-link";
      return `<a class="${cls}" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)}</a>`;
    })
    .join("");
  const highlightsHtml = project.highlights
    .map((h) => `<li>${escapeHtml(h)}</li>`)
    .join("");
  const tagsHtml = project.tags
    .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
    .join("");
  const filterTokens = [project.category, ...project.tags].join("|");

  return `<article class="card" data-filter-group="projects" data-filter-tags="${escapeHtml(filterTokens)}">
    <div class="card-meta">
      <span class="${badgeClass}">${escapeHtml(project.category)}</span>
      <span class="meta-date">${escapeHtml(project.status)}</span>
    </div>
    <h3>${escapeHtml(project.name)}</h3>
    <p>${escapeHtml(project.description)}</p>
    <ul class="card-list">${highlightsHtml}</ul>
    <div class="project-links">${linksHtml}</div>
    <div class="tag-row">${tagsHtml}</div>
  </article>`;
}

function buildHomePage(profile, research, posts, projectsData) {
  const bioHtml = profile.bio.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
  const themesHtml = profile.focusThemes
    .map((t) => `<span class="theme-pill">${escapeHtml(t)}</span>`)
    .join("");

  const affilsHtml = profile.affiliations
    .map(
      (a) => `<li>
        <div class="affil-org">${escapeHtml(a.org)}</div>
        <div class="affil-role">${escapeHtml(a.role)}</div>
        <div class="affil-focus">${escapeHtml(a.focus)}</div>
      </li>`
    )
    .join("");

  const extLinksHtml = profile.links
    .map(
      (l) => `<a class="ext-link" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">
        ${escapeHtml(l.label)}
        <span>${escapeHtml(l.handle)}</span>
      </a>`
    )
    .join("");

  const researchCards = research.areas
    .map((area) => {
      const topPaper = area.papers[0];
      return `<article class="card">
        <div class="card-meta">
          <span class="badge">${escapeHtml(area.tag)}</span>
          <span class="meta-date">${area.papers.length} selected papers</span>
        </div>
        <h3><a href="./research/#${escapeHtml(area.id)}">${escapeHtml(area.name)}</a></h3>
        <p>${escapeHtml(area.summary)}</p>
        <div class="paper-item">
          <div class="paper-meta">Highlight (${topPaper.year}, ${escapeHtml(topPaper.venue)})</div>
          <div class="paper-takeaway">${escapeHtml(topPaper.title)}</div>
          <a class="doi-link" href="https://doi.org/${escapeHtml(topPaper.doi)}" target="_blank" rel="noopener noreferrer">DOI: ${escapeHtml(topPaper.doi)} &rarr;</a>
        </div>
      </article>`;
    })
    .join("");

  const essaysGrid = posts.map((post) => renderEssayCard(post, "./")).join("");
  const featuredProjects = projectsData.projects
    .slice(0, 4)
    .map((p) => renderProjectCard(p))
    .join("");

  const bodyHtml = `
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <p class="eyebrow">${escapeHtml(profile.title)}</p>
          <h1>${escapeHtml(profile.fullName)}</h1>
          <p class="hero-subtitle">${escapeHtml(profile.tagline)}</p>
          <div class="hero-bio">${bioHtml}</div>
          <div class="hero-actions">
            <a class="btn btn-primary" href="./research/">Explore research</a>
            <a class="btn" href="./writing/">Read essays</a>
            <a class="btn" href="./projects/">Projects &amp; games</a>
          </div>
          <div class="themes-strip" aria-label="Core topics">
            ${themesHtml}
          </div>
        </div>
        <aside class="profile-card" aria-label="Affiliations and links">
          <h2>Background &amp; Affiliations</h2>
          <ul class="affiliation-list">${affilsHtml}</ul>
          <div class="external-links">${extLinksHtml}</div>
        </aside>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <h2>Research highlights by area</h2>
          <a class="section-link" href="./research/">All areas &amp; papers &rarr;</a>
        </div>
        <div class="grid-2">${researchCards}</div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <h2>Writing &amp; technical opinions</h2>
          <a class="section-link" href="./writing/">Filter by topic &rarr;</a>
        </div>
        <div class="grid-2">${essaysGrid}</div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <h2>Personal projects, games &amp; resources</h2>
          <a class="section-link" href="./projects/">All ${projectsData.projects.length} projects &rarr;</a>
        </div>
        <div class="grid-2">${featuredProjects}</div>
      </div>
    </section>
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
    `<button type="button" class="filter-btn is-active" data-filter="all" aria-pressed="true">All areas (${research.areas.length})</button>`,
    ...research.areas.map(
      (a) =>
        `<button type="button" class="filter-btn" data-filter="${escapeHtml(a.id)}" aria-pressed="false">${escapeHtml(a.tag)}</button>`
    )
  ].join("");

  const areaBlocks = research.areas
    .map((area) => {
      const bullets = area.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("");
      const papers = area.papers.map(renderPaperCard).join("");
      return `<section class="area-block" id="${escapeHtml(area.id)}" data-filter-group="research" data-filter-tags="${escapeHtml(area.id)}">
        <div class="area-header">
          <div><span class="badge">${escapeHtml(area.tag)}</span></div>
          <h2>${escapeHtml(area.name)}</h2>
          <p>${escapeHtml(area.summary)}</p>
        </div>
        <ul class="card-list">${bullets}</ul>
        <div class="paper-list">${papers}</div>
      </section>`;
    })
    .join("");

  const scholarLink = profile.links.find((l) => l.label === "Google Scholar");

  const bodyHtml = `
    <div class="container">
      <header class="page-intro">
        <p class="eyebrow">Research profile</p>
        <h1>Research highlights by area</h1>
        <p>${escapeHtml(research.intro)}</p>
        ${
          scholarLink
            ? `<div class="hero-actions"><a class="btn" href="${escapeHtml(scholarLink.url)}" target="_blank" rel="noopener noreferrer">Full publication list on Google Scholar &rarr;</a></div>`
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

  const cards = posts.map((post) => renderEssayCard(post, "../")).join("");

  const bodyHtml = `
    <div class="container">
      <header class="page-intro">
        <p class="eyebrow">Writing &amp; opinions</p>
        <h1>Notes on biomolecular AI, data integrity, and research systems</h1>
        <p>Essays on agentic research architectures, reproducibility, genomic privacy, out-of-distribution evaluation, assay contextualization, and scaling bottlenecks.</p>
      </header>
      <div class="filter-bar" data-filter-bar="writing" role="group" aria-label="Filter essays by category">
        ${filterBtns}
      </div>
      <div class="grid-2">${cards}</div>
    </div>
  `;

  return pageShell({
    title: "Writing",
    description: "Essays and technical opinions by Alex Goncearenco on biomolecular AI, reproducibility, privacy, and drug discovery.",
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

  const tagsHtml = post.tags
    .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
    .join("");

  const diagramHtml = post.diagram ? renderDiagram(post.diagram) : "";
  const prevPost = index < posts.length - 1 ? posts[index + 1] : null;
  const nextPost = index > 0 ? posts[index - 1] : null;

  const bodyHtml = `
    <div class="container article-layout">
      <article class="prose">
        <header class="article-header">
          <div class="card-meta">
            <span class="badge">${escapeHtml(post.category)}</span>
            <a class="meta-date" href="../">&larr; All writing</a>
          </div>
          <h1>${escapeHtml(post.title)}</h1>
          <p class="article-summary">${escapeHtml(post.summary)}</p>
          <div class="article-meta">
            <span>${escapeHtml(profile.shortName)}</span>
            <span>&middot;</span>
            <time datetime="${escapeHtml(post.date)}">${escapeHtml(formatDate(post.date))}</time>
            <span>&middot;</span>
            <span>${post.readingMinutes} min read</span>
          </div>
          <div class="tag-row" style="margin-top:0.85rem;">${tagsHtml}</div>
        </header>
        ${diagramHtml}
        ${post.html}
        <nav class="article-nav" aria-label="Adjacent essays">
          <div>${
            prevPost
              ? `<a href="../${escapeHtml(prevPost.slug)}/">&larr; ${escapeHtml(prevPost.title)}</a>`
              : `<a href="../">&larr; Back to all writing</a>`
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

  const cards = projectsData.projects.map(renderProjectCard).join("");

  const bodyHtml = `
    <div class="container">
      <header class="page-intro">
        <p class="eyebrow">Personal projects</p>
        <h1>Mini-games, educational resources, and open tools</h1>
        <p>${escapeHtml(projectsData.intro)}</p>
      </header>
      <div class="filter-bar" data-filter-bar="projects" role="group" aria-label="Filter projects by category">
        ${filterBtns}
      </div>
      <div class="grid-2">${cards}</div>
    </div>
  `;

  return pageShell({
    title: "Projects",
    description: "Personal projects, interactive protein mini-games, educational reviews, and open pipelines by Alex Goncearenco.",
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
        <p class="eyebrow">404</p>
        <h1>Page not found</h1>
        <p>The page you requested does not exist at this address.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="./">Return to overview</a>
          <a class="btn" href="./writing/">Browse writing</a>
        </div>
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
  <rect width="64" height="64" rx="14" fill="#135d66"/>
  <text x="32" y="41" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="26" font-weight="700" fill="#ffffff">AG</text>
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

  // Copy static assets
  for (const file of fs.readdirSync(ASSETS_DIR)) {
    fs.copyFileSync(path.join(ASSETS_DIR, file), path.join(DIST_DIR, "assets", file));
  }
  writeOut("favicon.svg", FAVICON_SVG);
  writeOut(".nojekyll", "");

  // Build pages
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
