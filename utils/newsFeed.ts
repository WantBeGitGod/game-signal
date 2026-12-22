import type { NewsEvent } from '../types/news'

export const newsKinds: Record<string, string> = {
  announcement: '新作与宣发', release_schedule: '发售安排', release_impact: '发售动态', dlc: '扩展内容',
  major_update: '体验与更新', business: '厂商与行业', development: '游戏体验技术', review: '口碑与评测', industry_event: '展会与发布会'
}
export const newsCategories = [
  { value: 'updates', label: '新作与更新', kinds: ['announcement', 'release_impact', 'dlc', 'major_update'] },
  { value: 'experience', label: '口碑与体验', kinds: ['review', 'development'] },
  { value: 'industry', label: '厂商与行业', kinds: ['business'] },
  { value: 'events', label: '展会与发布会', kinds: ['industry_event'] }
]
export const evidenceNames: Record<string, string> = {
  official_statement: '官方陈述', original_reporting: '媒体原创报道',
  syndication: '媒体转述', review: '实测与评价', unconfirmed_rumor: '未确认爆料'
}
export function newsTime(event: NewsEvent) {
  if (event.reported_at !== undefined) return event.reported_at || ''
  const initial = event.progress.filter(p => p.action === 'create_event').map(p => p.source_published_at || '').filter(Boolean).sort()
  const updates = event.progress.filter(p => p.action === 'update_event').map(p => p.source_published_at || '').filter(Boolean)
  return [initial[0] || '', ...updates].sort().at(-1) || ''
}
export function isFeatured(event: NewsEvent) {
  return event.kind !== 'release_impact' && event.prominence === 'featured' && Boolean(event.recommendation?.trim())
}
export function newsDay(value: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value))
}
export function newsTimestamp(value: string) {
  if (!value || !Number.isFinite(Date.parse(value))) return '时间待核验'
  return new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(value))
}
export function newsStatus(event: NewsEvent) {
  const update = event.progress.filter(p => p.action === 'update_event').map(p => p.recorded_at || '').sort().at(-1) || ''
  const correction = (event.corrections || []).map(p => p.recorded_at).sort().at(-1) || ''
  if (correction && correction >= update) return '内容更正'
  return update ? '有新进展' : '新收录'
}
export function selectNews(events: NewsEvent[], filters: { view?: string; search?: string; topic?: string; category?: string; now?: number } = {}) {
  const query = (filters.search || '').trim().toLocaleLowerCase()
  const clock = filters.now ?? Date.now()
  const category = newsCategories.find(c => c.value === filters.category)
  return events.filter(e => {
    // Legacy date-only reports retain their direct links without entering the feed.
    if (e.prominence === 'archive' || e.kind === 'release_schedule') return false
    const stamp = Date.parse(newsTime(e))
    if (!Number.isFinite(stamp) || stamp > clock) return false
    const recent = clock - stamp <= 15 * 86_400_000
    if (filters.view === 'featured') {
      if (!isFeatured(e)) return false
    } else if (filters.view === 'history') {
      if (recent) return false
    } else if (!recent) return false
    if (filters.topic && !e.topics.includes(filters.topic)) return false
    if (category && !category.kinds.includes(e.kind)) return false
    return !query || `${e.title} ${e.summary} ${e.topics.join(' ')}`.toLocaleLowerCase().includes(query)
  }).sort((a, b) => Date.parse(newsTime(b)) - Date.parse(newsTime(a)) || b.id - a.id)
}
export function homeNews(events: NewsEvent[], limit = 3, now = Date.now()) {
  const all = selectNews(events, { now })
  return [...all.filter(isFeatured), ...all.filter(e => !isFeatured(e))].slice(0, limit)
}
export function groupNews(events: NewsEvent[]) {
  const groups = new Map<string, NewsEvent[]>()
  for (const event of events) {
    const day = newsDay(newsTime(event))
    if (!groups.has(day)) groups.set(day, [])
    groups.get(day)!.push(event)
  }
  return [...groups].map(([day, items]) => ({ day, items }))
}
