<template>
  <div class="home">
    <div class="home-header">
      <h1 class="game-title">中国象棋</h1>
      <p class="game-subtitle">随时随地，轻松下棋</p>
    </div>

    <div class="home-menu">
      <button class="menu-btn btn-vs-ai" @click="startVsAI">
        <span class="menu-btn-icon">🖥</span>
        <span class="menu-btn-text">人机对战</span>
      </button>

      <button class="menu-btn btn-two-player" @click="startTwoPlayer">
        <span class="menu-btn-icon">👥</span>
        <span class="menu-btn-text">双人对弈</span>
      </button>

      <button class="menu-btn btn-settings" @click="goSettings">
        <span class="menu-btn-icon">⚙</span>
        <span class="menu-btn-text">设置</span>
      </button>
    </div>

    <!-- 人机对战选项弹窗 -->
    <ModalDialog
      :visible="showVsAIOptions"
      title="选择对战设置"
      message=""
      :show-cancel="true"
      :show-confirm="true"
      confirm-text="开始"
      cancel-text="返回"
      @confirm="confirmVsAI"
      @cancel="showVsAIOptions = false"
    >
      <div class="ai-options">
        <div class="option-group">
          <label class="option-label">难度选择</label>
          <div class="option-buttons">
            <button
              v-for="d in difficulties"
              :key="d.value"
              class="option-btn"
              :class="{ active: selectedDifficulty === d.value }"
              @click="selectedDifficulty = d.value"
            >{{ d.label }}</button>
          </div>
        </div>
        <div class="option-group">
          <label class="option-label">执棋方</label>
          <div class="option-buttons">
            <button
              class="option-btn"
              :class="{ active: selectedSide === 'red' }"
              @click="selectedSide = 'red'"
            >红方（先手）</button>
            <button
              class="option-btn"
              :class="{ active: selectedSide === 'black' }"
              @click="selectedSide = 'black'"
            >黑方（后手）</button>
          </div>
        </div>
      </div>
    </ModalDialog>

    <!-- 恢复对局弹窗 -->
    <ModalDialog
      :visible="showResumePrompt"
      title="未完成的棋局"
      message="检测到未完成的棋局，是否继续？"
      confirm-text="继续"
      cancel-text="新开一局"
      @confirm="resumeGame"
      @cancel="newGameFromPrompt"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '../stores/gameStore.js'
import { GAME_MODE, DIFFICULTY } from '../utils/constants.js'
import ModalDialog from '../components/ModalDialog.vue'

const router = useRouter()
const store = useGameStore()

const showVsAIOptions = ref(false)
const showResumePrompt = ref(false)
const selectedDifficulty = ref(DIFFICULTY.EASY)
const selectedSide = ref('red')

const difficulties = [
  { label: '入门', value: DIFFICULTY.BEGINNER },
  { label: '初级', value: DIFFICULTY.EASY },
  { label: '中级', value: DIFFICULTY.MEDIUM }
]

onMounted(() => {
  if (store.hasAutoSave()) {
    showResumePrompt.value = true
  }
})

function startVsAI() {
  showVsAIOptions.value = true
}

function confirmVsAI() {
  store.initNewGame(GAME_MODE.VS_AI, selectedDifficulty.value, selectedSide.value)
  router.push('/game')
}

function startTwoPlayer() {
  store.initNewGame(GAME_MODE.TWO_PLAYER)
  router.push('/game')
}

function goSettings() {
  router.push('/settings')
}

function resumeGame() {
  router.push('/game')
}

function newGameFromPrompt() {
  showResumePrompt.value = false
}
</script>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 24px;
  background: linear-gradient(135deg, #FDF5E6 0%, #FAEBD7 100%);
}

.home-header {
  text-align: center;
  margin-bottom: 48px;
}

.game-title {
  font-size: 48px;
  color: #8B4513;
  font-family: 'KaiTi', '楷体', 'STKaiti', serif;
  font-weight: bold;
  margin: 0;
  text-shadow: 2px 2px 4px rgba(139, 69, 19, 0.2);
}

.game-subtitle {
  font-size: 18px;
  color: #7F8C8D;
  margin-top: 8px;
}

.home-menu {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  max-width: 320px;
}

.menu-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  height: 72px;
  border: none;
  border-radius: 12px;
  font-size: 22px;
  font-weight: bold;
  color: #FFF;
  cursor: pointer;
  font-family: inherit;
  transition: transform 0.15s, box-shadow 0.15s;
  -webkit-tap-highlight-color: transparent;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.menu-btn:active {
  transform: scale(0.97);
}

.btn-vs-ai {
  background: linear-gradient(135deg, #8B4513, #A0522D);
}

.btn-two-player {
  background: linear-gradient(135deg, #2C3E50, #34495E);
}

.btn-settings {
  background: linear-gradient(135deg, #7F8C8D, #95A5A6);
}

.menu-btn-icon {
  font-size: 28px;
}

.ai-options {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 8px 0;
}

.option-group {
  text-align: left;
}

.option-label {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #2C3E50;
  margin-bottom: 8px;
}

.option-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.option-btn {
  flex: 1;
  min-width: 70px;
  height: 40px;
  border: 2px solid #BDC3C7;
  border-radius: 8px;
  background: #FFF;
  font-size: 15px;
  font-weight: bold;
  color: #2C3E50;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.option-btn.active {
  border-color: #C0392B;
  background: #C0392B;
  color: #FFF;
}
</style>
