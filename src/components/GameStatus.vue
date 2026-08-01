<template>
  <div class="game-status">
    <div class="turn-indicator">
      <div class="turn-dot" :class="currentSide"></div>
      <span class="turn-text">{{ currentSide === 'red' ? '红方' : '黑方' }}走棋</span>
    </div>
    <div class="move-count" v-if="moveCount > 0">
      第 {{ Math.ceil(moveCount / 2) }} 回合
    </div>
  </div>
</template>

<script setup>
defineProps({
  currentSide: { type: String, required: true },
  moveCount: { type: Number, default: 0 }
})
</script>

<style scoped>
.game-status {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px 16px;
  gap: 20px;
  background: rgba(0, 0, 0, 0.05);
  border-radius: 8px;
  margin: 8px 12px;
}

.turn-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
}

.turn-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid #555;
}

.turn-dot.red {
  background-color: #CC0000;
  border-color: #CC0000;
}

.turn-dot.black {
  background-color: #1A1A1A;
  border-color: #1A1A1A;
}

.turn-text {
  font-size: 20px;
  font-weight: bold;
  color: #2C3E50;
}

.move-count {
  font-size: 16px;
  color: #7F8C8D;
}
</style>
