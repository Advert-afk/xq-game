<template>
  <div class="board-wrapper">
    <div class="board-container" ref="boardRef">
      <!-- 棋盘 Canvas（绘制网格线） -->
      <canvas ref="gridCanvas" class="board-canvas" :width="boardWidth" :height="boardHeight"></canvas>

      <!-- 合法走法标记 -->
      <div
        v-for="(move, i) in keyedMoves"
        :key="'move-' + i"
        class="legal-move-marker"
        :class="{ 'legal-capture': move.isCapture }"
        :style="getMarkerStyle(move)"
        @click.stop="$emit('cellClick', move.x, move.y)"
      ></div>

      <!-- 棋子 -->
      <ChessPiece
        v-for="piece in pieces"
        :key="piece.id"
        :piece="piece"
        :is-selected="piece.id === selectedPieceId"
        :is-last-move="isLastMovePiece(piece)"
        :cell-size="cellSize"
        :padding-left="paddingLeft"
        :padding-top="paddingTop"
        @select="$emit('pieceClick', $event)"
      />

      <!-- 将军提示文字 -->
      <div v-if="isCheck && !isGameOver" class="check-overlay">
        <div class="check-text">将军！</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import ChessPiece from './ChessPiece.vue'
import { getPieceAt } from '../utils/helpers.js'

const props = defineProps({
  pieces: { type: Array, required: true },
  selectedPieceId: { type: String, default: null },
  legalMoves: { type: Array, default: () => [] },
  lastMove: { type: Object, default: null },
  isCheck: { type: Boolean, default: false },
  isGameOver: { type: Boolean, default: false }
})

defineEmits(['pieceClick', 'cellClick'])

const boardRef = ref(null)
const gridCanvas = ref(null)
const boardWidth = ref(360)
const boardHeight = ref(400)

const keyedMoves = computed(() => {
  return props.legalMoves.map(m => ({
    ...m,
    isCapture: !!getPieceAt(props.pieces, m.x, m.y)
  }))
})

function updateBoardSize() {
  if (!boardRef.value) return
  const container = boardRef.value.parentElement
  if (!container) return
  const maxWidth = container.clientWidth - 16
  const maxHeight = window.innerHeight * 0.55
  // 棋盘比例 9:10（9列10行，每格含padding）
  const aspectRatio = 9 / 10
  let width = maxWidth
  let height = width / aspectRatio
  if (height > maxHeight) {
    height = maxHeight
    width = height * aspectRatio
  }
  boardWidth.value = Math.floor(width)
  boardHeight.value = Math.floor(height)
}

const cellSize = computed(() => boardWidth.value / 9)
const paddingLeft = computed(() => cellSize.value * 0.5)
const paddingTop = computed(() => cellSize.value * 0.5)

function drawBoard() {
  const canvas = gridCanvas.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  const w = boardWidth.value
  const h = boardHeight.value
  const cs = cellSize.value
  const pl = paddingLeft.value
  const pt = paddingTop.value

  ctx.clearRect(0, 0, w, h)

  // 棋盘底色
  ctx.fillStyle = '#8B4513'
  ctx.fillRect(0, 0, w, h)

  // 绘制网格线
  ctx.strokeStyle = '#F5F5DC'
  ctx.lineWidth = 2

  // 横线
  for (let row = 0; row < 10; row++) {
    const y = pt + row * cs
    ctx.beginPath()
    ctx.moveTo(pl, y)
    ctx.lineTo(pl + 8 * cs, y)
    ctx.stroke()
  }

  // 竖线 - 上半部分（黑方）
  for (let col = 0; col < 9; col++) {
    const x = pl + col * cs
    ctx.beginPath()
    ctx.moveTo(x, pt)
    ctx.lineTo(x, pt + 4 * cs)
    ctx.stroke()
  }

  // 竖线 - 下半部分（红方）
  for (let col = 0; col < 9; col++) {
    const x = pl + col * cs
    ctx.beginPath()
    ctx.moveTo(x, pt + 5 * cs)
    ctx.lineTo(x, pt + 9 * cs)
    ctx.stroke()
  }

  // 左右边线（贯穿）
  ctx.beginPath()
  ctx.moveTo(pl, pt)
  ctx.lineTo(pl, pt + 9 * cs)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(pl + 8 * cs, pt)
  ctx.lineTo(pl + 8 * cs, pt + 9 * cs)
  ctx.stroke()

  // 九宫格斜线
  ctx.lineWidth = 1.5
  // 黑方九宫
  ctx.beginPath()
  ctx.moveTo(pl + 3 * cs, pt)
  ctx.lineTo(pl + 5 * cs, pt + 2 * cs)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(pl + 5 * cs, pt)
  ctx.lineTo(pl + 3 * cs, pt + 2 * cs)
  ctx.stroke()
  // 红方九宫
  ctx.beginPath()
  ctx.moveTo(pl + 3 * cs, pt + 7 * cs)
  ctx.lineTo(pl + 5 * cs, pt + 9 * cs)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(pl + 5 * cs, pt + 7 * cs)
  ctx.lineTo(pl + 3 * cs, pt + 9 * cs)
  ctx.stroke()

  // 楚河汉界文字
  ctx.font = `bold ${cs * 0.45}px 'KaiTi', '楷体', 'STKaiti', serif`
  ctx.fillStyle = '#F5F5DC'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const riverY = pt + 4.5 * cs
  ctx.fillText('楚  河', pl + 2 * cs, riverY)
  ctx.fillText('汉  界', pl + 6 * cs, riverY)

  // 炮位标记（黑方）
  drawCrossMarker(ctx, pl + 1 * cs, pt + 2 * cs, cs)
  drawCrossMarker(ctx, pl + 7 * cs, pt + 2 * cs, cs)
  // 炮位标记（红方）
  drawCrossMarker(ctx, pl + 1 * cs, pt + 7 * cs, cs)
  drawCrossMarker(ctx, pl + 7 * cs, pt + 7 * cs, cs)

  // 卒位标记（黑方）
  for (let col = 0; col <= 8; col += 2) {
    drawPawnMarker(ctx, pl + col * cs, pt + 3 * cs, cs)
  }
  // 卒位标记（红方）
  for (let col = 0; col <= 8; col += 2) {
    drawPawnMarker(ctx, pl + col * cs, pt + 6 * cs, cs)
  }

  // 最后一步走法标记
  if (props.lastMove) {
    drawLastMoveHighlight(ctx, props.lastMove, pl, pt, cs)
  }
}

