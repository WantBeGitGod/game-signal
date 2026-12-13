<template>
  <div class="page-shell chronicle">
    <header class="timeline-intro">
      <div class="timeline-poster-type">
        <h1>大作<br>时间轴</h1>
        <a href="#chronicle-events">沿时间轴阅读 <ArrowDown :size="18" /></a>
      </div>
      <button v-if="leadNode" class="timeline-lead" @click="openMoment(leadNode)">
        <TimelinePlate :artwork="artFor(leadNode)" :title="leadNode.game_name" lead />
        <span class="timeline-lead-caption"><small>{{ timelineDate(leadNode.date_value) }} · {{ kinds[leadNode.kind] }}</small><strong>{{ leadNode.game_name }} <ArrowUpRight :size="18" /></strong></span>
      </button>
    </header>
    <section id="chronicle-events" class="chronicle-body">
      <details v-if="watchedGames.length" class="coverage-panel">
        <summary><span>关注名单</span><strong>{{ watchedGames.length }} 款重点关注 · {{ datedGames.size }} 款已有官方节点</strong><span>查看名单 <Plus :size="14" /></span></summary>
        <p>用户指定、知名系列新作与厂商重点项目优先关注，奖项和发布会持续补充候选。不要求 Steam 页面；尚未核验的日期保留空缺。</p>
        <div class="coverage-grid">
          <div v-for="game in watchedGames" :key="game.name" class="coverage-game">
            <button v-if="datedGames.has(game.name)" @click="jumpToGame(game.name)">{{ game.name }} <ArrowUpRight :size="14" /></button>
            <strong v-else>{{ game.name }}</strong>
            <small>开发：{{ game.developers.join(' / ') || '待核验' }}</small>
            <small v-if="game.publishers.length">发行：{{ game.publishers.join(' / ') }}</small>
            <span>{{ game.selection_reason }}</span>
            <em>{{ datedGames.has(game.name) ? '已核验官方节点' : '已关注 · 日期待核验' }}</em>
            <a v-if="!datedGames.has(game.name) && game.official_url" :href="game.official_url" target="_blank" rel="noopener noreferrer">查看官方信息 <ArrowUpRight :size="12" /></a>
          </div>
        </div>
      </details>
      <div class="chronicle-controls">
        <div class="year-select"><select v-model="year" aria-label="选择年份"><option value="">全部年份</option><option v-for="item in years" :key="item">{{ item }}</option></select></div>
        <div class="kind-select" aria-label="节点类型"><button v-for="item in filters" :key="item.id" :class="{ chosen: kind === item.id }" :aria-pressed="kind === item.id" @click="kind = item.id">{{ item.name }}</button></div>
        <a v-if="nextMoment" class="text-link" :href="'#moment-' + nextMoment.id">下一个节点 ↓</a>
        <span class="moment-count">{{ nodes.length }} 个时刻</span>
      </div>
      <details v-if="nodes.length" class="date-jumps">
        <summary>跳转到节点</summary>
        <nav aria-label="跳转时间节点">
          <a v-for="node in nodes" :key="node.id" :href="`#moment-${node.id}`">{{ timelineDate(node.date_value) }} · {{ node.game_name }}</a>
        </nav>
      </details>
      <div v-if="nodes.length" class="chronicle-track">
        <div class="time-spine" aria-hidden="true" />
        <section v-for="group in groups" :key="group.year" class="chapter">
          <h2>{{ group.year }}</h2>
          <article v-for="(node, index) in group.nodes" :id="`moment-${node.id}`" :key="node.id" class="moment" :class="{ reverse: index % 2 === 1 }">
            <i class="axis-node" aria-hidden="true" />
            <div class="moment-date">
              <time :datetime="dateTime(node)">{{ shortDate(node) }}</time>
              <small>{{ kinds[node.kind] || '官方安排' }} · {{ node.date_precision !== 'day' ? '官宣窗口' : isFuture(node) ? '即将到来' : '已过日期' }}</small>
            </div>
            <button type="button" class="work-card" @click="openMoment(node)">
              <TimelinePlate :artwork="artFor(node)" :title="node.game_name" />
              <span class="work-copy">
                <strong>{{ node.game_name }}</strong>
                <span>{{ node.label }}</span>
                <small>{{ node.platform }}{{ node.region ? ` · ${node.region}` : '' }}</small>
              </span>
              <ArrowUpRight :size="18" aria-hidden="true" />
            </button>
          </article>
        </section>
        <a href="#chronicle-events" class="text-link">返回时间轴起点 <ArrowUp :size="16" /></a>
      </div>
      <div v-else class="chronicle-empty"><CalendarDays :size="28" /><h2>{{ kind ? '当前筛选没有节点' : '暂无已核验的时间节点' }}</h2><p>只让有官方依据的日期进入这条时间线。</p><button v-if="kind || year" @click="kind = ''; year = ''">查看全部时刻 <ArrowUpRight :size="15" /></button><NuxtLink v-else to="/news">先看看最新消息 <ArrowUpRight :size="15" /></NuxtLink></div>
    </section>
    <dialog ref="detailDialog" class="moment-dialog" aria-label="游戏时间节点详情" @click="closeOnBackdrop" @close="selected = null">
      <template v-if="selected"><button class="dialog-close" aria-label="关闭节点详情" @click="detailDialog?.close()"><X :size="20" /></button><div v-if="artFor(selected)?.image_url" class="dialog-art"><img :src="artFor(selected)?.image_url" :style="{ objectPosition: artFor(selected)?.image_position, objectFit: artFor(selected)?.dialog_fit }" alt="" @error="hideFailedImage"><span>{{ artFor(selected)?.english_name }}</span></div><div class="dialog-copy"><p class="chronicle-kicker">{{ kinds[selected.kind] || '官方安排' }} / {{ timelineDate(selected.date_value) }}</p><h2>{{ selected.game_name }}</h2><p>{{ selected.label }}</p><div class="dialog-platform"><span>{{ selected.platform }}</span><span v-if="selected.region">{{ selected.region }}</span></div><dl v-if="selectedIdentity" class="dialog-credits"><div><dt>开发</dt><dd>{{ selectedIdentity.developers.join(' / ') || '待核验' }}</dd></div><div v-if="selectedIdentity.publishers.length"><dt>发行</dt><dd>{{ selectedIdentity.publishers.join(' / ') }}</dd></div><div><dt>关注依据</dt><dd>{{ selectedIdentity.selection_reason }}</dd></div></dl><p v-if="relatedEvent" class="dialog-summary">{{ relatedEvent.summary }}</p><div class="dialog-links"><a :href="selected.source_url" target="_blank" rel="noopener noreferrer">核对官方依据 <ArrowUpRight :size="15" /></a><NuxtLink v-if="relatedEvent" :to="`/news/${selected.event_id}`" @click="detailDialog?.close()">消息与更新记录 <ArrowUpRight :size="15" /></NuxtLink></div><small>按官宣精度展示；发售安排变更后，节点会随核验结果更新。</small></div></template>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { ArrowDown, ArrowUp, ArrowUpRight, CalendarDays, Plus, X } from 'lucide-vue-next'
