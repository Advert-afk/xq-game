<template>
  <div class="settings-page">
    <div class="settings-header">
      <button class="back-btn" @click="$router.push('/')">
        <span>← 返回</span>
      </button>
      <h2>设置</h2>
    </div>

    <div class="settings-content">
      <!-- 音效设置 -->
      <div class="setting-group">
        <h3 class="group-title">音效</h3>
        <div class="setting-item">
          <span>音效开关</span>
          <label class="toggle-switch">
            <input type="checkbox" v-model="soundEnabled" @change="persistSettings" />
            <span class="toggle-slider"></span>
          </label>
        </div>
        <div class="setting-item">
          <span>音量</span>
          <div class="volume-control">
            <input
              type="range"
              min="0"
              max="100"
              v-model.number="volume"
              @change="persistSettings"
              class="volume-slider"
            />
            <span class="volume-value">{{ volume }}%</span>
          </div>
        </div>
      </div>

      <!-- 主题设置 -->
      <div class="setting-group">
        <h3 class="group-title">主题</h3>
        <div class="setting-item">
          <span>棋盘配色</span>
          <div class="theme-buttons">
            <button
              class="theme-btn"
              :class="{ active: theme === 'classic' }"
              @click="theme = 'classic'; persistSettings()"
            >
              <span class="theme-preview classic-preview"></span>
              <span>经典红木</span>
            </button>
            <button
              class="theme-btn"
              :class="{ active: theme === 'bamboo' }"
              @click="theme = 'bamboo'; persistSettings()"
            >
              <span class="theme-preview bamboo-preview"></span>
              <span>淡雅竹青</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 帮助 -->
      <div class="setting-group">
        <h3 class="group-title">帮助说明</h3>
        <div class="help-content">
          <div class="help-item">
            <span class="help-icon">👆</span>
            <span>点击己方棋子选中，再点击目标位置走棋</span>
          </div>
          <div class="help-item">
            <span class="help-icon">🟢</span>
            <span>绿色圆点表示可以走到的位置</span>
          </div>
          <div class="help-item">
            <span class="help-icon">🔴</span>
            <span>红色圆环表示可以吃子的位置</span>
          </div>
          <div class="help-item">
            <span class="help-icon">↩</span>
            <span>点击「悔棋」可撤销上一步</span>
          </div>
          <div class="help-item">
            <span class="help-icon">⚠</span>
            <span>将军时会有提示音和闪烁提醒</span>
          </div>
        </div>
      </div>

      <!-- 关于 -->
      <div class="setting-group">
        <h3 class="group-title">关于</h3>
        <div class="about-content">
          <p>中国象棋单机版 v1.0</p>
          <p>专为老年人设计的离线象棋游戏</p>
          <p>无需网络，随时随地轻松下棋</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { saveSettings, loadSettings } from '../composables/useStorage.js'

const saved = loadSettings()
const soundEnabled = ref(saved?.soundEnabled !== false)
const volume = ref(saved?.volume ?? 80)
const theme = ref(saved?.theme ?? 'classic')

function persistSettings() {
  saveSettings({
    soundEnabled: soundEnabled.value,
    volume: volume.value,
    theme: theme.value
  })
}

// 初始保存
if (!saved) {
  persistSettings()
}
</script>

<style scoped>
.settings-page {
  min-height: 100vh;
  background: #FDF5E6;
  padding: 0;
}

.settings-header {
  display: flex;
  align-items: center;
  padding: 16px;
  background: #8B4513;
  color: #FFF;
  gap: 16px;
}

.back-btn {
  background: none;
  border: none;
  color: #FFF;
  font-size: 18px;
  cursor: pointer;
  font-family: inherit;
  padding: 4px 8px;
  -webkit-tap-highlight-color: transparent;
}

.settings-header h2 {
  margin: 0;
  font-size: 22px;
}

.settings-content {
  padding: 16px;
}

.setting-group {
  background: #FFF;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.group-title {
  font-size: 18px;
  color: #8B4513;
  margin: 0 0 12px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #E8D5B7;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  font-size: 16px;
  color: #2C3E50;
}

/* 开关样式 */
.toggle-switch {
  position: relative;
  display: inline-block;
  width: 52px;
  height: 28px;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  inset: 0;
  background-color: #BDC3C7;
  border-radius: 28px;
  transition: 0.3s;
}

.toggle-slider::before {
  content: '';
  position: absolute;
  height: 22px;
  width: 22px;
  left: 3px;
  bottom: 3px;
  background-color: #FFF;
  border-radius: 50%;
  transition: 0.3s;
}

input:checked + .toggle-slider {
  background-color: #27AE60;
}

input:checked + .toggle-slider::before {
  transform: translateX(24px);
}

/* 音量 */
.volume-control {
  display: flex;
  align-items: center;
  gap: 8px;
}

.volume-slider {
  width: 120px;
  height: 6px;
  -webkit-appearance: none;
  appearance: none;
  background: #BDC3C7;
  border-radius: 3px;
  outline: none;
}

.volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #C0392B;
  cursor: pointer;
}

.volume-value {
  font-size: 14px;
  color: #7F8C8D;
  min-width: 36px;
  text-align: right;
}

/* 主题 */
.theme-buttons {
  display: flex;
  gap: 12px;
}

.theme-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border: 2px solid #BDC3C7;
  border-radius: 8px;
  background: #FFF;
  cursor: pointer;
  font-family: inherit;
  font-size: 13px;
  color: #2C3E50;
  transition: all 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.theme-btn.active {
  border-color: #C0392B;
  background: #FDF5E6;
}

.theme-preview {
  width: 40px;
  height: 30px;
  border-radius: 4px;
  border: 1px solid #BDC3C7;
}

.classic-preview {
  background: #8B4513;
}

.bamboo-preview {
  background: #6B8E23;
}

/* 帮助 */
.help-content {
  padding: 4px 0;
}

.help-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  font-size: 15px;
  color: #2C3E50;
}

.help-icon {
  font-size: 18px;
  min-width: 28px;
  text-align: center;
}

/* 关于 */
.about-content {
  color: #7F8C8D;
  font-size: 14px;
  line-height: 1.8;
}

.about-content p {
  margin: 2px 0;
}
</style>
