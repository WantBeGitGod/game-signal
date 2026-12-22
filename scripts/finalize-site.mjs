import { parse } from "parse5"
import { checkPage } from "./public-content.mjs"
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs"
import { join, sep } from "node:path"

const root = ".output/public"
const read = path => readFileSync(join(root, path), "utf8")
const write = (path, value) => writeFileSync(join(root, path), value)
const production = process.env.NUXT_PUBLIC_PREVIEW === "false"
const origin = "https://ngamesign.com"

// The publication ledger is recorded after push. The static snapshot must
// describe the issue in this build, even while the ledger is one issue behind.
const manifest = JSON.parse(read("data/manifest.json"))
const status = JSON.parse(read("data/status.json"))
if (manifest.latest_issue) {
  if (!manifest.issues.includes(manifest.latest_issue) || !existsSync(join(root, "issues", manifest.latest_issue, "index.html"))) {
    throw new Error("Latest issue is missing from the generated site")
  }
  status.latest_issue_date = manifest.latest_issue
  write("data/status.json", JSON.stringify(status, null, 2) + "\n")
}
const urls = []
for (const relative of readdirSync(root, { recursive: true })) {
  const file = relative.split(sep).join("/")
  if (!/(^|\/)index\.html$/.test(file) || file.startsWith("cases/") && file !== "cases/index.html") continue
  if (file === "timeline/index.html") continue // Static redirect, excluded from the sitemap.
  const path = "/" + file.slice(0, -"index.html".length)
  const html = read(file)
  checkPage(parse(html), file)
  const head = html.split("</head>")[0]
  if (!head.includes('rel="canonical" href="' + origin + path + '"')) throw new Error("Missing canonical " + path)
  if (/name="robots"[^>]*noindex/.test(head) === production) throw new Error("Unexpected robots policy " + path)
  urls.push(origin + path)
}
const entries = urls.sort().map(url => "  <url><loc>" + url + "</loc></url>").join("\n")
write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + entries + "\n</urlset>\n")
write("robots.txt", "User-agent: *\n" + (production ? "Allow: /\nSitemap: " + origin + "/sitemap.xml\n" : "Disallow: /\n"))
console.log(urls.length, production ? "public URLs" : "preview URLs")
