import { ref } from 'vue'

// 音频缓存
const audioCache = {}

function getAudio(name) {
  if (!audioCache[name]) {
    audioCache[name] = new Audio(`/audio/${name}.mp3`)
  }
  return audioCache[name]
}

// 当前设置
const soundEnabled = ref(true)
const volume = ref(0.8)

export function useSound() {
  function play(name) {
    if (!soundEnabled.value) return
    try {
      const audio = getAudio(name)
      audio.volume = volume.value
      audio.currentTime = 0
      audio.play().catch(() => {
        // 浏览器可能不允许自动播放，忽略
      })
    } catch (e) {
      // 音频播放失败，静默处理
    }
  }

  function setEnabled(enabled) {
    soundEnabled.value = enabled
  }

  function setVolume(vol) {
    volume.value = vol
  }

  return {
    play,
    setEnabled,
    setVolume,
    soundEnabled,
    volume
  }
}

// 全局单例
let instance = null
export function getSoundInstance() {
  if (!instance) {
    instance = useSound()
  }
  return instance
}
