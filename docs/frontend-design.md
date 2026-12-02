# 前端设计、预览与回退

## 当前版面

视觉规范见仓库根目录的 [DESIGN.md](../DESIGN.md)。

共用刊头由原创木刻风电视刊标、中英文刊名和主导航组成。首页头条采用通栏深紫底，读到正文时回到纸白底。编号仅用于真实刊期。

首页先展示今日之星、刊期、游戏原图、定位和三项指标。桌面端左侧进入完整游戏速读，右侧列出近期不同游戏的摘星记录和平台关注样本。手机端先读封面和速读，再依次进入往日之星和平台关注。读者可从速读末尾查看当期数据、来源和 Steam 页面。近期有符合条件的资讯时，首页继续展示资讯，随后为文章、周刊入口与采集状态。

参考了 2011 年 Kill Screen 的主文与侧栏关系、Rock Paper Shotgun 在 2018 年对大图和手机阅读的处理，以及创刊于 2018 年的 APWOT 以插画建立刊物身份的做法。[Kill Screen 网页存档](https://www.supremecourt.gov/opinions/URLs_Cited/OT2010/08-1448/08-1448-2.PDF) · [RPS 主编访谈](https://www.pcgamesinsider.biz/interviews-and-opinion/67468/from-1873-to-2018-why-rock-paper-shotgun-has-gone-for-a-new-look/) · [APWOT 的前两期](https://apwot.com/about)

资讯按日期分组，保留范围、类别、主题和关键词筛选。时间轴按年份和日期排列，节点详情保留官方依据。文章、往日之星、周刊与游戏档案使用同一套标题、正文和辅助文字层级。宽表在表格区域内横向滚动，长文章保持较窄的阅读宽度。

顶部品牌返回首页。主导航包含资讯、时间轴、周刊、往日之星、文章、游戏档案和团队。制作系统、分析方法与作者入口在页脚。

## 本次改版的 Git 基线

本轮视觉调整以前的纯排版版为 `53e3973`。本地标签 `baseline/site-before-de-slop-20261201` 指向改版前的 `72eceef`。本次设计使用 `codex/site-editorial-redesign` 分支。用 `git diff baseline/site-before-de-slop-20261201...codex/site-editorial-redesign` 查看改版内容。合入后如需回退，可对设计提交执行 `git revert <设计提交>`，随后重新生成站点。这会保留同一期间发布的游戏内容。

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
