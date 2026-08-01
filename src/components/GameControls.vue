<template>
  <div class="game-controls">
    <button class="ctrl-btn btn-undo" @click="$emit('undo')" :disabled="!canUndo">
      <span class="btn-icon">↩</span>
      <span class="btn-label">悔棋</span>
    </button>
    <button class="ctrl-btn btn-draw" @click="$emit('draw')" :disabled="isGameOver">
      <span class="btn-icon">🤝</span>
      <span class="btn-label">和棋</span>
    </button>
    <button class="ctrl-btn btn-new" @click="$emit('newGame')">
      <span class="btn-icon">🔄</span>
      <span class="btn-label">新局</span>
    </button>
    <button class="ctrl-btn btn-resign" @click="$emit('resign')" :disabled="isGameOver">
      <span class="btn-icon">🏳</span>
      <span class="btn-label">认输</span>
    </button>
  </div>
</template>

<script setup>
defineProps({
  canUndo: { type: Boolean, default: false },
  isGameOver: { type: Boolean, default: false }
})

defineEmits(['undo', 'draw', 'newGame', 'resign'])
</script>

<style scoped>
.game-controls {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 12px 16px;
  flex-wrap: wrap;
}

.ctrl-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 80px;
  height: 64px;
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-family: inherit;
  transition: background-color 0.15s, transform 0.1s;
  -webkit-tap-highlight-color: transparent;
}

.ctrl-btn:active:not(:disabled) {
  transform: scale(0.95);
}

.ctrl-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-icon {
  font-size: 22px;
  line-height: 1;
}

.btn-label {
  font-size: 14px;
  font-weight: bold;
  margin-top: 2px;
  color: #FFF;
}

.btn-undo {
  background-color: #7F8C8D;
}

.btn-undo:active:not(:disabled) {
  background-color: #6C7A7A;
}

.btn-draw {
  background-color: #27AE60;
}

.btn-draw:active:not(:disabled) {
  background-color: #219A52;
}

.btn-new {
  background-color: #E67E22;
}

.btn-new:active {
  background-color: #D35400;
}

.btn-resign {
  background-color: #C0392B;
}

.btn-resign:active:not(:disabled) {
  background-color: #A93226;
}
</style>
