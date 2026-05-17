<script setup lang="ts">
defineProps<{
  message: string | null
  type: 'error' | 'success' | 'info'
}>()
</script>

<template>
  <Transition name="toast">
    <div v-if="message" :class="['toast', type]" role="status">
      {{ message }}
    </div>
  </Transition>
</template>

<style scoped>
.toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2000;
  max-width: min(90vw, 480px);
  padding: 14px 22px;
  border-radius: 10px;
  font-size: 14px;
  line-height: 1.5;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.45);
}

.toast.error {
  background: rgba(127, 29, 29, 0.95);
  border: 1px solid #ef4444;
  color: #fecaca;
}

.toast.success {
  background: rgba(19, 78, 74, 0.95);
  border: 1px solid var(--teal);
  color: #ccfbf1;
}

.toast.info {
  background: var(--panel-elevated);
  border: 1px solid var(--border);
  color: var(--text-soft);
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(12px);
}
</style>
