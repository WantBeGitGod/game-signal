<template>
  <div class="trends">
    <EditionBand tone="ink">
      <template #heading><h1>趋势<span class="cut">档案</span></h1></template>
      <template #tools><span class="edition-meta">本站样本 · {{ games.length }} 款游戏</span></template>
    </EditionBand>
    <div class="page-shell">
      <div class="index-rule">
        <div class="edition-options">
          <button v-for="t in tabs" :key="t.id" :aria-pressed="tab === t.id" @click="query.set({ view: t.id })">{{ t.title }}</button>
        </div>
        <NuxtLink to="/weekly">历期周刊 ↗</NuxtLink>
      </div>
      <div v-if="tab === 'month' && months.length" class="spread">
        <section>
          <div class="switches">
            <h2>每月{{ metric }}游戏</h2>
            <div class="edition-options">
              <button :aria-pressed="!stars" @click="query.set({ metric: undefined })">首次收录</button>
              <button :aria-pressed="stars" @click="query.set({ metric: 'stars' })">当月摘星</button>
            </div>
          </div>
          <div class="switches">
            <div class="edition-options">
              <button :aria-pressed="!broad" @click="changeMode(false)">细分玩法</button>
              <button :aria-pressed="broad" @click="changeMode(true)">商店类型</button>
            </div>
            <select v-if="years.length > 1" aria-label="年份" :value="year" @change="changeYear(($event.target as HTMLSelectElement).value)">
              <option v-for="y in years" :key="y">{{ y }}</option>
            </select>
            <b v-else>{{ year }} 年</b>
          </div>
          <div class="matrix" ref="matrix">
            <table :aria-label="metric + '游戏数'" :style="{ minWidth: (104 + shown.length * 36) + 'px' }">
              <thead><tr><th scope="col">{{ broad ? '类型' : '玩法' }}</th><th v-for="m in shown" :key="m" scope="col">{{ +m.slice(5) }}月</th></tr></thead>
              <tbody>
                <tr v-for="row in grid" :key="row.tag">
                  <th scope="row">{{ row.tag }}</th>
                  <td v-for="cell in row.cells" :key="cell.m">
                    <button :aria-label="cell.m + ' ' + row.tag + ' ' + cell.n + '款'" :aria-pressed="row.tag === tag && cell.m === month"
                      :class="'tone-' + (row.tag === total ? 5 : Math.min(4,cell.n))"
                      @click="pick(row.tag,cell.m)">{{ cell.n || '·' }}</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="note">点数字查看游戏，圆点表示零。同一款游戏可有多种玩法，总数按档案去重。{{ stars ? '一个月多次摘星只计一款。' : '按最早的摘星日或档案中的文章日期估算首次收录。' }}统计至 {{ last }}，首尾月份可能不完整。</p>
          <details><summary>我们怎么判断玩法？</summary>
            <p>优先从最新一期速读的定位和核心循环提取玩法，缺少速读时参考游戏简介，相关已刊文章可以补充机制依据。规则匹配多个动作和结果，允许编辑纠正。标签反映当前判断，历史月份也使用同一套标签。</p>
            <p>例如，自动攻击还不足以认定为挂机。玩家处理别的事情期间仍在积累，回来能分配资源或调整队伍，才是这里关注的放置玩法。未归类的作品仍可按商店类型查找。</p>
          </details>
        </section>
        <aside ref="list" tabindex="-1">
          <div class="strap">{{ +month.slice(5) }} 月　/　{{ tag }}</div>
          <h2 aria-live="polite">{{ selected.length }} 款{{ metric }}游戏</h2>
          <div class="summary">当月共 {{ monthTotal }} 款{{ metric }}游戏。{{ comparison }}<br>样本仅限本站档案。</div>
          <div v-for="g in selected" :key="g.slug" class="record">
            <NuxtLink :to="'/games/' + g.slug"><b>{{ g.name }}</b><small>{{ stars ? g.stars.filter(d => d.startsWith(month)).length + ' 次' : g.first.slice(5) }} ↗</small></NuxtLink>
            <small>{{ (broad ? g.genres : g.labels).join(' / ') || pending }}</small>
            <NuxtLink v-if="!broad && g.labels.length && g.evidence.startsWith('20')" :to="'/issues/' + g.evidence" class="source">查看速读 ↗</NuxtLink>
            <NuxtLink v-if="!broad && g.articleEvidence" :to="'/articles/' + g.articleEvidence" class="source">文章依据 ↗</NuxtLink>
          </div>
          <p v-if="!selected.length">当月没有匹配记录。</p>
          <button class="source back" @click="toTable">返回月报 ↑</button>
        </aside>
      </div>
      <div v-else-if="tab === 'week' && week" class="spread">
        <section>
          <div class="summary">
            <select aria-label="选择周刊" :value="week.slug" @change="query.set({ week: ($event.target as HTMLSelectElement).value })">
              <option v-for="w in weeks" :key="w.slug" :value="w.slug">第 {{ w.number }} 期　{{ w.start }} — {{ w.end.slice(5) }}</option>
            </select>
            <p>{{ week.days ? '本期日榜覆盖 ' + week.days + ' 天。' : '本期日榜覆盖不详。' }}<NuxtLink :to="'/weekly/' + week.slug">阅读本期周刊 ↗</NuxtLink></p>
          </div>
          <div class="switches"><h2>本周前五</h2><small>近 {{ history.length }} 期周排名　旧 → 新</small></div>
          <div v-for="r in week.items" :key="r.rank" class="record">
            <NuxtLink :to="r.slug ? '/games/' + r.slug : '/weekly/' + week.slug">
              <b><em>{{ r.rank }}</em> {{ r.name }}</b>
              <small>{{ r.id ? history.map(w => w.items.find(item => item.id === r.id)?.rank || '–').join('　') : '原刊' }} ↗</small>
            </NuxtLink>
            <small>日榜前五 {{ r.days ?? '未知' }} 天　当周摘星 {{ r.stars ?? '未知' }} 次</small>
          </div>
          <p class="note">横线表示未进入该期周榜前五。近几期日榜覆盖天数依次为 {{ history.map(w => w.days ?? '未知').join('、') }}。缺失日期不计作落榜。</p>
        </section>
        <aside>
          <div class="strap">本周观察</div><h2>进了周榜，却没摘星</h2>
          <div v-for="r in overlooked" :key="r.rank" class="record">
            <NuxtLink :to="'/weekly/' + week.slug"><b>{{ r.name }}</b><small>{{ r.days }} / {{ week.days }} 天 ↗</small></NuxtLink>
          </div>
          <p v-if="!overlooked.length">{{ week.days ? '本期没有符合条件的作品。' : '本期缺少可核对的日榜记录。' }}</p>
          <p class="note">数字为进入日榜前五的天数和当周可观察天数。是否摘星还受历史摘星次数和冷却规则影响。</p>
        </aside>
      </div>
      <section v-else-if="tab === 'all'">
        <p class="finder-link"><NuxtLink to="/find">按人数、玩法和上手难度找游戏 ↗</NuxtLink></p>
        <div class="switches catalog">
          <input type="search" :value="query.get('q')" placeholder="游戏、文章或开发团队" aria-label="搜索游戏" @input="query.set({ q: ($event.target as HTMLInputElement).value || undefined, page: undefined })">
          <select aria-label="筛选玩法" :value="query.get('play')" @change="query.set({ play: ($event.target as HTMLSelectElement).value || undefined, page: undefined })">
            <option value="">所有玩法</option><option v-for="t in [...playStyles,pending]" :key="t">{{ t }}</option>
          </select>
          <div class="edition-options"><button v-for="f in filters" :key="f.id" :aria-pressed="f.id === query.get('filter')" @click="query.set({ filter: f.id || undefined, page: undefined })">{{ f.name }}</button></div>
          <b aria-live="polite">{{ results.length }} 款</b>
        </div>
        <NuxtLink v-for="(g,i) in results.slice(0,limit)" :key="g.slug" :to="'/games/' + g.slug" class="index-row game-entry">
          <CaseCover :src="g.cover" :title="g.name" :priority="i < 3" compact />
          <div><small>{{ (g.labels.length ? g.labels : g.genres).join(' / ') || pending }}</small><h3>{{ g.name }}</h3><small>{{ g.developer }}</small></div>
          <span>摘星 {{ g.stars.length }} 次</span><span>文章 {{ g.count }} 篇</span><ArrowUpRight aria-hidden="true" />
        </NuxtLink>
        <button v-if="limit < results.length" class="index-more" @click="query.set({ page: String(limit/12+1) })">继续浏览 ↓</button>
        <button v-if="!results.length" class="index-more" @click="query.set({ q: undefined, filter: undefined, play: undefined, page: undefined })">没有匹配的游戏，清除筛选</button>
      </section>
      <p v-else>暂无记录。</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowUpRight } from "lucide-vue-next"

