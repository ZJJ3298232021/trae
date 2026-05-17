import { ref } from 'vue'

const MUTE_KEY = 'blackbox-audio-muted'
const SPEECH_KEY = 'blackbox-speech-on'

export type SfxId =
  | 'click'
  | 'select'
  | 'linkSuccess'
  | 'linkFail'
  | 'decoy'
  | 'timelineOk'
  | 'timelineFail'
  | 'cvrScan'
  | 'hypothesisOk'
  | 'hypothesisFail'
  | 'parallel'
  | 'report'
  | 'complete'
  | 'tab'
  | 'briefing'
  | 'type'

/** 可选网络音效（Mixkit 免费素材）；加载失败时自动回退 Web Audio */
const REMOTE_SFX: Partial<Record<SfxId, string>> = {
  click:
    'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
  linkSuccess:
    'https://assets.mixkit.co/active_storage/sfx/2018/2018-preview.mp3',
  linkFail:
    'https://assets.mixkit.co/active_storage/sfx/2572/2572-preview.mp3',
}

const muted = ref(localStorage.getItem(MUTE_KEY) === '1')
const speechOn = ref(localStorage.getItem(SPEECH_KEY) !== '0')

let ctx: AudioContext | null = null
let unlocked = false
const bufferCache = new Map<string, AudioBuffer>()
let speaking = false

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext()
  return ctx
}

export function unlockAudio() {
  if (unlocked) return
  unlocked = true
  const c = getCtx()
  if (c.state === 'suspended') void c.resume()
}

function now() {
  return getCtx().currentTime
}

function tone(
  freq: number,
  start: number,
  dur: number,
  type: OscillatorType = 'sine',
  gain = 0.12,
  ramp: 'exp' | 'lin' = 'exp',
) {
  const c = getCtx()
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(gain, start + 0.02)
  if (ramp === 'exp') {
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  } else {
    g.gain.linearRampToValueAtTime(0, start + dur)
  }
  osc.connect(g)
  g.connect(c.destination)
  osc.start(start)
  osc.stop(start + dur + 0.05)
}

function noiseBurst(start: number, dur: number, gain = 0.06) {
  const c = getCtx()
  const bufferSize = Math.floor(c.sampleRate * dur)
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize)
  }
  const src = c.createBufferSource()
  const g = c.createGain()
  const filter = c.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 1200
  filter.Q.value = 0.8
  src.buffer = buffer
  g.gain.setValueAtTime(gain, start)
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  src.connect(filter)
  filter.connect(g)
  g.connect(c.destination)
  src.start(start)
}

async function loadRemote(url: string): Promise<AudioBuffer | null> {
  if (bufferCache.has(url)) return bufferCache.get(url)!
  try {
    const res = await fetch(url, { mode: 'cors' })
    if (!res.ok) return null
    const ab = await res.arrayBuffer()
    const buf = await getCtx().decodeAudioData(ab)
    bufferCache.set(url, buf)
    return buf
  } catch {
    return null
  }
}

async function playBuffer(buf: AudioBuffer, volume = 0.35) {
  const c = getCtx()
  const src = c.createBufferSource()
  const g = c.createGain()
  src.buffer = buf
  g.gain.value = volume
  src.connect(g)
  g.connect(c.destination)
  src.start()
}

