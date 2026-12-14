# Game Signal public data contract

The public repository receives reviewed publication data only. Raw SQLite files, scrape artifacts, credentials, browser profiles, private notes and Agent prompts never enter this repository.

## Files

- `public/data/manifest.json`: schema version, generation time, latest issue and issue archive.
- `public/data/status.json`: latest collection, publish state, continuous live days and delay marker.
- `public/data/scoring.json`: public snapshot of the current deterministic scoring weights and discounts.
- `public/data/issues/YYYY-MM-DD.json`: one public `star_signal`, facts, scores, trends, source links and `star_appearance` count. `main_signal` remains a compatibility alias for the star during the transition; `secondary_signals` is intentionally empty.

When available, the star also has optional `platform_attention`: a one-time seven-day search sample with `sampled_at`, `basis: "搜索样本"`, and only successfully sampled platforms. Each platform exposes its searched-result count, matched recent-content count, highest cumulative view count in the sample, search URL and up to three item links. The field is absent when no platform succeeds. Missing platforms are not zeros; these counts are not platform totals or a cross-platform score. Private candidate details and collection failures are never exported. Historical issues need no backfill.
- `public/data/weekly/manifest.json`: weekly issue archive and latest weekly pointer.
- `public/data/weekly/<slug>.json`: one weekly Collection with the reselected top five, the actual-star timeline and exactly two selected Article references. Only those two Articles may carry one-month chart JSON references. The public fields are `article_selected` and `article_slug`; the weekly page owns no long-form body.
- `public/data/charts/<appid>.json`: derived hour-level player curve, daily peaks and window peak from reviewed SteamDB chart imports.
- `public/data/games/<slug>.json`: game metadata and the published trend series. `name` keeps the Steam/source title, while `name_cn` is the preferred public display title when a Chinese name has been verified.
- `public/data/game-archive.json`: the game-oriented Collection generated from actual daily stars and published Articles. It stores game identity, star dates and Article references, but never duplicates an Article body.
- `content/articles/<slug>.md`: the sole maintained long-form body for a game. `game_appid` identifies the subject game and the public export materializes its resolved `cover_image_url` for list, article and social-preview rendering.
- `content/companies/<slug>.md`: reviewed company profile.
- `public/images/issues/`: approved editorial cover images only.

## Generated views

- `/api/stars.json` is a prerendered file. It projects each manifest date into its game identity, display name, cover URL, label, peak and observation unit. Missing values stay null. Only the homepage deduplicates games.
- The generated status file and reader-facing status use the manifest latest issue. The raw publisher status can still describe the preceding ledger entry until the push succeeds.
- Article lists select summary fields. Game pages select related article links and one family record. Full article bodies belong to article detail pages.

## Access metadata

Reviewed markdown content can reserve a future commercial boundary through frontmatter:

- `access: free` means public sample content.
- `access: members` means member early access.
- `access: paid` means future subscription or one-off purchase.
- `access: embargo` means editorial or member preview before public release.
- `available_at: YYYY-MM-DD` records the planned public unlock date when relevant.

The site retains these fields but hides their labels. Every rendered article is publicly readable. Do not put paid full text, private databases, detailed raw metrics, user data or credentials into `content/` or `public/data/` until a real server-side entitlement layer exists.

## Article preview image

The Article preview image is identity metadata, not an editorial illustration. The private publisher normally resolves it from the canonical game's Steam `cover_image_url` by `game_appid`; an editor can explicitly override the same field with a public HTTP(S) URL or root-relative public asset. Local absolute paths are rejected. Article lists, the game Collection and social metadata consume this one resolved value, while the UI supplies a branded fallback if the image is absent or fails to load.

## Guarantees

- A daily issue is exported only when it contains at least one ranked star signal.
- A weekly issue is published only after the two selected Articles have one-month charts, source cards and whole-issue editorial approval. Non-selected top-five games do not require charts.
- Private weekly status moves from `draft` to `approved` only after an explicit editor action; publishing is blocked in every other non-published state and approval never happens on a timeout.
- Scores are generated by deterministic rules. AI does not rank games.
- Old-game comeback can be refined by recent Steam news evidence into content-update comeback, discount comeback or generic comeback. Discount comeback receives a lower signal score and an additional final-score multiplier.
- Repeated daily-star wins carry rolling 30-day scoring debt and a 3-win ceiling, while `star_appearance.count` exposes all-time `摘星次数` to homepage readers.
- Public pages should render `name_cn` before `name`; ranking identity still uses appid/canonical aliases, not localized display names.
- Public facts include source links; private hypotheses remain private until reviewed.
- Public exports must not contain local absolute paths, API keys, Chrome profiles or draft research.
- Private editorial review notes and style feedback logs are never exported.
- SteamDB CSV/XLS/PNG source files remain private. Public chart JSON is derived display data and does not expose raw downloads.
- `schema_version` changes when the JSON contract makes a breaking change.


