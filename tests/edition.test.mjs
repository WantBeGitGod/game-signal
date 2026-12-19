import { test } from "node:test"
import assert from "node:assert/strict"
import { checkCopy, flagged } from "../scripts/editorial-check.mjs"
import { titleParts } from "../utils/titleTypography.ts"
import { distinctPastStars } from "../utils/distinctPastStars.ts"

test("display hierarchy preserves the author’s title and internal hyphens", () => {
  for (const title of ["桌面-DPS：黄昏远征队-怪物替我上班，背包还得自己管", "游戏名——另一行是原来的标题", "No title separator", "标题没有分隔符"]) {
    const { kicker, mark, headline } = titleParts(title)
    assert.equal(kicker + mark + headline, title)
  }
  assert.equal(titleParts("桌面-DPS：黄昏远征队-怪物替我上班，背包还得自己管").kicker, "桌面-DPS：黄昏远征队")
})
test("a historical line exception never allows changed, duplicate or copied notes", () => {
  const file = "old.md"
  const line = "编辑复核：示例"
  const baseline = flagged(file,line).map(item => item.id)
  assert.equal(baseline.length,1)
  assert.deepEqual(checkCopy([[file,"标题\r\n"+line]],baseline),[])
  assert.deepEqual(checkCopy([[file,[line,line,line+"修改"].join("\n")],["new.md",line]],baseline),["old.md:2","old.md:3","new.md:1"])
  assert.equal(checkCopy([["new.md","[内部](../DailyStars/example.yaml)"]],[]).length,1)
  assert.deepEqual(checkCopy([["new.md","DLC 公开前的安排。"]],[]),[])
})
test("compact monthly entries preserve dated repeats while homepage skips them", () => {
  const history = ["a","a","b","c","b"].map((appid,i)=>({game:{appid,slug:appid},date:"2026-12-1"+(5-i)}))
  const current = { main_signal: { game: history[0].game },date:history[0].date }
  assert.deepEqual(distinctPastStars(history,current).map(item=>item.game.appid),["b","c"])
  assert.equal(history.length,5)
})