function drawCrossMarker(ctx, x, y, cs) {
  const s = cs * 0.12
  const gap = cs * 0.06
  ctx.strokeStyle = '#F5F5DC'
  ctx.lineWidth = 1
  // 四个小角
  const dirs = [[-1, -1], [1, -1], [-1, 1], [1, 1]]
  for (const [dx, dy] of dirs) {
    ctx.beginPath()
    ctx.moveTo(x + dx * gap, y + dy * gap)
    ctx.lineTo(x + dx * (gap + s), y + dy * gap)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x + dx * gap, y + dy * gap)
    ctx.lineTo(x + dx * gap, y + dy * (gap + s))
    ctx.stroke()
  }
}

function drawPawnMarker(ctx, x, y, cs) {
  const s = cs * 0.1
  const gap = cs * 0.06
  ctx.strokeStyle = '#F5F5DC'
  ctx.lineWidth = 1
  const dirs = [[-1, -1], [1, -1], [-1, 1], [1, 1]]
  for (const [dx, dy] of dirs) {
    if (dx === -1 && dy === -1) {
      ctx.beginPath()
      ctx.moveTo(x + dx * gap, y + dy * gap)
      ctx.lineTo(x + dx * (gap + s), y + dy * gap)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(x + dx * gap, y + dy * gap)
      ctx.lineTo(x + dx * gap, y + dy * (gap + s))
      ctx.stroke()
    }
    if (dx === -1 && dy === 1) {
      ctx.beginPath()
      ctx.moveTo(x + dx * gap, y + dy * gap)
      ctx.lineTo(x + dx * (gap + s), y + dy * gap)
      ctx.stroke()
    }
    // 下方两个角的水平线
    if (dy === 1) {
      ctx.beginPath()
      ctx.moveTo(x + dx * gap, y + dy * gap)
      ctx.lineTo(x + dx * (gap + s), y + dy * gap)
      ctx.stroke()
    }
  }
}

function drawLastMoveHighlight(ctx, lastMove, pl, pt, cs) {
  const { from, to } = lastMove
  const half = cs * 0.35
  // 起始位置标记
  ctx.fillStyle = 'rgba(52, 152, 219, 0.3)'
  ctx.fillRect(pl + from.x * cs - half, pt + from.y * cs - half, half * 2, half * 2)
  // 目标位置标记
  ctx.fillStyle = 'rgba(46, 204, 113, 0.3)'
  ctx.fillRect(pl + to.x * cs - half, pt + to.y * cs - half, half * 2, half * 2)
}

function isLastMovePiece(piece) {
  if (!props.lastMove) return false
  return piece.x === props.lastMove.to.x && piece.y === props.lastMove.to.y
}

function getMarkerStyle(move) {
  const size = cellSize.value * 0.28
  return {
    left: `${paddingLeft.value + move.x * cellSize.value - size / 2}px`,
    top: `${paddingTop.value + move.y * cellSize.value - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`
  }
}

// 监听尺寸变化重新绘制
watch([boardWidth, boardHeight], async () => {
  await nextTick()
  drawBoard()
})

watch(() => props.lastMove, async () => {
  await nextTick()
  drawBoard()
}, { deep: true })

onMounted(async () => {
  updateBoardSize()
  await nextTick()
  drawBoard()
  window.addEventListener('resize', () => {
    updateBoardSize()
    nextTick().then(() => drawBoard())
  })
})

onUnmounted(() => {
  window.removeEventListener('resize', updateBoardSize)
})
</script>

<style scoped>
.board-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  padding: 8px;
  box-sizing: border-box;
}

.board-container {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}

.board-canvas {
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  display: block;
}

.legal-move-marker {
  position: absolute;
  border-radius: 50%;
  background-color: rgba(144, 238, 144, 0.6);
  z-index: 3;
  cursor: pointer;
  pointer-events: auto;
}

.legal-move-marker:active {
  background-color: rgba(144, 238, 144, 0.9);
}

.legal-capture {
  background-color: transparent !important;
  border: 3px solid rgba(255, 0, 0, 0.5);
  border-radius: 50%;
  box-sizing: border-box;
}

.check-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  pointer-events: none;
  animation: checkFlash 1s ease-in-out infinite;
}

.check-text {
  font-size: 36px;
  font-weight: bold;
  color: #FF0000;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
  background: rgba(0, 0, 0, 0.4);
  padding: 12px 32px;
  border-radius: 12px;
}

@keyframes checkFlash {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
</style>