useEditionSeo({ title: "趋势档案", description: "按月份和玩法查看本站收录的游戏，追踪每周表现，查找历次摘星和文章。" })
const { data } = await useFetch("/api/trends.json")
const games = computed(() => data.value?.games || [])
const weeks = computed(() => data.value?.weeks || [])
const query = useEditionQuery()
const tabs = [{ id:"month", title:"类型月报" },{ id:"week", title:"每周追踪" },{ id:"all", title:"全部游戏" }]
const tab = computed(() => tabs.find(t => t.id === query.get("view"))?.id || (query.get("q") || query.get("filter") || query.get("page") ? "all" : "month"))
const broad = computed(() => query.get("mode") === "store")
const stars = computed(() => query.get("metric") === "stars")
const metric = computed(() => stars.value ? "摘星" : "新收录")
const dates = computed(() => games.value.flatMap(g => [g.first,...g.stars]).filter(Boolean).sort())
const last = computed(() => dates.value.at(-1) || "")
const months = computed(() => [...new Set(dates.value.map(d => d.slice(0,7)))])
const years = computed(() => [...new Set(months.value.map(m => m.slice(0,4)))])
const month = computed(() => months.value.find(m => m === query.get("month")) || months.value.at(-2) || months.value[0] || "")
const year = computed(() => month.value.slice(0,4))
const shown = computed(() => months.value.filter(m => m.startsWith(year.value)))
const total = "全部游戏", pending = "未归类"
const playStyles = computed(() => {
  const counts = new Map<string, number>()
  for (const game of games.value) for (const label of game.labels) counts.set(label,(counts.get(label) || 0) + 1)
  const priority = ["放置挂机","类肉鸽","类吸血鬼幸存者"]
  return [...new Set([...priority.filter(t => counts.has(t)), ...[...counts.keys()].sort((a,b) => counts.get(b)! - counts.get(a)!)])]
})
const options = computed(() => [total,...(broad.value ? new Set(games.value.flatMap(g => g.genres)) : playStyles.value),pending])
const tag = computed(() => options.value.find(t => t === query.get("tag")) || (options.value.includes("放置挂机") ? "放置挂机" : total))
function matches(tags: string[], value: string) {
  return !value || value === total || (value === pending ? !tags.length : tags.includes(value))
}
function select(t: string, m: string) {
  return games.value.filter(g => matches(broad.value ? g.genres : g.labels,t) &&
    (stars.value ? g.stars.some(d => d.startsWith(m)) : g.first.startsWith(m)))
}
const grid = computed(() => options.value.map(tag => ({ tag, cells: shown.value.map(m => ({m, n: select(tag,m).length})) })))
const selected = computed(() => select(tag.value,month.value).sort((a,b) => b.first.localeCompare(a.first)))
const monthTotal = computed(() => select(total,month.value).length)
const comparison = computed(() => {
  const i = months.value.indexOf(month.value)
  if (i < 2 || i === months.value.length-1 || tag.value === total || !monthTotal.value) return ""
  const prev = months.value[i-1], n = select(total,prev).length
  if (!n || (+month.value.slice(5) - +prev.slice(5) + 12) % 12 !== 1) return ""
  return tag.value + "占比从上月的 " + Math.round(100*select(tag.value,prev).length/n) + "% 变为本月的 " + Math.round(100*selected.value.length/monthTotal.value) + "%。"
})
const matrix = ref<HTMLElement>()
function toTable() {
  const active = matrix.value?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')
  active?.focus()
  active?.scrollIntoView({ block:"center", inline:"center" })
}
const list = ref<HTMLElement>()
async function pick(tag: string, month: string) {
  await query.set({tag, month})
  if (matchMedia("(max-width: 820px)").matches) {
    list.value?.focus({ preventScroll: true })
    list.value?.scrollIntoView({ block: "start" })
  }
}
function changeMode(store: boolean) { query.set({mode: store ? "store" : undefined, tag: undefined}) }
function changeYear(y: string) { query.set({month: months.value.filter(m => m.startsWith(y)).at(-1)}) }
const wi = computed(() => Math.max(0,weeks.value.findIndex(w => w.slug === query.get("week"))))
const week = computed(() => weeks.value[wi.value])
const history = computed(() => weeks.value.slice(wi.value,wi.value+4).reverse())
const overlooked = computed(() => week.value?.items.filter(r => week.value?.days && r.stars === 0 && r.days) || [])
const filters = [{id:"",name:"全部"},{id:"stars",name:"曾摘星"},{id:"articles",name:"有文章"}]
const normalize = (s: string) => s.normalize("NFKC").toLowerCase().replace(/\s/g,"")
const results = computed(() => games.value.filter(g =>
  (query.get("filter") !== "stars" || g.stars.length) && (query.get("filter") !== "articles" || g.count)
  && matches(g.labels, query.get("play")) && normalize([g.name,g.original,g.developer,g.title].join(" ")).includes(normalize(query.get("q")))
))
const limit = computed(() => 12 * Math.max(1, Math.floor(Number(query.get("page"))) || 1))
</script>

