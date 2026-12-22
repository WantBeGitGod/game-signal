export type TrendPoint = {
  date: string
  peak: number
}

export type PublicGame = {
  slug: string
  appid?: string
  name: string
  name_cn?: string
  description?: string
  release_date?: string
  genres: string[]
  tags: string[]
  review_score?: string
  review_ratio?: number
  review_total: number
  developer?: string
  publisher?: string
  cover_image_url?: string
  steam_url?: string
  product_family_identity?: string
  product_family_appid?: string
  product_family_role?: "trial" | "full"
  trend: TrendPoint[]
}

export type Signal = {
  rank: number
  type: string
  label: string
  secondary_labels?: string[]
  score: number
  fact_summary: string
  selection_note?: string
  selection_context?: {
    model_rank: number
    leader: { name: string; appid?: string; score: number; reason: string; url?: string }
  }
  metrics: Record<string, unknown>
  star_appearance?: {
    count: number
    prior_count: number
    repeat_window_prior_count: number
  }
  sources: Array<{ title: string; url: string }>
  game: PublicGame
  quick_take?: DailyStarQuickTake
  platform_attention?: PlatformAttention
}

export type PlatformAttention = {
  sampled_at: string
  window_days: number
  basis: "搜索样本"
  platforms: Array<{
    id: "youtube" | "bilibili"
    sampled_count: number
    inspected_count: number
    top_views: number | null
    search_url: string
    sources: Array<{ title: string; url: string; published_on: string }>
  }>
  controversies: Array<{ theme: string; summary: string; sources: Array<{ title: string; url: string }> }>
}

export type DailyStarQuickTake = {
  schema_version: string
  positioning: string
  reference_frame: string
  core_loop: string[]
  for_players: string
  not_for_players: string
  star_reason: string
  content_length: number
}

export type DailyIssue = {
  schema_version: string
  date: string
  title: string
  summary: string
  status: string
  hero_image?: string | null
  hero_state: "approved" | "data-cover"
  star_signal?: Signal
  main_signal: Signal
  secondary_signals: Signal[]
  candidate_signals?: Signal[]
}

export type ScoringSnapshot = {
  review_tier_scoring_effective_date?: string
  review_tier_multipliers?: Record<string, number>
  balanced_peak_score_weight?: number
  balanced_peak_score_cap?: number
  balanced_low_peak_score_cap?: number
  low_peak_score_weight?: number
  unstarred_runner_up_bonus_start_days?: number
  unstarred_runner_up_bonus_step?: number
  unstarred_runner_up_bonus_cap?: number
  schema_version: string
  release_event_scoring_effective_date?: string
  review_ratio_scoring_v2_effective_date?: string
  review_ratio_multipliers_v2?: { below_30: number; below_50: number; below_60: number; above_90: number; otherwise: number }
  review_reward_minimum_effective_date?: string
  review_reward_minimum_total?: number
  review_ratio_scoring_effective_date?: string
  review_ratio_multipliers?: {
    below_30: number
    below_50: number
    otherwise: number
  }
  new_release_window_days: number
  repeat_ceiling_window_effective_date?: string
  repeat_score_window_days?: number
  balanced_star_score_multipliers?: number[]
  product_family_repeat_window_days?: number
  daily_star_repeat_window_days?: number
  daily_star_repeat_window_max_wins?: number
  product_family_repeat_window_max_wins?: number
  product_family_trial_window_max_wins?: number
  release_review_verification_threshold?: number
  major_update_window_days?: number
  peak_score_weight: number
  peak_score_cap: number
  record_growth_weight: number
  record_growth_cap: number
  days_seen_score_weight: number
  signal_type_score_weight: number
  yesterday_star_score_multiplier: number
  cumulative_star_score_multipliers: number[]
  discount_comeback_score_multiplier: number
  comeback_event_lookback_days: number
  player_log_weight: number
  growth_weight: number
  growth_cap: number
  days_seen_weight: number
  days_seen_cap: number
  old_game_player_discount: number
  yesterday_star_player_discount: number
  consecutive_star_case_threshold: number
  daily_signal_type_scores: Record<string, number>
  release_event_multipliers?: Record<string, number>
  signal_bonuses: Record<string, number>
  daily_star_game_aliases?: Record<string, string>
  public_game_name_overrides?: Record<string, string>
}

export type Manifest = {
  schema_version: string
  generated_at: string
  latest_issue: string
  issues: string[]
  preview: boolean
}

export type PublicStatus = {
  generated_at: string
  data_state: string
  latest_collection_at?: string | null
  latest_live_collection_at?: string | null
  latest_issue_date?: string | null
  latest_publish_at?: string | null
  latest_publish_status?: string | null
  continuous_live_days: number
  is_delayed: boolean
}

export type ChartPoint = {
  datetime: string
  players: number
  average_players?: number
}

export type ChartSeries = {
  appid: string
  source: string
  source_url: string | null
  timezone?: string
  observed_start?: string | null
  observed_end?: string | null
  sample_count?: number
  max_gap_seconds?: number
  peak_scope?: string
  points: ChartPoint[]
  daily_peaks: Array<{ date: string; peak: number; peak_time: string }>
  all_time_or_window_peak: { players: number; datetime?: string | null }
  imported_at: string
}

export type WeeklySignal = {
  rank: number
  signal_type: string
  label: string
  score: number
  selection_reason: string
  metrics: Record<string, unknown>
  chart_status: string
  article_selected: boolean
  article_slug?: string | null
  chart_path?: string | null
  game: {
    slug: string
    appid?: string
    name: string
    description?: string
    developer?: string
    publisher?: string
    release_date?: string
    review_ratio?: number
    review_total: number
    cover_image_url?: string
    steam_url?: string
  }
}

export type WeeklyIssue = {
  schema_version: string
  slug: string
  issue_number: number
  week_start: string
  week_end: string
  title: string
  summary: string
  status: string
  published_at?: string | null
  signals: WeeklySignal[]
  published_days?: string[]
  editorial?: {
    title_lines: string[]
    intro: string
    features: Record<string, { heading: string; paragraphs: string[] }>
    notes: Record<string, string>
    next_watch: string[]
  } | null
}

export type WeeklyManifest = {
  schema_version: string
  generated_at: string
  latest_weekly?: string
  issues: Array<{
    slug: string
    issue_number: number
    week_start: string
    week_end: string
    title: string
    summary: string
    status: string
    published_at?: string | null
  }>
  preview: boolean
}

export type GameArchiveEntry = {
  finder_since?: string
  game: Pick<PublicGame, "slug" | "appid" | "name" | "name_cn" | "description" | "genres" | "developer" | "publisher" | "cover_image_url" | "product_family_identity" | "product_family_appid" | "product_family_role">
  article_slugs: string[]
  article_title?: string | null
  article_published_at?: string | null
  article_count: number
  star_dates: string[]
  member_appids?: string[]
  latest_star_date?: string | null
}

export type GameArchiveManifest = {
  schema_version: string
  generated_at: string
  games: GameArchiveEntry[]
}
