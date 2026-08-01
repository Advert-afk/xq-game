<template>
  <div class="game-page" :class="theme">
    <!-- 顶部状态栏 -->
    <div class="top-bar">
      <button class="back-btn" @click="confirmLeave">
        <span>← 返回</span>
      </button>
      <GameStatus
        :current-side="store.currentSide"
        :move-count="store.moveCount"
      />
      <div class="ai-badge" v-if="store.gameMode === 'vs_ai'">
        {{ difficultyLabel }}
      </div>
    </div>

    <!-- 被吃棋子显示区 - 黑方 -->
    <div class="captured-area captured-black">
      <div
        v-for="(piece, i) in store.capturedByBlack"
        :key="'cb-' + i"
        class="captured-piece"
        :class="'side-' + piece.side"
      >
        {{ getPieceName(piece) }}
      </div>
    </div>

    <!-- 棋盘 -->
    <div class="board-area">
      <ChessBoard
        :pieces="store.pieces"
        :selected-piece-id="store.selectedPieceId"
        :legal-moves="store.legalMoves"
        :last-move="store.lastMove"
        :is-check="store.isCheck"
        :is-game-over="store.isGameOver"
        @piece-click="onPieceClick"
        @cell-click="onCellClick"
      />
    </div>

    <!-- 被吃棋子显示区 - 红方 -->
    <div class="captured-area captured-red">
      <div
        v-for="(piece, i) in store.capturedByRed"
        :key="'cr-' + i"
        class="captured-piece"
        :class="'side-' + piece.side"
      >
        {{ getPieceName(piece) }}
      </div>
    </div>

    <!-- 底部操作区 -->
    <GameControls
      :can-undo="store.history.length > 0 && !store.isAIThinking"
      :is-game-over="store.isGameOver"
      @undo="handleUndo"
      @draw="handleDraw"
      @new-game="handleNewGame"
      @resign="handleResign"
    />

    <!-- 将军提示 -->
    <div v-if="showCheckToast" class="check-toast">将军！</div>

    <!-- 对局结果弹窗 -->
    <ModalDialog
      :visible="showResultDialog"
      title="对局结束"
      type="result"
      :show-cancel="false"
      confirm-text="再来一局"
      cancel-text="返回首页"
      @confirm="handleReplay"
    >
      <div class="result-content">
        <div class="result-icon">{{ resultIcon }}</div>
        <div class="result-text">{{ resultText }}</div>
      </div>
    </ModalDialog>

    <!-- 确认弹窗（认输/和棋/新局/返回） -->
    <ModalDialog
      :visible="showConfirmDialog"
      :title="confirmTitle"
      :message="confirmMessage"
      @confirm="onConfirmAction"
      @cancel="showConfirmDialog = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '../stores/gameStore.js'
import { GAME_MODE, DIFFICULTY, PieceName } from '../utils/constants.js'
import { getAIMove } from '../composables/useChessAI.js'
import { loadAutoSave, loadSettings } from '../composables/useStorage.js'
import { getSoundInstance } from '../composables/useSound.js'
import ChessBoard from '../components/ChessBoard.vue'
import GameStatus from '../components/GameStatus.vue'
import GameControls from '../components/GameControls.vue'
import ModalDialog from '../components/ModalDialog.vue'

const router = useRouter()
const store = useGameStore()
const sound = getSoundInstance()

const showCheckToast = ref(false)
const showResultDialog = ref(false)
const showConfirmDialog = ref(false)
const confirmTitle = ref('')
const confirmMessage = ref('')
const confirmAction = ref(null)
const theme = ref('classic')

// 加载设置
const settings = loadSettings()
if (settings) {
  sound.setEnabled(settings.soundEnabled !== false)
  sound.setVolume((settings.volume ?? 80) / 100)
  theme.value = settings.theme || 'classic'
}

// 检查是否有自动存档
onMounted(() => {
  const saveData = loadAutoSave()
  if (saveData) {
    store.initFromSave(saveData)
    // 如果轮到AI走棋
    if (store.gameMode === GAME_MODE.VS_AI && store.currentSide !== store.playerSide && !store.isGameOver) {
      triggerAIMove()
    }
  } else {
    // 新局：检查AI是否需要先手（玩家选黑方时，红方AI先走）
    if (store.gameMode === GAME_MODE.VS_AI && store.playerSide !== store.currentSide && !store.isGameOver) {
      triggerAIMove()
    }
  }
})

// 监听游戏结束显示结果
watch(() => store.isGameOver, (val) => {
  if (val) {
    setTimeout(() => {
      showResultDialog.value = true
      if (store.winReason === 'draw') {
        sound.play('lose')
      } else if (store.winReason === 'resign') {
        sound.play('lose')
      } else {
        sound.play('win')
      }
    }, 800)
  }
})

// 监听将军提示
watch(() => store.isCheck, (val) => {
  if (val) {
    showCheckToast.value = true
    sound.play('check')
    setTimeout(() => {
      showCheckToast.value = false
    }, 2000)
  }
})

// 监听当前回合变化（AI 自动走棋）
watch(() => store.currentSide, (newSide) => {
  if (store.gameMode === GAME_MODE.VS_AI && !store.isGameOver) {
    if (newSide !== store.playerSide) {
      // AI 的回合
      setTimeout(() => triggerAIMove(), 300)
    }
  }
})

// AI走棋
function triggerAIMove() {
  if (store.isAIThinking || store.isGameOver) return

  // 使用 setTimeout 让 UI 有时间更新
  setTimeout(() => {
    const move = getAIMove(store.pieces, store.currentSide, store.difficulty)
    if (move) {
      const result = store.doAIMove(move.piece.id, move.toX, move.toY)
      // 播放音效
      if (result) {
        sound.play(result.captured ? 'capture' : 'move')
      }
    }
  }, 100)
}

