/** Display-only spacing: keep title punctuation attached to its neighbouring word. */
export function formatWeeklyTitle(title: string): string {
  return title.trim().replace(/\s+/gu, " ")
    .replace(/ +([™®!?,.:;，。！？、：；）】》])/gu, "\u00a0$1")
    .replace(/([（【《]) +/gu, "$1\u00a0")
    .replace(/ +([&+–—-]) +/gu, "\u00a0$1\u00a0")
    .replace(/([\p{L}\p{N}])([-‐])(?=[\p{L}\p{N}])/gu, "$1\u2060$2\u2060")
}

// Preserve the original title in metadata and accessible text.
export function titleParts(title: string) {
  const index = Math.max(title.lastIndexOf("-"), title.lastIndexOf("——"))
  const split = index > 0 ? index : title.indexOf("：")
  const mark = title.startsWith("——", split) ? "——" : title.charAt(split)
  const headline = title.slice(split + mark.length)
  if (split < 1 || split > 38 || headline.length < 5 || !/[\u4e00-\u9fff]/u.test(headline)) {
    return { kicker: "", mark: "", headline: title }
  }
  return { kicker: title.slice(0, split), mark, headline }
}
