# 前端设计、预览与回退

## 构成主义正式版

视觉规范见仓库根目录的 [DESIGN.md](../DESIGN.md)。

共用刊头由木刻风电视插画、双行字标和主导航组成。中文字标采用站酷小薇体，英文采用 Fraunces。两行使用已对齐的字形轮廓，手机和桌面共用同一份 SVG。字体授权见 `assets/images/licenses/`。首页头条使用炭黑底和朱红斜切面，正文使用暖纸色。

首页先展示今日之星、刊期、游戏原图、定位和三项指标。桌面端右侧进入完整游戏速读，左侧列出近期不同游戏的摘星记录和平台关注样本。手机端先读封面和速读，再依次进入往日之星和平台关注。读者可从速读末尾查看当期数据、来源和 Steam 页面。首页资讯取最近十五天的报道。窗口内没有报道时显示历史资讯入口，随后可进入文章、时间轴与每周追踪。

参考了 2011 年 Kill Screen 的主文与侧栏关系、Rock Paper Shotgun 在 2018 年对大图和手机阅读的处理，以及创刊于 2018 年的 APWOT 以插画建立刊物身份的做法。[Kill Screen 网页存档](https://www.supremecourt.gov/opinions/URLs_Cited/OT2010/08-1448/08-1448-2.PDF) · [RPS 主编访谈](https://www.pcgamesinsider.biz/interviews-and-opinion/67468/from-1873-to-2018-why-rock-paper-shotgun-has-gone-for-a-new-look/) · [APWOT 的前两期](https://apwot.com/about)

- **资讯**以最近一条有效报道开篇，单列头条后从列表去重。搜索或切换范围后优先展示匹配结果。下方按日期分组，可以切换时间范围、类别、主题与关键词。
- **大作时间轴**在封面下用一条竖线贯穿全部年份，桌面上的日期与作品左右交替，手机把主线移到左侧。官方配图缺失或加载失败时使用游戏名和工作室组成的字版。点击作品可核对平台和官方依据，年份筛选与节点跳转均保留。
- **周刊**目录按刊期浏览，内页以期号、起止日期和标题开篇，再进入游戏、榜单与图表。宽表在表格区域内横向滚动。
- **往日之星**按年月组织已发布刊期，以日期、封面、游戏名和观测口径对齐展示，同一游戏的历次摘星分别保留。
- **文章**沿用暖金纸和斜切栏签，目录提供全部和精选视图。文章开头显示原题、日期和封面，暖纸正文旁列出游戏档案及摘星记录。手机端相关链接移到文末。
- **趋势档案**把类型月报、每周追踪和全部游戏收在同一入口，保留历期周刊原文。全部游戏按游戏名、文章标题或开发团队搜索，支持筛选曾摘星、有文章的作品。首次展示 12 条，按需展开。详情页仅列出该游戏及其产品家族的文章和摘星日期。

顶部品牌返回首页。主导航包含资讯、时间轴、趋势档案、往日之星和文章。团队档案、制作系统、分析方法与作者入口在页脚。

## 内页实现与验证

`EditionBand` 提供暖金、星历和红黑三种栏头。共用色值见 `constructivist.css`，内页结构和断点见 `edition.css`。文章标题只在展示时分行，来源 Markdown 和分享标题保持不变。历史文章没有一级标题时也会显示完整刊头。

- 保留 `/cases` 趋势档案、`/games/<slug>` 游戏详情与 `/cases/<slug>` 旧文章转址。详情页高亮上级栏目。栏目状态可通过 `?month=YYYY-MM`、`?view=featured`、`?q=关键词&filter=articles&page=2` 回到同一视图。规范链接不包含筛选参数。
- 在 320、390、768、1440 像素检查长短标题、单个观测值、封面断图、无匹配搜索、按月浏览、窄屏榜单与键盘焦点。确认从文章进入游戏档案后能回看当期记录。
- 运行 README 的测试与生成命令。预览构建保留禁止收录指令，正式构建允许索引。发布后通过先前的稳定提交进行 Git revert，再走相同检查。

## 首页版本记录

`codex/home-stepped-spread` 在正式版配色上重排首页。栏目名、游戏名、导语和指标使用递进的起始位置；封面下缘的斜线接到右侧的游戏速读，往日之星位于左侧。游戏资讯以中缝分隔主报道和其余报道，仍沿用原先的近期资讯选取规则。单条报道独立排版，手机按主报道在前的顺序单列阅读。

楔形预览分支为 `codex/home-wedge-proof`，从阶梯版 `d3b0872` 分出。封面红色面在黑底与纸白的交界向右收尖。宽屏上，往日之星与游戏速读栏头按 4° 向右上扬的方向对齐；资讯区两栏的报道起点按 7.5° 向右下降。两组标尺只参与布局计算。手机按阅读顺序排成单列。

2026-12-12 上线的首页采用 `codex/home-print-sections`（`7fdcac2`）的设计。朱红与炭黑沿同一条斜边收齐，游戏原图加上暖白细边与墨色外线，往日之星栏签增加上下留白。首页资讯改作深色横排名录，每条保留标题、报道时间和可展开的摘要与来源。游戏文章改用暖金色底和左右交错的图文，手机上依次显示封面和标题。

2026-12-19 调整首页「今日之星」。视口宽度大于 720px 时，封面占左半栏，游戏名、信号标签、导语和指标在右半栏从上到下左对齐。长标题在右栏内换行。宽度不超过 720px 时单列显示，游戏名在封面上方，与封面左对齐。缺图或图片加载失败时，文字直接使用可用栏宽。单期详情页沿用原布局。

上一版设计发布提交为 `d75fc88`，此前的浅底斜图预览保存在 `codex/home-diagonal-proof`（`cca3afa`）。

## 本次改版的 Git 基线

2026-12-04 确认上线的设计提交为 `5774711`。设计分支为 `codex/constructivist-edition`，从上一版刊物设计 `5a1450d` 分出。可用 `git diff 5a1450d...codex/constructivist-edition` 检查本轮改动。上一版保留在 `codex/site-editorial-redesign`。更早的纯排版版为 `53e3973`，最初备份标签 `baseline/site-before-de-slop-20261201` 指向 `72eceef`。如需撤销已合入的设计，可对相应设计提交执行 `git revert <设计提交>`，再重新生成站点。

## Local review

```powershell
Set-Location <site-repo>
npm run dev -- --host 127.0.0.1 --port 3100
```

Open http://127.0.0.1:3100. Stop the development server before running `npm run generate`; Nuxt prevents these processes from sharing its build directory. The reviewed design was merged into main on 2026-09-06 with owner authorization. Pushes to main run the existing GitHub Pages build and deployment.

## Git backup and rollback

Run these commands from your local public-site repository. Replace `<site-repo>` with its checkout directory.

- Accepted release: tag `frontend-approved-20260906`; UI refinement commit `a14f850`, daily issue commit `1bff8ab`. Revert `a14f850` to undo only the final UI refinement while keeping the September 5 issue.
- Original frontend: annotated tag `frontend-before-redesign-20260906`, commit `eac6278`.
- Design branch: `codex/frontend-redesign-20260906`.
- First redesign / subdued palette: annotated tag `frontend-redesign-20260906` (`898c903`).
- Color and readability refinement: annotated tag `frontend-pop-20260906`.
- Weekly title fix: commit `8a88c47`.
- Archive title / stronger color refinement: tag `frontend-bold-20260906`. Undo this iteration with `git revert frontend-bold-20260906`, then generate again.

After reverting the later archive refinement and weekly title fix (`git revert 8a88c47`), to undo the color/readability refinement and restore the first redesign while preserving later content commits, start from a clean working tree and create a normal revert commit:

```powershell
Set-Location <site-repo>
git status --short
git revert frontend-pop-20260906
npm run generate
```

To return all the way to the original frontend, also run `git revert frontend-redesign-20260906` after reverting the refinement, then generate again.

If later edits touch the same frontend lines, Git may request conflict resolution. Do not use `reset --hard` to discard intervening publications or other work.

To inspect the original frontend independently without changing the active checkout:

```powershell
git worktree add --detach ../game-signal-original-preview frontend-before-redesign-20260906
```

The original code, styles and assets are retained in the tag. The worktree needs its own dependencies before running. Git rollback alone changes local source; an already deployed site still requires its normal deployment procedure.
