// 本地存储封装（开发阶段使用 localStorage）

const PREFIX = 'xq_game_'

function serializePieces(pieces) {
  return pieces.map(p => ({
    id: p.id,
    type: p.type,
    side: p.side,
    x: p.x,
    y: p.y
  }))
}

function deserializePieces(data) {
  return data.map(p => ({ ...p }))
}

/**
 * 自动保存当前对局
 */
export function autoSaveGame(state) {
  try {
    const data = {
      pieces: serializePieces(state.pieces),
      currentSide: state.currentSide,
      gameMode: state.gameMode,
      difficulty: state.difficulty,
      playerSide: state.playerSide,
      history: state.history,
      isCheck: state.isCheck,
      isGameOver: state.isGameOver,
      winner: state.winner,
      capturedByRed: state.capturedByRed,
      capturedByBlack: state.capturedByBlack
    }
    localStorage.setItem(PREFIX + 'auto_save', JSON.stringify(data))
  } catch (e) {
    console.error('自动保存失败:', e)
  }
}

/**
 * 读取自动保存的对局
 */
export function loadAutoSave() {
  try {
    const raw = localStorage.getItem(PREFIX + 'auto_save')
    if (raw) {
      const data = JSON.parse(raw)
      data.pieces = deserializePieces(data.pieces)
      return data
    }
  } catch (e) {
    console.error('读取存档失败:', e)
  }
  return null
}

/**
 * 清除自动保存
 */
export function clearAutoSave() {
  localStorage.removeItem(PREFIX + 'auto_save')
}

/**
 * 手动存档
 */
export function manualSaveGame(slot, state) {
  try {
    const data = {
      pieces: serializePieces(state.pieces),
      currentSide: state.currentSide,
      gameMode: state.gameMode,
      difficulty: state.difficulty,
      playerSide: state.playerSide,
      history: state.history,
      dateTime: new Date().toISOString(),
      description: `${state.currentSide === 'red' ? '红方' : '黑方'}第${state.history.length}手`
    }
    localStorage.setItem(PREFIX + `save_slot_${slot}`, JSON.stringify(data))
    return true
  } catch (e) {
    console.error('手动存档失败:', e)
    return false
  }
}

/**
 * 读取手动存档
 */
export function loadManualSave(slot) {
  try {
    const raw = localStorage.getItem(PREFIX + `save_slot_${slot}`)
    if (raw) {
      const data = JSON.parse(raw)
      data.pieces = deserializePieces(data.pieces)
      return data
    }
  } catch (e) {
    console.error('读档失败:', e)
  }
  return null
}

/**
 * 删除存档
 */
export function deleteManualSave(slot) {
  localStorage.removeItem(PREFIX + `save_slot_${slot}`)
}

/**
 * 获取所有存档信息
 */
export function getSaveSlots() {
  const slots = []
  for (let i = 0; i < 5; i++) {
    const raw = localStorage.getItem(PREFIX + `save_slot_${i}`)
    if (raw) {
      const data = JSON.parse(raw)
      slots.push({
        slot: i,
        dateTime: data.dateTime,
        description: data.description
      })
    }
  }
  return slots
}

// 游戏设置存储
export function saveSettings(settings) {
  localStorage.setItem(PREFIX + 'settings', JSON.stringify(settings))
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(PREFIX + 'settings')
    if (raw) return JSON.parse(raw)
  } catch (e) { /* ignore */ }
  return null
}
