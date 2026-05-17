import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { unlockAudio } from './composables/useAudio'

const app = createApp(App)
app.mount('#app')

document.addEventListener(
  'pointerdown',
  () => unlockAudio(),
  { once: true, passive: true },
)
