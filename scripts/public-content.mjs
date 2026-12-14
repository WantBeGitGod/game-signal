import { unified } from "unified"
import markdown from "remark-parse"
import mdc from "remark-mdc"
import { parse } from "yaml"

const parser = unified().use(markdown).use(mdc)
const prose = new Set(["root","paragraph","text","heading","blockquote","emphasis","strong","list","listItem",
  "inlineCode","code","break","thematicBreak","link","image","definition","linkReference"])

// Validate after Markdown decoding. A URL can be syntactically valid but unsuitable for a public link.
export function publicUrl(value, image = false) {
  if (typeof value !== "string" || !value || /[\u0000-\u0020\u007f\\]/u.test(value)) return false
  if (/^\/(?!\/)/u.test(value) || value.startsWith("#")) {
    if (!image) return true
    return /^\/images\/[\w./-]+\.(?:png|jpe?g|webp|avif)$/iu.test(value) && !value.includes("..")
  }
  try {
    const url = new URL(value)
    return !image && url.protocol === "https:" && !url.username && !url.password
  } catch { return false }
}

export function checkArticle(file, source) {
  const header = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(source)
  if (!header) throw Error("Missing metadata in " + file)
  const meta = parse(header[1], { maxAliasCount: 0 })
  if (typeof meta.title !== "string" || !meta.title.trim() || /[\r\n<>]|\{\{/u.test(meta.title)) {
    throw Error("Expected a plain title in " + file)
  }
  if (meta.cover_image_url && !publicUrl(meta.cover_image_url)) throw Error("Invalid cover in " + file)
  const body = source.slice(header[0].length)
  function visit(node) {
    const span = node.type === "textComponent" && node.name === "span"
    const location = file + ":" + (header[0].split("\n").length - 1 + node.position.start.line)
    if ((!prose.has(node.type) && !span) || Object.keys(node.attributes || {}).length ||
        Object.keys(node.data?.hProperties || {}).length) throw Error("Unsupported markup at " + location)
    // The exact legacy line is separately fingerprinted in checkCopy.
    const legacy = file === "content/articles/mistfall-hunter.md" && node.type === "link" && node.url === "../DailyStars/2026-07-30.yaml"
    if (node.url !== undefined && !legacy && !publicUrl(node.url, node.type === "image")) throw Error("Invalid link at " + location)
    node.children?.forEach(visit)
  }
  visit(parser.parse(body))
}

// Inspect the emitted document too. This covers source links from public JSON and generated components.
export function checkPage(document, file) {
  function walk(node) {
    for (const {name, value} of node.attrs || []) {
      if (/^on/i.test(name)) throw Error("Unexpected inline handler in " + file)
      if (!["href","src","action","formaction"].includes(name)) continue
      if (name === "href" && /^http:\/\/www\.gamespark\.jp\/article\/\d{4}\/\d{2}\/\d{2}\/\d+\.html$/.test(value)) continue
      if (name === "href" && file === "articles/mistfall-hunter/index.html" && value === "../DailyStars/2026-07-30.yaml") continue
      if (!publicUrl(value)) throw Error("Unexpected " + name + " on " + node.tagName + " in " + file)
    }
    node.childNodes?.forEach(walk)
  }
  walk(document)
}