// 棋子点击
function onPieceClick(pieceId) {
  store.selectPiece(pieceId)
  if (store.selectedPieceId) {
    sound.play('click')
  }
}

// 棋盘格点击
function onCellClick(x, y) {
  const result = store.selectCell(x, y)
  // 走子后播放音效
  if (result) {
    sound.play(result.captured ? 'capture' : 'move')
  }
}

// 悔棋
function handleUndo() {
  store.undoMove()
  sound.play('click')
}

// 和棋
function handleDraw() {
  if (store.gameMode === GAME_MODE.VS_AI) {
    // AI判断是否同意和棋（随机50%概率）
    if (Math.random() > 0.5) {
      store.drawGame()
    } else {
      showConfirmDialog.value = true
      confirmTitle.value = '提示'
      confirmMessage.value = 'AI不同意和棋'
      confirmAction.value = null
    }
    return
  }
  confirmAction.value = 'draw'
  confirmTitle.value = '和棋'
  confirmMessage.value = '确定和棋吗？'
  showConfirmDialog.value = true
}

// 新局
function handleNewGame() {
  confirmAction.value = 'newGame'
  confirmTitle.value = '新开一局'
  confirmMessage.value = '确定要重新开始吗？当前对局将丢失。'
  showConfirmDialog.value = true
}

// 认输
function handleResign() {
  confirmAction.value = 'resign'
  confirmTitle.value = '认输'
  confirmMessage.value = `确定要认输吗？当前${store.currentSide === 'red' ? '红方' : '黑方'}将认输。`
  showConfirmDialog.value = true
}

// 确认弹窗操作
function onConfirmAction() {
  showConfirmDialog.value = false
  switch (confirmAction.value) {
    case 'draw':
      store.drawGame()
      break
    case 'newGame':
      store.resetBoard()
      // 如果是人机模式且AI先手
      if (store.gameMode === GAME_MODE.VS_AI && store.playerSide === 'black') {
        setTimeout(() => triggerAIMove(), 300)
      }
      break
    case 'resign':
      store.resign()
      break
    case 'leave':
      router.push('/')
      break
    default:
      break
  }
  confirmAction.value = null
}

// 返回确认
function confirmLeave() {
  confirmAction.value = 'leave'
  confirmTitle.value = '返回首页'
  confirmMessage.value = '确定要返回首页吗？当前对局会自动保存。'
  showConfirmDialog.value = true
}

// 再来一局
function handleReplay() {
  showResultDialog.value = false
  store.resetBoard()
  if (store.gameMode === GAME_MODE.VS_AI && store.playerSide === 'black') {
    setTimeout(() => triggerAIMove(), 300)
  }
}

// 显示结算
function showResult() {
  showResultDialog.value = true
}

// 计算属性
const difficultyLabel = computed(() => {
  switch (store.difficulty) {
    case DIFFICULTY.BEGINNER: return '入门'
    case DIFFICULTY.EASY: return '初级'
    case DIFFICULTY.MEDIUM: return '中级'
    default: return ''
  }
})

const resultIcon = computed(() => {
  if (store.winner === 'draw') return '🤝'
  if (store.winner === store.playerSide) return '🎉'
  return '😔'
})

const resultText = computed(() => {
  if (store.winner === 'draw') return '双方和棋'
  return `${store.winner === 'red' ? '红方' : '黑方'}胜利`
})

function getPieceName(piece) {
  return PieceName[piece.type]?.[piece.side] || '?'
}
</script>

<style scoped>
.game-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: #FDF5E6;
}

.game-page.bamboo {
  background: #E8F5E9;
}

/* 顶部栏 */
.top-bar {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  background: #8B4513;
  color: #FFF;
  gap: 8px;
}

.bamboo .top-bar {
  background: #558B2F;
}

.back-btn {
  background: none;
  border: none;
  color: #FFF;
  font-size: 16px;
  cursor: pointer;
  font-family: inherit;
  padding: 4px 8px;
  white-space: nowrap;
  -webkit-tap-highlight-color: transparent;
}

.ai-badge {
  font-size: 13px;
  background: rgba(255, 255, 255, 0.2);
  padding: 4px 10px;
  border-radius: 12px;
  white-space: nowrap;
  margin-left: auto;
}

/* 被吃棋子区 */
.captured-area {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 6px 12px;
  min-height: 30px;
  background: rgba(0, 0, 0, 0.03);
  justify-content: center;
}

.captured-piece {
  font-size: 14px;
  font-family: 'KaiTi', '楷体', 'STKaiti', serif;
  font-weight: bold;
  padding: 2px 4px;
  border-radius: 4px;
  background: rgba(255, 228, 196, 0.5);
}

.captured-piece.side-red {
  color: #CC0000;
}

.captured-piece.side-black {
  color: #1A1A1A;
}

/* 棋盘区域 */
.board-area {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
}

/* 将军提示 */
.check-toast {
  position: fixed;
  top: 30%;
  left: 50%;
  transform: translateX(-50%);
  font-size: 42px;
  font-weight: bold;
  color: #FF0000;
  z-index: 100;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
  animation: toastIn 0.3s ease;
  pointer-events: none;
}

@keyframes toastIn {
  from {
    opacity: 0;
    transform: translateX(-50%) scale(0.5);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) scale(1);
  }
}

/* 结果 */
.result-content {
  text-align: center;
  padding: 12px 0;
}

.result-icon {
  font-size: 48px;
  margin-bottom: 8px;
}

.result-text {
  font-size: 24px;
  font-weight: bold;
  color: #2C3E50;
}
</style>
