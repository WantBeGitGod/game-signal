# Game Signal public site

Public Nuxt 3 site for the Game Signal publication.

- The repository contains only reviewed content, static public data and owned/generated visual assets.
- Raw databases, scraper code, credentials, browser profiles and draft research remain private.
- Local and preview builds use `noindex,nofollow`. The Pages deployment builds the public edition for https://ngamesign.com/.

## Development

```powershell
npm ci
npm run dev
node --experimental-strip-types --test tests/*.mjs
npm run typecheck
npm run generate
```

The private production pipeline writes public data under `public/data/` and approved cases under `content/`. Case exports carry a resolved `cover_image_url`, normally reusing the canonical game's Steam preview image, so the case index and article page share one visual identity.

## Information architecture

The logo returns to the homepage with the complete two-minute game fit. Header navigation:

- 找游戏（按最佳人数、玩法、多人体验及口碑筛选）
- 资讯
- 时间轴
- 趋势档案（类型月报、每周追踪、全部游戏）
- 往日之星
- 文章

Team profiles, methodology, production system and author links remain in the footer so the first scan keeps attention on published work instead of meta pages.

## Commercial access reservation

Every article in this static site is readable. Membership and unlock labels are hidden. The following fields reserve a possible future commercial boundary.

- public weekly issues and daily `今日之星` remain free;
- reviewed cases can declare `access: free | members | paid | embargo`;
- `available_at` can support member early access or delayed public unlocks;
- detailed game/team data must stay out of `public/data` until a real server-side access layer exists.

## Public contract

- [Data contract](docs/data-contract.md)
- [Signal method](docs/signal-method.md)
- [Frontend design, local preview and Git rollback](docs/frontend-design.md)

## GitHub Pages activation

Deployments from `main` set `NUXT_APP_BASE_URL=/` and `NUXT_PUBLIC_PREVIEW=false`. Run `npm run generate` for a local preview. Set `NUXT_PUBLIC_PREVIEW=false` explicitly to verify the production build without deploying it. The script checks new editorial annotations before generation and verifies canonical URLs and indexing directives before creating `robots.txt` and `sitemap.xml`. Redirect-only legacy article URLs are excluded from the sitemap.

When reviewing an editorial check failure, correct the source copy and re-export. Never approve new exceptions by regenerating the baseline. See [the publication boundary](docs/adr/0001-public-indexing.md).

The deploy job only runs after a successful static build, so a failed build does not replace the last valid Pages deployment.
