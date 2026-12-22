import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createFinder } from "../utils/finder.mjs"

const read = file => JSON.parse(readFileSync(new URL("../server/finder/" + file + ".json", import.meta.url)))
const dictionary = read("dictionary")
const items = Object.entries(read("labels")).map(([id, row]) => ({ id, ...row, trend: [], day: "" }))
const finder = createFinder({ ...dictionary, items, snapshot: "2026-12-21" }, { stars: [] })
const search = query => finder.results(finder.restore(query))
const ids = query => search(query).map(x => x.id)

test("each recommended party size and tone has a supporting mode and a known label", () => {
  const { groups, subtypes, branches, tones } = dictionary.index
  for (const x of items) {
    assert.ok(groups.includes(x.game[0]), x.name)
    for (const k of x.game) assert.ok(groups.includes(k) || subtypes.includes(k), x.name)
    for (const [parent, children] of Object.values(branches)) {
      if (children.some(k => x.game.includes(k))) assert.ok(x.game.includes(parent), x.name)
    }
    for (const k of x.exp) {
      assert.ok(tones.includes(k) && x.rooms.some(room => room[2] === k[1]), x.name)
    }
    if (x.pick) {
      const [lo, hi = lo] = x.pick[0].split("–").map(Number)
      assert.ok(x.rooms.some(([min, max]) => min > 0 && min <= lo && lo <= hi && hi <= max), x.name)
    }
  }
})

test("exclusions partition the reviewed games and leave unreviewed games unknown", () => {
  const pending = { id: "pending", name: "Pending", exp: [], rooms: [], game: [], legacy: [], trend: [], day: "" }
  const f = createFinder({ ...dictionary, items: [...items, pending], snapshot:"2026-12-21" }, { stars: [] })
  for (const [yes, no] of [["service=only","service=skip"],["horror=yes","horror=no"]]) {
    const a = f.results(f.restore(yes)), b = f.results(f.restore(no))
    assert.ok(a.length && b.length)
    assert.equal(a.length + b.length, items.length)
    assert.deepEqual(new Set([...a,...b].map(x=>x.id)), new Set(items.map(x=>x.id)))
  }
})

test("shared four-player searches match one playable friends mode and the best group size", () => {
  const query = "mode=multi&size=4&link=f&game=party"
  assert.equal(finder.serialize(finder.restore(query)), query)
  const results = search(query)
  assert.ok(results.length > 0)
  for (const x of results) {
    assert.ok(x.rooms.some(([a,b,,link]) => a <= 4 && b >= 4 && link.includes("f")))
    assert.ok(x.best[0] <= 4 && x.best.at(-1) >= 4)
  }
  assert.ok(!ids(query).includes("2223980"))
  assert.ok(!ids("size=6").includes("2694490"))
  assert.ok(ids("size=1&limit=5").includes("2694490"))
})

test("active incremental games stay distinct from idle games", () => {
  for (const id of ["5279840","5472080","4001890"]) {
    assert.ok(ids("game=inc&growthMode=active").includes(id))
    assert.ok(!ids("game=inc&growthMode=idle").includes(id))
  }
  assert.ok(ids("q=How+to+Fish&limit=2").includes("4001890"))
})

test("difficulty, casual play and competitive modes are independent", () => {
  assert.ok(ids("exp=cc&limit=3").includes("1623730"))
  assert.ok(!ids("exp=sc").includes("1623730"))
  assert.ok(!ids("exp=sv").includes("4126040"))
  for (const id of ["2483190","3585490"]) {
    assert.ok(ids("exp=cv").includes(id))
    assert.ok(!ids("exp=sv").includes(id))
  }
})

import { finderDefaults } from "../utils/finderDefaults.ts"

test("store-only arrivals infer explicit features and leave unconfirmed judgements open", () => {
  const auto = finderDefaults({tags:["单人","在线合作"], description:"经营模拟游戏，生产自动化。"})
  assert.deepEqual(auto.game, ["simulation","sim"])
  assert.equal(auto.rooms[1][2], "c")
  assert.equal(auto.rooms[1][1], 0)
  assert.equal(auto.rooms[1][3], "n")
  assert.equal(auto.service, null)
  assert.equal(auto.horror, null)
  assert.equal(auto.pick, undefined)
  assert.equal(auto.score, undefined)
  assert.deepEqual(finderDefaults({description:"与好友开黑"}).game, [])
})

test("older rediscoveries stay searchable and secondary genres do not imply the main activity", () => {
  assert.ok(ids("q=流放之路").includes("238960"))
  assert.ok(ids("game=rhythm&core=1").includes("4282500"))
  for (const term of ["音游","节奏游戏","音乐游戏","Rhythm Game"]) {
    assert.deepEqual(ids("q="+encodeURIComponent(term)), ids("game=rhythm"))
    assert.ok(finderDefaults({description:term}).game.includes("rhythm"))
  }
  assert.deepEqual(finderDefaults({description:"快节奏游戏，可自选背景音乐。"}).game, [])
  assert.ok(ids("game=rpg").includes("4282500"))
  assert.ok(ids("game=mini").includes("4282500"))
  assert.ok(!ids("game=rpg&core=1").includes("4282500"))
})
