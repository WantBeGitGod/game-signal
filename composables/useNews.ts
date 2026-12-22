import type { NewsFeed } from '~/types/news'

export function readNewsFeed() {
  return loadPublicJsonOrDefault<NewsFeed>('/data/news.json', {
    schema_version: '1.0', generated_at: '', events: []
  })
}

export function useNews() {
  return useAsyncData('game-news', readNewsFeed)
}

export function newsDate(value: string) {
  return value ? new Date(value).toLocaleDateString('zh-CN', { timeZone: 'Asia/Hong_Kong', month: 'long', day: 'numeric' }) : ''
}
