# neksa.github.io

Personal website of Alexander (Alex) Goncearenco, published via GitHub Pages from `master` (`/`).

## Build and preview

Requires Node.js 20 or later. No third-party npm packages are required.

```bash
npm run build   # Regenerate homepage HTML, assets, and rss.xml at repo root
npm run check   # Verify local links and RSS feed
npm run dev     # Build and serve locally at http://127.0.0.1:4173/
```

The build script only updates homepage paths (`index.html`, `404.html`, `favicon.svg`, `rss.xml`, `.nojekyll`, `assets/`, `research/`, `writing/`, `projects/`). It leaves sibling sub-apps such as `domario/` untouched.

## Edit content

- `content/profile.json`: Name, bio, affiliations, focus themes, and links.
- `content/research.json`: Research areas and selected papers with DOIs.
- `content/projects.json`: Personal projects, mini-games, educational resources, and bioinformatics tools.
- `content/writing/*.md`: Technical essays in Markdown with YAML frontmatter.
