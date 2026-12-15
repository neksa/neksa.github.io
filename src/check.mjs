import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function resolveOutDir() {
  const idx = process.argv.indexOf("--out");
  if (idx !== -1 && process.argv[idx + 1]) {
    return path.resolve(ROOT, process.argv[idx + 1]);
  }
  return path.join(ROOT, "dist");
}

const DIST_DIR = resolveOutDir();
const MANAGED_SUBDIRS = new Set(["research", "writing", "projects"]);
const MANAGED_ROOT_HTML = new Set(["index.html", "404.html"]);

function collectManagedHtml(baseDir) {
  const out = [];
  for (const name of MANAGED_ROOT_HTML) {
    const p = path.join(baseDir, name);
    if (fs.existsSync(p)) out.push(p);
  }
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".html")) out.push(full);
    }
  }
  for (const sub of MANAGED_SUBDIRS) {
    const p = path.join(baseDir, sub);
    if (fs.existsSync(p)) walk(p);
  }
  return out;
}

if (!fs.existsSync(DIST_DIR)) {
  console.error(`Error: ${DIST_DIR} does not exist. Run npm run build first.`);
  process.exit(1);
}

const htmlFiles = collectManagedHtml(DIST_DIR);
const errors = [];

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  const relFile = path.relative(DIST_DIR, file);

  if (html.includes("undefined")) {
    errors.push(`${relFile}: contains literal "undefined"`);
  }

  const linkRegex = /\b(?:href|src)="([^"]+)"/g;
  let m;
  while ((m = linkRegex.exec(html)) !== null) {
    const target = m[1];
    if (
      target.startsWith("http://") ||
      target.startsWith("https://") ||
      target.startsWith("mailto:") ||
      target.startsWith("#")
    ) {
      continue;
    }

    const cleanTarget = target.split("#")[0].split("?")[0];
    if (!cleanTarget) continue;

    const resolved = path.resolve(path.dirname(file), cleanTarget);
    const existsExact = fs.existsSync(resolved);
    const existsIndex =
      fs.existsSync(resolved) &&
      fs.statSync(resolved).isDirectory() &&
      fs.existsSync(path.join(resolved, "index.html"));

    if (!existsExact || (fs.statSync(resolved).isDirectory() && !existsIndex)) {
      errors.push(`${relFile}: broken local link "${target}"`);
    }
  }
}

const rssPath = path.join(DIST_DIR, "rss.xml");
if (!fs.existsSync(rssPath)) {
  errors.push("Missing rss.xml");
} else {
  const rss = fs.readFileSync(rssPath, "utf8");
  if (!rss.includes("<rss version=\"2.0\">") || !rss.includes("<item>")) {
    errors.push("rss.xml is missing expected RSS elements");
  }
}

if (errors.length > 0) {
  console.error("Verification failed:");
  for (const err of errors) console.error(" - " + err);
  process.exit(1);
}

console.log(
  `Verification passed: ${htmlFiles.length} HTML pages checked, 0 broken local links, RSS valid.`
);
