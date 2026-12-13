<template>
  <div class="page-shell">
    <header class="page-intro">
      <h1>今日之星和周刊是怎样被做出来的</h1>
      <p>系统每天采集 Steam 数据并按规则选星。AI 协助整理来源和撰写文章，作者负责复核与修订。</p>
    </header>
    <section class="pipeline">
      <article v-for="step in steps" :key="step.title">
        <component :is="step.icon" :size="24" />
        <h2>{{ step.title }}</h2>
        <p>{{ step.text }}</p>
      </article>
    </section>
    <StatusStrip :status="status" detailed />
    <section class="system-rule">
      <h2>公开边界</h2>
      <p>网站公开评分方法、信号定义、整理后的趋势序列和来源。原始数据库、浏览器登录态、密钥、日志、AI 假设与未审核草稿始终留在私有生产系统。</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { Database, Filter, SearchCheck, PenLine, Send } from "lucide-vue-next"
useEditionSeo({ title: "制作系统" })
const { data: status } = await useStatus()
const steps = [
  { icon: Database, title: "采集", text: "持续记录 Steam 趋势与商店公开信息，每日整理观测结果。" },
  { icon: Filter, title: "评分", text: "按公开规则选出今日之星，并汇总一周的排名。AI 不参与排名。" },
  { icon: SearchCheck, title: "研究", text: "优先查阅官方资料，结合玩家反馈，分析变化原因。" },
  { icon: PenLine, title: "审核", text: "发布前自动检查格式与来源，作者持续复核已发布的文章与资料。" },
  { icon: Send, title: "发布", text: "整理后的静态数据自动进入公开仓库，并由 GitHub Pages 部署。" }
]
</script>
