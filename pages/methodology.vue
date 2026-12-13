<template>
  <div class="page-shell article-shell">
    <header class="page-intro">
      <h1 class="balanced-title">
        信号与评分方法
      </h1>
      <p>选星分衡量当天的市场信号。在线人数能反映关注度，不能衡量游戏品质或销量。</p>
    </header>
    <section class="method-grid">
      <article v-for="item in methods" :key="item.code">
        <h2>{{ item.title }}</h2>
        <p>{{ item.text }}</p>
      </article>
    </section>
    <section class="method-note">
      <h2 class="balanced-title">
        评分依据
      </h2>
      <p>
        系统先判断当天是否存在合格发行事件，再比较峰值规模和是否突破历史高点；连续出现只保留为审计材料，不额外得分。
        同一 App ID 的次数上限与分数折算分别计算：2026 年 10 月 22 日起，前 90 天已有两次摘星的游戏当天不能再次入选；过去 365 天的实际摘星继续参与分数折算。已确认的试玩版与正式版共享家族曝光次数，但不互相传递分数债务。
        评价等级由同一份可靠快照的好评率和评论总数共同决定。当天数据不完整时，最多回看一天。评论不足十条或缺少可靠数据时，倍率为 1。统计包含所有语言和购买方式，可能与商店页显示的评价不同。
      </p>
      <p>例如，100 条评论中有 95 条好评，属于“特别好评”。评论达到 500 条、好评率仍为 95% 时，才进入“好评如潮”。</p>
    </section>
    <section v-if="scoring?.review_tier_multipliers" class="method-note" id="reviews">
      <h2>玩家评价倍率</h2>
      <p>自 {{ scoring.review_tier_scoring_effective_date }} 起，先按好评率分组，再看评论数。每款游戏只使用一档倍率。</p>
      <table class="tiers">
        <thead><tr><th>评价等级</th><th>好评率</th><th>评论数</th><th>倍率</th></tr></thead>
        <tbody><tr v-for="[key, name, ratio, count] in tiers" :key="key">
          <th scope="row">{{ name }}</th><td>{{ ratio }}</td><td>{{ count }}</td>
          <td>×{{ scoring.review_tier_multipliers[key]?.toFixed(2) }}</td>
        </tr></tbody>
      </table>
      <details><summary>历史刊期</summary><p>2026 年 9 月 5 日至 10 月 10 日，好评率超过 90% 的奖励要求至少 100 条评论。各期保留当时采用的规则。</p></details>
    </section>
    <section v-if="scoring" class="scoring-sheet">
      <div>
        <h2>当前评分权重</h2>
      </div>
      <dl>
        <div>
          <dt>适用范围</dt>
          <dd>以下为现行规则。历史刊期沿用各自的评分版本。</dd>
        </div>
        <div>
          <dt>发行窗口</dt>
          <dd>每轮发行后的 180 天可正常参评，前 30 天享受新游 ×1.25。EA 到正式版相隔 ≤180 天继承原有窗口与全部计分历史；相隔 >180 天，正式版独立起算。重大更新／DLC 证据窗口 14 天。</dd>
        </div>
        <div>
          <dt>人数权重</dt>
          <dd>峰值达到 {{ scoring.balanced_low_peak_score_cap?.toLocaleString() }} 人时得 {{ scoring.low_peak_score_weight }} 分，达到 {{ scoring.balanced_peak_score_cap?.toLocaleString() }} 人时得满分 {{ scoring.balanced_peak_score_weight }} 分。各段内按人数线性计算。</dd>
        </div>
        <div>
          <dt>增长权重</dt>
          <dd>超越过往最高峰值，最高 {{ scoring.record_growth_weight }} 分</dd>
        </div>
        <div>
          <dt>老游戏回归</dt>
          <dd>正常参评窗口结束后，仅限当前发行周期两年内，须有官方重大更新／DLC，且峰值严格超过该周期此前历史纪录 30%；不设绝对人数下限，缺少历史证据暂不入选。满三年排除采集与选星；原作日期不覆盖独立发行版本日期。</dd>
        </div>
        <div>
          <dt>出现天数</dt>
          <dd>保留审计，固定 {{ scoring.days_seen_score_weight }} 分</dd>
        </div>
        <div>
          <dt>发行事件倍率</dt>
          <dd>{{ eventRule }}</dd>
        </div>
        <div>
          <dt>连续接近榜首</dt>
          <dd>此前从未摘星且连续排名第二或第三的游戏，从第 {{ scoring.unstarred_runner_up_bonus_start_days }} 天起，每天多加 {{ scoring.unstarred_runner_up_bonus_step }} 分，最多 {{ scoring.unstarred_runner_up_bonus_cap }} 分。这项奖励在倍率折算后加入。</dd>
        </div>
        <div>
          <dt>固定类型加分</dt>
          <dd>全部取消；标签只解释发行节点</dd>
        </div>
        <div>
          <dt>年度重复摘星折算</dt>
          <dd>{{ repeatRule }}</dd>
        </div>
        <div>
          <dt>产品家族曝光</dt>
          <dd>{{ scoring.product_family_repeat_window_days || 30 }} 天最多 {{ scoring.product_family_repeat_window_max_wins || 4 }} 次，试玩最多占前 {{ scoring.product_family_trial_window_max_wins || 3 }} 次</dd>
        </div>
        <div>
          <dt>评论核验阈值</dt>
          <dd>首次可靠观察超过 {{ (scoring.release_review_verification_threshold || 5000).toLocaleString() }} 条只触发核验，不直接定案</dd>
        </div>
        <div>
          <dt>次数上限与连续摘星冷却</dt>
          <dd>{{ scoring.repeat_ceiling_window_effective_date || "2026-10-22" }} 起，同一 App ID 在滚动 {{ scoring.daily_star_repeat_window_days || 90 }} 天最多摘星 {{ scoring.daily_star_repeat_window_max_wins || 2 }} 次；10 月 17—21 日仍为 30 天最多两次。两连庄后冷却完整 7 天，此后每次摘星再冷却 7 天。独立正式版周期不清除同 App ID 的次数记录或年度扣分。</dd>
        </div>
        <div>
          <dt>冷却后的复选</dt>
          <dd>2026-09-23 起，复选以冷却节奏控制，不再强制比上次摘星峰值增长 30%；冷却结束按当日分数竞争。</dd>
        </div>
      </dl>
    </section>
  </div>
