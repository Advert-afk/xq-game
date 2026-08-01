<template>
  <div
    class="chess-piece"
    :class="[
      `side-${piece.side}`,
      { selected: isSelected },
      { 'last-move': isLastMove }
    ]"
    :style="pieceStyle"
    @click.stop="$emit('select', piece.id)"
  >
    <span class="piece-text">{{ displayName }}</span>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { PieceName } from '../utils/constants.js'

const props = defineProps({
  piece: { type: Object, required: true },
  isSelected: { type: Boolean, default: false },
  isLastMove: { type: Boolean, default: false },
  cellSize: { type: Number, required: true },
  paddingLeft: { type: Number, required: true },
  paddingTop: { type: Number, required: true }
})

defineEmits(['select'])

const displayName = computed(() => {
  return PieceName[props.piece.type]?.[props.piece.side] || '?'
})

const pieceStyle = computed(() => {
  const size = props.cellSize * 0.85
  return {
    left: `${props.paddingLeft + props.piece.x * props.cellSize - size / 2}px`,
    top: `${props.paddingTop + props.piece.y * props.cellSize - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    fontSize: `${size * 0.48}px`
  }
})
</script>

<style scoped>
.chess-piece {
  position: absolute;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.15s;
  z-index: 2;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.chess-piece:active {
  transform: scale(0.95);
}

.side-red {
  background: radial-gradient(circle at 35% 35%, #FFE4C4, #DEB887);
  color: #CC0000;
  box-shadow: 2px 2px 6px rgba(0, 0, 0, 0.3), inset 1px 1px 3px rgba(255, 255, 255, 0.3);
  border: 2px solid #C0392B;
}

.side-black {
  background: radial-gradient(circle at 35% 35%, #FFE4C4, #DEB887);
  color: #1A1A1A;
  box-shadow: 2px 2px 6px rgba(0, 0, 0, 0.3), inset 1px 1px 3px rgba(255, 255, 255, 0.3);
  border: 2px solid #2C3E50;
}

.piece-text {
  font-family: 'KaiTi', '楷体', 'STKaiti', 'SimSun', '宋体', serif;
  font-weight: bold;
}

.selected {
  box-shadow: 0 0 0 3px #FFD700, 0 0 12px rgba(255, 215, 0, 0.6), 2px 2px 6px rgba(0, 0, 0, 0.3) !important;
  transform: scale(1.05);
}

.last-move {
  box-shadow: 0 0 0 2px #3498DB, 0 0 8px rgba(52, 152, 219, 0.5), 2px 2px 6px rgba(0, 0, 0, 0.25) !important;
}
</style>
