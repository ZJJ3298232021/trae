<script setup lang="ts">
defineEmits<{
  start: []
}>()
</script>

<template>
  <section class="landing">
    <div class="hero-glow" aria-hidden="true" />
    <div class="landing-badge">翼创云端 · 赛题四 · 黑匣子剧场</div>
    <h1 class="landing-title">黑匣子剧场</h1>
    <p class="landing-sub">互动航空事故调查 · 三关卡完整版</p>
    <p class="landing-tagline">
      还原时间线、解码声纹、推演假设、串联证据——<br />
      在散落的线索中回答：<strong>我们如何避免下一次？</strong>
    </p>
    <ul class="feature-list">
      <li>3 起独立案件 · 难度递进解锁</li>
      <li>时间线拼图 · CVR 声纹定位 · 假设成立/排除</li>
      <li>干扰证据陷阱 · 真实历史事故对照 · 成就徽章</li>
    </ul>
    <button type="button" class="btn-primary" @click="$emit('start')">
      进入案件档案室
    </button>
    <p class="landing-note">
      建议开启声音：CVR 片段使用浏览器中文语音合成；音效在网络不可用时自动回退为合成音。
    </p>
  </section>
</template>

<style scoped>
.landing {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 64px);
  padding: 48px 24px;
  text-align: center;
}

.hero-glow {
  position: absolute;
  inset: 10% 20%;
  background: radial-gradient(
    ellipse at center,
    rgba(255, 140, 50, 0.18) 0%,
    transparent 70%
  );
  pointer-events: none;
}

.landing-badge {
  position: relative;
  font-size: 12px;
  letter-spacing: 0.15em;
  color: var(--amber);
  border: 1px solid var(--amber-dim);
  padding: 6px 14px;
  border-radius: 999px;
  margin-bottom: 24px;
}

.landing-title {
  position: relative;
  font-size: clamp(2.2rem, 6vw, 3.5rem);
  font-weight: 600;
  margin: 0 0 8px;
  color: var(--text-bright);
}

.landing-sub {
  position: relative;
  font-size: 1.1rem;
  color: var(--text-muted);
  margin: 0 0 24px;
}

.landing-tagline {
  position: relative;
  max-width: 520px;
  line-height: 1.7;
  color: var(--text-soft);
  margin: 0 0 24px;
}

.landing-tagline strong {
  color: var(--amber);
}

.feature-list {
  position: relative;
  list-style: none;
  padding: 0;
  margin: 0 0 32px;
  text-align: left;
  max-width: 360px;
}

.feature-list li {
  font-size: 14px;
  color: var(--text-muted);
  padding: 8px 0 8px 20px;
  position: relative;
}

.feature-list li::before {
  content: '▸';
  position: absolute;
  left: 0;
  color: var(--teal);
}

.landing-note {
  position: relative;
  margin-top: 32px;
  font-size: 12px;
  color: var(--text-dim);
}
</style>