import type { TimelineNode } from '~/types/news'
import type { TimelineArtwork } from '~/types/timeline'
useEditionSeo({ title: '大作时间轴', description: '沿时间线探索游戏大作的官方宣发、发售与 DLC 节点。' })
const { data } = await useAsyncData("timeline", async () => {
  const { events, timeline, watched_games } = await readNewsFeed()
  const ids = new Set(timeline.map(node => node.event_id))
  return { timeline, watched_games, events: events.filter(event => ids.has(event.id)).map(({ id, summary }) => ({ id, summary })) }
})
const { data: artwork } = await useAsyncData('timeline-artwork', () => loadPublicJsonOrDefault<Record<string, TimelineArtwork>>('/data/timeline-artwork.json', {}))
const year = ref(''), kind = ref(''), detailDialog = ref<HTMLDialogElement>(), selected = ref<TimelineNode | null>(null)
const today = ref('')
const kinds: Record<string, string> = { announcement: '宣发节点', release: '游戏发售', dlc: 'DLC 发售' }
const filters = [{ id: '', name: '全部时刻' }, { id: 'release', name: '游戏发售' }, { id: 'dlc', name: 'DLC' }, { id: 'announcement', name: '宣发' }]
// Period anchors only order the nodes; the displayed date keeps its original precision.
function periodOrder(node: TimelineNode) {
  const [y, m, d] = node.date_value.split('-')
  const month = m?.startsWith('Q') ? (Number(m.slice(1)) - 1) * 3 + 1 : Number(m || 0)
  return Number(y) * 10000 + month * 100 + Number(d || 0)
}
const sorted = computed(() => [...(data.value?.timeline || [])].sort((a,b) => periodOrder(a)-periodOrder(b) || a.id-b.id))
const years = computed(() => [...new Set(sorted.value.map(n => n.date_value.slice(0,4)))])
const nodes = computed(() => sorted.value.filter(n => (!year.value || n.date_value.startsWith(year.value)) && (!kind.value || n.kind === kind.value)))
const groups = computed(() => [...new Set(nodes.value.map(n => n.date_value.slice(0,4)))].map(value => ({ year:value, nodes:nodes.value.filter(n => n.date_value.startsWith(value)) })))
const nextMoment = computed(() => nodes.value.find(isFuture))
const leadNode = computed(() => sorted.value.find(node => isFuture(node)) || sorted.value.at(-1))
const relatedEvent = computed(() => data.value?.events.find(e => e.id === selected.value?.event_id))
const watchedGames = computed(() => data.value?.watched_games || [])
const datedGames = computed(() => new Set(sorted.value.map(node => node.game_name)))
const selectedIdentity = computed(() => watchedGames.value.find(game => game.name === selected.value?.game_name))
async function jumpToGame(name: string) {
  year.value = ''; kind.value = ''
  await nextTick()
  const node = sorted.value.find(item => item.game_name === name)
  if (node) document.getElementById(`moment-${node.id}`)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' })
}
function artFor(node: TimelineNode) { return artwork.value?.[node.game_name] }
function isFuture(node: TimelineNode) { return node.date_precision === 'day' && Boolean(today.value) && node.date_value >= today.value }
function shortDate(node: TimelineNode) {
  if(node.date_precision === 'year') return node.date_value
  if(node.date_precision === 'quarter') return node.date_value.slice(5)
  if(node.date_precision === 'month') return `${node.date_value.slice(5)} 月`
  return node.date_value.slice(5).replace('-', ' / ')
}
function dateTime(node: TimelineNode) { return node.date_precision === 'quarter' ? undefined : node.date_value }
async function openMoment(node: TimelineNode) { selected.value=node; await nextTick(); detailDialog.value?.showModal() }
function closeOnBackdrop(event: MouseEvent) { if(event.target === detailDialog.value) { const r=detailDialog.value.getBoundingClientRect(); if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) detailDialog.value.close() } }
function hideFailedImage(event: Event) { (event.target as HTMLImageElement).hidden = true }
onMounted(() => {
  today.value = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Singapore' }).format(new Date())
})
</script>
