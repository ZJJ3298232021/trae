<script setup lang="ts">
import type { CaseData } from '../types/investigation'

defineProps<{
  caseData: CaseData
}>()

defineEmits<{
  begin: []
  back: []
}>()

const featureTips: Record<string, string> = {
  timeline: '时间线：用 ↑↓ 将事件从早到晚排列并校验',
  cvr: 'CVR 声纹：点击波形上的异常点解码关键通话',
  hypothesis: '假设推演：阅读依据证据后判定成立或排除',
  decoy: '干扰项：错误证据组合会触发提示，请勿强行关联',
}
</script>

<template>
  <section class="briefing">
    <button type="button" class="back-btn" @click="$emit('back')">← 返回档案室</button>
    <header class="briefing-header">
      <span class="diff">{{ caseData.difficultyLabel }}</span>
      <span class="case-id">{{ caseData.flight }}</span>
      <h2>{{ caseData.title }}</h2>
      <p class="tagline">{{ caseData.tagline }}</p>
    </header>
    <div class="briefing-grid">
      <dl>
        <div>
          <dt>航线</dt>
          <dd>{{ caseData.route }}</dd>
        </div>
        <div>
          <dt>机型</dt>
          <dd>{{ caseData.aircraft }}</dd>
        </div>
        <div>
          <dt>时间</dt>
          <dd>{{ caseData.date }}</dd>
        </div>
      </dl>
      <article class="briefing-body">
        <p>{{ caseData.briefing }}</p>
      </article>
    </div>
    <div class="briefing-tips">
      <h3>本关玩法模块</h3>
      <ul>
        <li v-for="f in caseData.features" :key="f">{{ featureTips[f] ?? f }}</li>
        <li>证据墙：关联全部 {{ caseData.causalLinks.length }} 条因果链</li>
        <li>全部模块完成后方可提交调查结论</li>
      </ul>
    </div>
    <button type="button" class="btn-primary" @click="$emit('begin')">
      进入调查指挥席
    </button>
  </section>
</template>

<style scoped>
.briefing {
  max-width: 720px;
  margin: 0 auto;
  padding: 24px 20px 48px;
}

.back-btn {
  background: none;
  border: none;
  color: var(--text-dim);
  cursor: pointer;
  font-size: 14px;
  padding: 0;
  margin-bottom: 16px;
}

.back-btn:hover {
  color: var(--amber);
}

.briefing-header {
  margin-bottom: 24px;
}

.diff {
  display: inline-block;
  font-size: 11px;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--amber-bg);
  color: var(--amber);
  margin-right: 8px;
}

.case-id {
  font-family: var(--mono);
  font-size: 13px;
  color: var(--teal);
  letter-spacing: 0.1em;
}

.briefing-header h2 {
  margin: 12px 0 4px;
  font-size: 1.75rem;
  color: var(--text-bright);
}

.tagline {
  margin: 0;
  color: var(--text-muted);
  font-size: 15px;
}

.briefing-grid {
  display: grid;
  gap: 20px;
  margin-bottom: 24px;
}

dl {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px;
  margin: 0;
}

dt {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-dim);
  margin-bottom: 4px;
}

dd {
  margin: 0;
  color: var(--text-soft);
  font-size: 14px;
}

.briefing-body {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 20px;
  line-height: 1.75;
  color: var(--text-soft);
}

.briefing-tips {
  background: var(--panel-elevated);
  border-left: 3px solid var(--amber);
  padding: 16px 20px;
  border-radius: 0 12px 12px 0;
  margin-bottom: 32px;
}

.briefing-tips h3 {
  margin: 0 0 12px;
  font-size: 14px;
  color: var(--amber);
}

.briefing-tips ul {
  margin: 0;
  padding-left: 18px;
  color: var(--text-muted);
  line-height: 1.9;
  font-size: 14px;
}
</style>