<style scoped>
.trends button,.trends select {cursor:pointer}
.trends select,.trends input {font:inherit;color:inherit;background:transparent;border:0;border-bottom:2px solid;padding:7px 0;max-width:100%}
.trends .index-rule {flex-wrap:wrap;gap:6px;font-weight:700}
.index-rule button {font-size:clamp(16px,1.6vw,21px)}
.trends button[aria-pressed=true] {text-decoration:underline;text-underline-offset:7px}
.spread {display:grid;grid-template-columns:minmax(0,1.95fr) minmax(0,1fr);gap:4%;margin-top:24px}
.switches {display:flex;justify-content:space-between;align-items:center;gap:6px 18px;flex-wrap:wrap}
.catalog {margin:24px 0}
.trends h2 {font:900 clamp(21px,2vw,28px)/1.4 var(--headline);letter-spacing:-.035em}
.matrix {overflow:auto;margin-top:6px}
table {table-layout:fixed;width:100%;border-collapse:separate;border-spacing:3px}
th {text-align:center;font-size:14px;padding-block:4px}
th:first-child {width:116px;text-align:left;position:sticky;left:0;background:var(--paper);z-index:1}
td {padding:0}
.matrix button {display:block;width:100%;height:40px;font:750 17px var(--mono);color:var(--ink)}
.matrix button:hover,.matrix button[aria-pressed=true],.matrix button:focus-visible {outline:3px solid var(--ink);outline-offset:0;text-decoration:none}
.tone-0 {background:transparent}.tone-1 {background:#f1d9cc}.tone-2 {background:#e8b09d}.tone-3 {background:#d48874}
.matrix .tone-4 {background:var(--red);color:white}.matrix .tone-5 {background:var(--ink);color:white}
.matrix .tone-5[aria-pressed=true] {outline-color:var(--red)}
aside {border-top:5px solid var(--red);scroll-margin-top:18px}
.strap {margin:14px 0 4px;font-weight:800;color:var(--red)}
.summary {background:var(--feature-paper);padding:18px;margin:0 0 16px;line-height:1.75}
aside .summary {margin-top:12px}
.summary p {margin:8px 0 0}
.summary a,summary,.source {font-weight:700;cursor:pointer;text-decoration:underline}
.record {border-top:1px solid var(--line);padding:14px 0;line-height:1.5}
.record a:first-child {display:flex;align-items:center;justify-content:space-between;gap:12px}
.record b {overflow-wrap:anywhere;font:800 19px/1.3 var(--headline)}
.record a small,.record em {color:var(--red);font:bold 15px var(--mono);flex-shrink:0}
.record em {font-size:26px}
.source {font-size:13px;margin-left:10px}
.note,small,details {color:var(--muted);font-size:14px;line-height:1.7}
.note,details p {margin-block:14px}
.back {display:none}
@media(max-width:820px){
  .back {display:block;padding:15px 0}
  .spread {display:block}aside {margin-top:24px}
  .index-rule>a {font-size:13px}
  .matrix button {font-size:14px;height:36px}
  .matrix table {border-spacing:2px}
  th {font-size:12px}th:first-child {width:86px}
  .record b {font-size:17px}
  .record a small {font-size:13px}
}
</style>