function proceduralSfx(id: SfxId) {
  const t = now()
  switch (id) {
    case 'click':
      tone(880, t, 0.06, 'square', 0.05)
      break
    case 'select':
      tone(520, t, 0.05, 'sine', 0.08)
      tone(780, t + 0.05, 0.07, 'sine', 0.07)
      break
    case 'tab':
      tone(440, t, 0.04, 'triangle', 0.06)
      break
    case 'linkSuccess':
      tone(523, t, 0.1, 'sine', 0.1)
      tone(659, t + 0.1, 0.1, 'sine', 0.1)
      tone(784, t + 0.2, 0.15, 'sine', 0.12)
      break
    case 'linkFail':
    case 'decoy':
      tone(180, t, 0.25, 'sawtooth', 0.08)
      noiseBurst(t + 0.05, 0.12, 0.04)
      break
    case 'timelineOk':
      tone(392, t, 0.08, 'sine', 0.09)
      tone(494, t + 0.08, 0.08, 'sine', 0.09)
      tone(587, t + 0.16, 0.12, 'sine', 0.1)
      tone(784, t + 0.28, 0.2, 'sine', 0.11)
      break
    case 'timelineFail':
      tone(220, t, 0.3, 'triangle', 0.1)
      tone(196, t + 0.15, 0.35, 'triangle', 0.09)
      break
    case 'cvrScan':
      noiseBurst(t, 0.35, 0.07)
      tone(340, t + 0.1, 0.15, 'sine', 0.05)
      break
    case 'hypothesisOk':
      tone(600, t, 0.12, 'sine', 0.09)
      tone(900, t + 0.1, 0.14, 'sine', 0.08)
      break
    case 'hypothesisFail':
      tone(300, t, 0.2, 'square', 0.06)
      break
    case 'parallel':
      tone(330, t, 0.2, 'sine', 0.1)
      tone(415, t + 0.15, 0.2, 'sine', 0.1)
      tone(523, t + 0.3, 0.35, 'sine', 0.12)
      noiseBurst(t, 0.08, 0.03)
      break
    case 'briefing':
      tone(262, t, 0.15, 'sine', 0.08)
      tone(330, t + 0.12, 0.2, 'sine', 0.08)
      break
    case 'report':
      tone(440, t, 0.1, 'triangle', 0.08)
      tone(554, t + 0.12, 0.15, 'triangle', 0.08)
      break
    case 'complete':
      tone(523, t, 0.1, 'sine', 0.1)
      tone(659, t + 0.1, 0.1, 'sine', 0.1)
      tone(784, t + 0.2, 0.1, 'sine', 0.1)
      tone(1047, t + 0.3, 0.35, 'sine', 0.12)
      break
    case 'type':
      tone(1200, t, 0.02, 'square', 0.02)
      break
    default:
      tone(600, t, 0.08, 'sine', 0.06)
  }
}

export async function playSfx(id: SfxId) {
  if (muted.value) return
  unlockAudio()
  const url = REMOTE_SFX[id]
  if (url) {
    const buf = await loadRemote(url)
    if (buf) {
      await playBuffer(buf, id === 'click' ? 0.25 : 0.4)
      return
    }
  }
  proceduralSfx(id)
}

function pickZhVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis?.getVoices() ?? []
  return (
    voices.find((v) => v.lang.startsWith('zh') && v.name.includes('Microsoft')) ??
    voices.find((v) => v.lang.startsWith('zh-CN')) ??
    voices.find((v) => v.lang.startsWith('zh'))
  )
}

export function speakCvr(text: string) {
  if (muted.value || !speechOn.value || !window.speechSynthesis) return
  unlockAudio()
  const trimmed = text.replace(/[「」""]/g, '').slice(0, 72)
  if (!trimmed) return

  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(trimmed)
  u.lang = 'zh-CN'
  u.rate = 0.88
  u.pitch = 0.82
  u.volume = 0.85
  const voice = pickZhVoice()
  if (voice) u.voice = voice
  speaking = true
  u.onend = () => {
    speaking = false
  }
  window.speechSynthesis.speak(u)
}

export function stopSpeech() {
  window.speechSynthesis?.cancel()
  speaking = false
}

if (typeof window !== 'undefined' && window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => pickZhVoice()
}

export function useAudio() {
  function toggleMute() {
    muted.value = !muted.value
    localStorage.setItem(MUTE_KEY, muted.value ? '1' : '0')
    if (muted.value) stopSpeech()
  }

  function toggleSpeech() {
    speechOn.value = !speechOn.value
    localStorage.setItem(SPEECH_KEY, speechOn.value ? '1' : '0')
    if (!speechOn.value) stopSpeech()
  }

  return {
    muted,
    speechOn,
    speaking: () => speaking,
    toggleMute,
    toggleSpeech,
    unlockAudio,
    playSfx,
    speakCvr,
    stopSpeech,
  }
}
