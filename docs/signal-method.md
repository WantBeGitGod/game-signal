# Signal method

Game Signal identifies unusual Steam movements with deterministic rules, then uses human research to explain selected cases.

## Ranking

The published configuration in `public/data/scoring.json` contains both legacy and current weights. The method page uses the balanced peak curve, record growth, release context, review tier, repeat history and the final contender bonus. Signal labels and consecutive observations have no fixed point value. The current peak curve gives 18 points at 20,000 players and reaches 40 points at 80,000.

From 2026-10-11, use the reliable review ratio and total from the same observation, with at most one previous day of fallback. Missing data and fewer than ten reviews are neutral. Current multipliers come from `review_tier_multipliers`. The former uniform 100-review reward minimum applies only to its historical period.

From 2026-10-22, the same AppID may win at most twice in rolling 90 days (D−90 through D−1); October 17–21 retains the 30-day two-win ceiling. Separately, actual same-AppID stars in D−365 through D−1 reduce scores by 1.00 / 0.85 / 0.75 / 0.60 / 0.50 for zero / one / two / three / four-plus prior wins. Earlier-rule and earlier-cycle publications count; an EA-to-formal reset or expiry of the publication window never clears annual debt. Distinct AppIDs do not share score debt. Verified product families retain their separate 30-day four-win ceiling and three-trial-win limit. Historical published facts remain unchanged. The public homepage shows each star's all-time `摘星次数`.

For public Chinese-language pages, verified Chinese titles are preferred for display. This does not change ranking identity: appid and canonical aliases remain the source of truth for repeat-window debt.

## Editorial boundary

The daily issue publishes one verifiable 今日之星. The weekly ranking can appear before its related articles. Each article links to its game archive when available. A late article never changes a historical winner.
