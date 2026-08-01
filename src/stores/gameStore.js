import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { INITIAL_PIECES, GAME_MODE, DIFFICULTY, PieceType } from '../utils/constants.js'
import { generatePieceId, getPieceAt, clonePieces } from '../utils/helpers.js'
import { getLegalMoves, checkGameOver, checkForCheck } from '../composables/useChessRules.js'
import { autoSaveGame, loadAutoSave, clearAutoSave } from '../composables/useStorage.js'

export const useGameStore = defineStore('game', () => {
  // ========== 状态 ==========
  const pieces = ref([])
  const currentSide = ref('red')
  const selectedPieceId = ref(null)
  const legalMoves = ref([])
  const history = ref([])
  const isCheck = ref(false)
  const isGameOver = ref(false)
  const winner = ref(null)
  const winReason = ref(null) // 'checkmate' | 'stalemate' | 'resign' | 'draw'
  const gameMode = ref(GAME_MODE.TWO_PLAYER)
  const difficulty = ref(DIFFICULTY.BEGINNER)
  const playerSide = ref('red') // 人机模式下玩家执棋方
  const capturedByRed = ref([])  // 红方吃掉的棋子（显示在棋盘旁）
  const capturedByBlack = ref([])
  const lastMove = ref(null)     // { from: {x,y}, to: {x,y} }
  const showCheckAlert = ref(false)
  const showResult = ref(false)
  const isAIThinking = ref(false)

  // ========== 计算属性 ==========
  const moveCount = computed(() => history.value.length)
  const isRedTurn = computed(() => currentSide.value === 'red')
  const isPlayerTurn = computed(() => {
    if (gameMode.value === GAME_MODE.TWO_PLAYER) return true
    return currentSide.value === playerSide.value
  })

  // ========== 初始化 ==========
  function initNewGame(mode, diff, side) {
    gameMode.value = mode
    difficulty.value = diff || DIFFICULTY.BEGINNER
    playerSide.value = side || 'red'
    resetBoard()
  }

  function initFromSave(saveData) {
    pieces.value = saveData.pieces
    currentSide.value = saveData.currentSide
    gameMode.value = saveData.gameMode || GAME_MODE.TWO_PLAYER
    difficulty.value = saveData.difficulty || DIFFICULTY.BEGINNER
    playerSide.value = saveData.playerSide || 'red'
    history.value = saveData.history || []
    isCheck.value = saveData.isCheck || false
    isGameOver.value = saveData.isGameOver || false
    winner.value = saveData.winner || null
    capturedByRed.value = saveData.capturedByRed || []
    capturedByBlack.value = saveData.capturedByBlack || []
    selectedPieceId.value = null
    legalMoves.value = []
    lastMove.value = null
    showCheckAlert.value = false
    showResult.value = false
    isAIThinking.value = false
  }

  function resetBoard() {
    const initPieces = INITIAL_PIECES.map(p => ({
      id: generatePieceId(),
      type: p.type,
      side: p.side,
      x: p.x,
      y: p.y
    }))
    pieces.value = initPieces
    currentSide.value = 'red'
    selectedPieceId.value = null
    legalMoves.value = []
    history.value = []
    isCheck.value = false
    isGameOver.value = false
    winner.value = null
    winReason.value = null
    capturedByRed.value = []
    capturedByBlack.value = []
    lastMove.value = null
    showCheckAlert.value = false
    showResult.value = false
    isAIThinking.value = false
    autoSaveGame(getState())
  }

  // ========== 棋子选择与走棋 ==========
  function selectPiece(pieceId) {
    // 游戏结束不能选
    if (isGameOver.value) return
    // AI思考中不能选
    if (isAIThinking.value) return
    // 人机模式下不是玩家的回合不能选
    if (!isPlayerTurn.value) return

    const piece = pieces.value.find(p => p.id === pieceId)
    if (!piece) return

    // 如果是己方棋子，切换选中
    if (piece.side === currentSide.value) {
      selectedPieceId.value = pieceId
      legalMoves.value = getLegalMoves(piece, pieces.value)
    }
  }

  function selectCell(x, y) {
    // 游戏结束
    if (isGameOver.value) return

    // 如果有合法走法，检查目标位置是否在合法走法中
    if (legalMoves.value.length > 0) {
      const targetMove = legalMoves.value.find(m => m.x === x && m.y === y)
      if (targetMove) {
        const result = movePiece(selectedPieceId.value, x, y)
        return result
      }
    }

    // 人机模式下不是玩家的回合不能选子
    if (!isPlayerTurn.value) return

    // 否则尝试选中该位置的棋子
    const piece = getPieceAt(pieces.value, x, y)
    if (piece && piece.side === currentSide.value) {
      selectPiece(piece.id)
    } else {
      // 点击空白处取消选中
      clearSelection()
    }
  }

  function clearSelection() {
    selectedPieceId.value = null
    legalMoves.value = []
  }

  // AI直接走棋（绕过 isPlayerTurn 检查）
  function doAIMove(pieceId, toX, toY) {
    if (isGameOver.value) return null
    isAIThinking.value = true
    clearSelection()
    const result = movePiece(pieceId, toX, toY)
    isAIThinking.value = false
    return result
  }

  function movePiece(pieceId, toX, toY) {
    const piece = pieces.value.find(p => p.id === pieceId)
    if (!piece) return

    const fromX = piece.x
    const fromY = piece.y
    const captured = getPieceAt(pieces.value, toX, toY)

    // 记录走棋历史
    const record = {
      pieceId,
      from: { x: fromX, y: fromY },
      to: { x: toX, y: toY },
      capturedPiece: captured ? { ...captured } : null,
      prevCheck: isCheck.value
    }
    history.value.push(record)

    // 处理吃子
    if (captured) {
      if (currentSide.value === 'red') {
        capturedByRed.value.push({ type: captured.type, side: captured.side })
      } else {
        capturedByBlack.value.push({ type: captured.type, side: captured.side })
      }
      pieces.value = pieces.value.filter(p => p.id !== captured.id)
    }

    // 移动棋子
    piece.x = toX
    piece.y = toY

    // 记录最后一步
    lastMove.value = { from: { x: fromX, y: fromY }, to: { x: toX, y: toY } }

    // 清除选中
    clearSelection()

    // 切换回合
    const nextSide = currentSide.value === 'red' ? 'black' : 'red'
    currentSide.value = nextSide

    // 检查将军
    isCheck.value = checkForCheck(pieces.value, nextSide)

    // 检查游戏结束
    const result = checkGameOver(pieces.value, nextSide)
    if (result.isOver) {
      isGameOver.value = true
      winner.value = result.winner
      winReason.value = result.reason
    }

    // 自动保存
    autoSaveGame(getState())

    // 返回走棋信息（供音效使用）
    return { captured: !!captured, isCheck: isCheck.value, isGameOver: isGameOver.value }
  }

  // ========== 悔棋 ==========
  function undoMove() {
    // 人机模式下需要撤回两步（AI + 玩家）
    const stepsToUndo = gameMode.value === GAME_MODE.VS_AI && history.value.length >= 2 ? 2 : 1

    if (history.value.length < stepsToUndo) return false

    for (let i = 0; i < stepsToUndo; i++) {
      const lastRecord = history.value.pop()
      if (!lastRecord) break

      // 恢复棋子位置
      const piece = pieces.value.find(p => p.id === lastRecord.pieceId)
      if (piece) {
        piece.x = lastRecord.from.x
        piece.y = lastRecord.from.y
      }

      // 恢复被吃的棋子
      if (lastRecord.capturedPiece) {
        pieces.value.push({ ...lastRecord.capturedPiece })
        // 从吃子列表中移除
        if (lastRecord.capturedPiece.side === 'red') {
          capturedByBlack.value.pop()
        } else {
          capturedByRed.value.pop()
        }
      }

      // 恢复将军状态
      isCheck.value = lastRecord.prevCheck || false
    }

    // 恢复回合
    currentSide.value = currentSide.value === 'red' ? 'black' : 'red'
    // 重新计算 currentSide（根据悔棋步数）
    const undoCount = stepsToUndo
    for (let j = 0; j < undoCount - 1; j++) {
      currentSide.value = currentSide.value === 'red' ? 'black' : 'red'
    }

    // 清除选中
    clearSelection()

    // 恢复游戏未结束状态
    isGameOver.value = false
    winner.value = null
    winReason.value = null
    showResult.value = false
    showCheckAlert.value = false

    autoSaveGame(getState())
    return true
  }

  // ========== 认输 ==========
  function resign() {
    isGameOver.value = true
    winner.value = currentSide.value === 'red' ? 'black' : 'red'
    winReason.value = 'resign'
    showResult.value = true
    autoSaveGame(getState())
  }

  // ========== 和棋 ==========
  function drawGame() {
    isGameOver.value = true
    winner.value = 'draw'
    winReason.value = 'draw'
    showResult.value = true
    autoSaveGame(getState())
  }

  // ========== 导出状态（用于存档） ==========
  function getState() {
    return {
      pieces: clonePieces(pieces.value),
      currentSide: currentSide.value,
      gameMode: gameMode.value,
      difficulty: difficulty.value,
      playerSide: playerSide.value,
      history: [...history.value],
      isCheck: isCheck.value,
      isGameOver: isGameOver.value,
      winner: winner.value,
      capturedByRed: [...capturedByRed.value],
      capturedByBlack: [...capturedByBlack.value]
    }
  }

  // ========== 检查是否有自动存档 ==========
  function hasAutoSave() {
    return !!loadAutoSave()
  }

  return {
    // state
    pieces, currentSide, selectedPieceId, legalMoves, history,
    isCheck, isGameOver, winner, winReason, gameMode, difficulty,
    playerSide, capturedByRed, capturedByBlack, lastMove,
    showCheckAlert, showResult, isAIThinking,
    // computed
    moveCount, isRedTurn, isPlayerTurn,
    // actions
    initNewGame, initFromSave, resetBoard, selectPiece, selectCell,
    clearSelection, doAIMove, movePiece, undoMove, resign, drawGame,
    getState, hasAutoSave
  }
})