</template>

<script setup lang="ts">
useEditionSeo({ title: "分析方法" })
const { data: scoring } = await useScoring()
const repeatRule = computed(() => {
  if (!scoring.value) return ""
  const multipliers = [1, ...(scoring.value.balanced_star_score_multipliers || scoring.value.cumulative_star_score_multipliers)].map(percent).join(" / ")
  const days = scoring.value.repeat_score_window_days || 365
  return `过去 ${days} 天实际摘星 0 / 1 / 2 / 3 / 4 次及以上，分数分别乘以 ${multipliers}。旧规则及同 App ID 早期发行周期的摘星均计入，每条记录逐日到期；次数限制解除不清空年度扣分。`
})
const eventRule = computed(() => {
  if (!scoring.value) return ""
  return "已确认新作及独立正式版周期的前 30 天 ×1.25；EA 转正间隔超过 180 天才重新起算。试玩、测试与重大更新不享受新游加分。"
})
const tiers = [
  ["overwhelmingly_positive", "好评如潮", "≥95%", "≥500"],
  ["very_positive", "特别好评", "≥80% 且未达上一档", "≥50"],
  ["positive", "好评", "≥80%", "10–49"],
  ["mostly_positive", "多半好评", "70% 至不足 80%", "≥10"],
  ["mixed", "褒贬不一", "40% 至不足 70%", "≥10"],
  ["mostly_negative", "多半差评", "20% 至不足 40%", "≥10"],
  ["negative", "差评", "不足 20%", "10–49"],
  ["very_negative", "特别差评", "不足 20%", "50–499"],
  ["overwhelmingly_negative", "差评如潮", "不足 20%", "≥500"]
] as const
const methods = [
  { code: "01", title: "新作起量", text: "首次进入市场的产品在 30 天窗口内快速进入可见区间；有官方 Advanced Access 时，从实际开放游玩的日期起算。" },
  { code: "05", title: "老游起量", text: "当前发行周期已超过 30 天的普通发行候选，不再标为新作；标签不额外加分，仍需满足参评与摘星条件。" },
  { code: "02", title: "试玩起量", text: "Demo 或 Playtest 可以独立成为今日之星，但必须明确标注试玩身份，不能冒充正式首发。" },
  { code: "03", title: "正式版起量", text: "EA 转正间隔 ≤180 天继承原周期，>180 天独立计算加分、峰值、冷却与观测门槛。同 App ID 的摘星次数上限与年度扣分仍跨周期保留；公开摘星档案完整保留，EA 日期未知时不擅自重置。" },
  { code: "04", title: "重大更新回流", text: "只有近 14 天内可核验的大型版本、资料片、实质赛季内容或系统重做可以让老游戏重新参选；补丁、折扣与普通回流不行。" }
]
function percent(value: number) {
  return `${Math.round(value * 100)}%`
}
</script>
