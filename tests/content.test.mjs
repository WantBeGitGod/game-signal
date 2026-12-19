import { test } from "node:test"
import assert from "node:assert/strict"
import { checkArticle, publicUrl } from "../scripts/public-content.mjs"

test("published text accepts ordinary prose and public sources only", () => {
  const article = body => checkArticle("example.md", "---\ntitle: 示例\n---\n" + body)
  article("## 示例\n[站内资料](/issues/) · [公开来源](https://example.org/)")
  assert.throws(() => article("<aside>额外标记</aside>"))
  assert.throws(() => article("::extra-component\n::"))
  assert.throws(() => article("[未加密](http://example.org/)"))
  assert.equal(publicUrl("//example.org"),false)
  assert.equal(publicUrl("/images/articles/example.jpg",true),true)
})