## Local community-report experiment

`CommunityNotes` is development-only and reads sanitized summaries from the local editorial workbench. These records are not written into published issue JSON and are not fetched by generated production pages. For the same Steam AppID, repeat issues reuse the first nonempty community report; they retain its text, sources, sample count and actual sample timestamp. `issue_date` is the viewed issue, while `report_issue_date` identifies the original report and is linked visibly when reused. Issues older than the original report are not backfilled. This does not change daily-star scoring or merge issue archives.

`sample_count` counts selected research candidates across reviews, news and video text. It is neither a game's total review count nor a population-level popularity indicator. Different collection and filtering versions cannot be compared as a change in public attention.

## Game news and release timeline

`public/data/news.json` contains reviewed events and official timeline nodes. The optional additive `watched_games` field records cross-platform game identities: `name`, `aliases`, `developers`, `publishers`, `selection_reason`, and `official_url`. Games do not need Steam AppIDs or a release date to appear in this list. A watched game without an exported official node remains visibly pending; watchlist membership is not confirmation of a date.

Developer and publisher fields describe title credits, not corporate ownership. Timeline dates preserve the official year/quarter/month/day precision and the source's platform and regional scope. Editorial reasons, raw evidence, private candidates and source credentials are excluded. `public/data/timeline-artwork.json` contains remote official artwork links and their sources; unavailable art retains a text fallback.

For timeline artwork, prefer high-resolution official promotional art with the game title visible. For games on Steam, check the official store's double-resolution capsule (typically 1232 × 706) before using press-page thumbnails. Verify native image dimensions and the rendered desktop/mobile crop; do not upscale small thumbnails for large cards. Games without a Steam listing use publisher/developer or platform-holder official artwork under the same criteria.


## News events

News listing, topic filters and homepage recommendations exclude `kind: release_schedule`. These events remain in the public JSON and retain detail pages because official timeline nodes depend on their evidence. Substantive DLC and experience updates can appear in news. A media review score preserves its source, date and actual tested platform; it is not presented as a Metacritic aggregate or a verified cross-platform verdict.

`public/data/news.json` contains reviewed public events and the separately maintained timeline. News events support optional additive fields: `prominence` (`featured` / `normal`), `recommendation`, `content_updated_at`, `reported_at` (nullable), and `corrections` (`text`, `recorded_at`). Existing records without these fields remain readable as ordinary news. `archive`, draft, withdrawn and merged events are excluded from this public export.

`created_at` means first recorded, not source publication. `updated_at` is the private editor version timestamp exposed by the existing contract; sort and expire news by `reported_at` instead. This is derived from original publication dates for the initial report and substantive updates; reposts, ingestion and editorial changes never make old news fresh. Missing dates remain null, and those events retain detail pages but do not enter the recent feed. `content_updated_at` retains the earlier editorial activity semantics. Progress entries add `action`, `recorded_at`, and `source_published_at`; `attach_source` entries remain factual evidence but are not new developments.

The homepage and news list show only the past seven days, excluding future and unknown dates. The window is re-evaluated in the browser after hydration and while the page is open. The homepage prioritizes actual featured events, then recent ordinary events. Featured entries require a nonempty public recommendation. Internal editor reasons, raw evidence and model records are never exported. Only explicitly authored public correction text is exported from edit history.

Each exported event gets `/news/<id>` at generation time, including direct-load HTML and page metadata. Search/topic and featured-view filters live in `/news` query parameters; kind/date controls were removed. `industry_event` covers exhibitions and showcases, separate from game release dates. Featured policy v1 prioritizes significant company changes and important exhibitions/showcases; updates and single-outlet reviews remain ordinary. These presentation rules do not alter daily-star scoring. Re-export and regenerate after withdrawal to remove the event and its static detail page.

## 趋势档案

生成 `/api/trends.json` 只读取公开游戏档案、对应的公开速读、已刊文章和周刊。每次构建自动更新，保留旧周刊及其网址。月报按游戏档案条目去重，以最早摘星日或档案文章日期中较早者估算首次收录。当月摘星按有摘星记录的游戏数统计。多标签不可相加。统计只代表本站，当前分类会回溯影响旧月份。周榜通过主 AppID 或档案成员关联，无法确认时回到原刊。缺失日榜记为未知。

细分玩法来自 `utils/playStyles.ts`。同一期的定位与循环必须共同支持判断，无速读时用简介。只在已有玩法前提下使用已刊段落补证。自动判断有盲区，尤其是混合玩法、版本变化和类比段落。无命中保留未归类，仍能按商店类型检索。编辑可在 `editorialLabels` 按规范 AppID 覆盖标签，空数组清除错误标签。修正规则需同时加入正反例。不要在公开文件记录私有笔记、编辑理由或原始评审信息。
