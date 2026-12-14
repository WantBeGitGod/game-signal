import { checkArticle } from "./public-content.mjs"
import { createHash } from "node:crypto"
import { readdirSync, readFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

// A frozen exception applies only to that line in that article, never to a whole file.
const internal = /(?:^|[(/"'\s])(?:\.\.\/)*(?:DailyStars|research-vault|GameKnowledge|GameSignalRuntime)[/\\]|(?:file:\/\/|[A-Z]:[\\/]|\/Users\/|\/home\/)[^\s)]+|knowledge_retrieval|编辑复核[：:]|私有草稿|仅供私有研究|不进入公开仓库|不对外导出|待人工复核|公开前(?:必须|应|需|须)/u

export function flagged(file, text) {
  return text.split(/\r?\n/).flatMap((line, i) => {
    if (!internal.test(line)) return []
    const id = createHash("sha256").update(file + "\n" + line.trim()).digest("hex")
    return [{ id, location: file + ":" + (i + 1) }]
  })
}

export function checkCopy(files, exceptions) {
  const remaining = new Set(exceptions)
  return files.flatMap(([file, text]) => flagged(file, text))
    .filter(({ id }) => !remaining.delete(id)).map(item => item.location)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const baseline = JSON.parse(readFileSync(new URL("legacy-copy.json", import.meta.url), "utf8"))
  const files = ["articles", "companies"].flatMap(section => {
    const dir = "content/" + section
    return readdirSync(dir).filter(name => name.endsWith(".md")).map(name => {
      const file = dir + "/" + name
      return [file, readFileSync(file, "utf8")]
    })
  })
  for (const [file, text] of files) checkArticle(file, text)
  const failures = checkCopy(files, baseline)
  if (failures.length) throw new Error("请复核新增的内部引用或编辑批注 " + failures.join(", "))
}
