import { PieceType, PIECE_VALUES, PAWN_CROSSED_RIVER_BONUS, DIFFICULTY } from '../utils/constants.js'
import { getPieceAt, clonePieces, hasPawnCrossedRiver } from '../utils/helpers.js'
import { getLegalMoves, isInCheck } from './useChessRules.js'

// ============================================================
// 评估函数（优化版：去掉 checkGameOver，由上层捕获终局）
// ============================================================

function evaluate(pieces) {
  let score = 0

  for (const piece of pieces) {
    let value = PIECE_VALUES[piece.type] || 0

    // 过河兵加分
    if (piece.type === PieceType.PAWN && hasPawnCrossedRiver(piece.y, piece.side)) {
      value += PAWN_CROSSED_RIVER_BONUS
    }

    // 位置加分
    value += getPositionBonus(piece)

    score += piece.side === 'red' ? value : -value
  }

  return score
}

function getPositionBonus(piece) {
  if (piece.type === PieceType.ROOK) {
    if (piece.x >= 3 && piece.x <= 5) return 20
    if (piece.side === 'red' && piece.y <= 4) return 15
    if (piece.side === 'black' && piece.y >= 5) return 15
  }
  if (piece.type === PieceType.KNIGHT) {
    if (piece.x >= 2 && piece.x <= 6 && piece.y >= 3 && piece.y <= 6) return 15
  }
  if (piece.type === PieceType.CANNON) {
    if (piece.x >= 3 && piece.x <= 5) return 10
  }
  if (piece.type === PieceType.PAWN && hasPawnCrossedRiver(piece.y, piece.side)) {
    if (piece.x >= 3 && piece.x <= 5) return 20
  }
  return 0
}

// ============================================================
// 模拟走棋（原地修改clone数组，避免反复 clonePieces）
// ============================================================

function applyMove(clone, piece, toX, toY) {
  const movedPiece = clone.find(p => p.id === piece.id)
  const capturedIdx = clone.findIndex(p => p.id !== piece.id && p.x === toX && p.y === toY)
  let captured = null
  if (capturedIdx !== -1) {
    captured = clone[capturedIdx]
    clone.splice(capturedIdx, 1)
  }
  movedPiece.x = toX
  movedPiece.y = toY
  return { movedPiece, captured }
}

function undoMove(clone, movedPiece, fromX, fromY, captured) {
  movedPiece.x = fromX
  movedPiece.y = fromY
  if (captured) {
    clone.push(captured)
  }
}

// ============================================================
// 入门AI：随机合法走法
// ============================================================

function beginnerMove(pieces, side) {
  const myPieces = pieces.filter(p => p.side === side)
  myPieces.sort(() => Math.random() - 0.5)
  for (const piece of myPieces) {
    const moves = getLegalMoves(piece, pieces)
    if (moves.length > 0) {
      const move = moves[Math.floor(Math.random() * moves.length)]
      return { piece, toX: move.x, toY: move.y }
    }
  }
  return null
}

// ============================================================
// 初级AI：贪心算法
// ============================================================

function easyMove(pieces, side) {
  let bestMove = null
  let bestScore = -Infinity

  const myPieces = pieces.filter(p => p.side === side)
  for (const piece of myPieces) {
    const moves = getLegalMoves(piece, pieces)
    for (const move of moves) {
      let score = 0
      const captured = getPieceAt(pieces, move.x, move.y)
      if (captured) score += PIECE_VALUES[captured.type] * 2

      const clone = clonePieces(pieces)
      const { movedPiece, captured: cap } = applyMove(clone, piece, move.x, move.y)
      if (isInCheck(clone, side === 'red' ? 'black' : 'red')) score += 200
      score += evaluate(clone) * (side === 'red' ? 1 : -1)
      score += Math.random() * 60 - 30
      undoMove(clone, movedPiece, piece.x, piece.y, cap)

      if (score > bestScore) {
        bestScore = score
        bestMove = { piece, toX: move.x, toY: move.y }
      }
    }
  }
  return bestMove
}

// ============================================================
// 中级AI：Minimax + Alpha-Beta 剪枝（优化版）
// ============================================================

// 开局搜索深度 3，中残局搜索深度 4
function getSearchDepth(pieces) {
  return pieces.length <= 16 ? 4 : 3
}

function minimax(pieces, depth, alpha, beta, isMaximizing, side) {
  // 叶子节点：评估局面
  if (depth === 0) {
    return evaluate(pieces)
  }

  const currentSide = isMaximizing ? side : (side === 'red' ? 'black' : 'red')
  const piecesOfSide = []
  for (const p of pieces) {
    if (p.side === currentSide) piecesOfSide.push(p)
  }

  if (piecesOfSide.length === 0) {
    return isMaximizing ? -99999 : 99999
  }

  // 收集并排序走法：吃子 > 将军 > 前进
  const allMoves = []
  for (const piece of piecesOfSide) {
    const moves = getLegalMoves(piece, pieces)
    for (const move of moves) {
      const captured = getPieceAt(pieces, move.x, move.y)
      // 排序权重：吃子分 + 是否靠近对方阵地
      let orderScore = captured ? PIECE_VALUES[captured.type] : 0
      if (currentSide === 'red' && move.y < piece.y) orderScore += 10
      if (currentSide === 'black' && move.y > piece.y) orderScore += 10
      allMoves.push({ piece, toX: move.x, toY: move.y, orderScore })
    }
  }

  // 降序排列（先尝试高分走法，剪枝更高效）
  allMoves.sort((a, b) => b.orderScore - a.orderScore)

  const oppSide = side === 'red' ? 'black' : 'red'

  if (isMaximizing) {
    let maxEval = -Infinity
    for (const { piece, toX, toY } of allMoves) {
      const clone = clonePieces(pieces)
      const fromX = piece.x
      const fromY = piece.y
      const { captured } = applyMove(clone, piece, toX, toY)

      // 移动导致自己被杀？快速剪枝（被将死的情况）
      const king = clone.find(p => p.type === PieceType.KING && p.side === oppSide)
      if (king) {
        const oppMoves = getAllCaptures(clone, oppSide, king.x, king.y)
        if (oppMoves.some(m => m.toX === king.x && m.toY === king.y)) {
          // 这步导致自己暴露，给极低分
          undoMove(clone, piece, fromX, fromY, captured)
          continue
        }
      }

      const evalScore = minimax(clone, depth - 1, alpha, beta, false, side)
      undoMove(clone, piece, fromX, fromY, captured)

      maxEval = Math.max(maxEval, evalScore)
      alpha = Math.max(alpha, evalScore)
      if (beta <= alpha) break
    }
    return maxEval
  } else {
    let minEval = Infinity
    for (const { piece, toX, toY } of allMoves) {
      const clone = clonePieces(pieces)
      const fromX = piece.x
      const fromY = piece.y
      const { captured } = applyMove(clone, piece, toX, toY)

      const evalScore = minimax(clone, depth - 1, alpha, beta, true, side)
      undoMove(clone, piece, fromX, fromY, captured)

      minEval = Math.min(minEval, evalScore)
      beta = Math.min(beta, evalScore)
      if (beta <= alpha) break
    }
    return minEval
  }
}

// 快速检查对方是否能将死我方（仅用于快速剪枝）
function getAllCaptures(pieces, side, kingX, kingY) {
  const result = []
  for (const p of pieces) {
    if (p.side !== side) continue
    const moves = getLegalMoves(p, pieces)
    for (const m of moves) {
      if (m.x === kingX && m.y === kingY) {
        result.push({ toX: m.x, toY: m.y })
      }
    }
  }
  return result
}

function mediumMove(pieces, side) {
  let bestMove = null
  let bestScore = -Infinity

  const depth = getSearchDepth(pieces)
  const myPieces = []
  for (const p of pieces) {
    if (p.side === side) myPieces.push(p)
  }

  // 收集走法并排序
  const allMoves = []
  for (const piece of myPieces) {
    const moves = getLegalMoves(piece, pieces)
    for (const move of moves) {
      const captured = getPieceAt(pieces, move.x, move.y)
      let orderScore = captured ? PIECE_VALUES[captured.type] : 0
      if (side === 'red' && move.y < piece.y) orderScore += 10
      if (side === 'black' && move.y > piece.y) orderScore += 10

      // 将军额外加分
      const clone = clonePieces(pieces)
      const { movedPiece, captured: cap } = applyMove(clone, piece, move.x, move.y)
      if (isInCheck(clone, side === 'red' ? 'black' : 'red')) orderScore += 150
      undoMove(clone, movedPiece, piece.x, piece.y, cap)

      allMoves.push({ piece, toX: move.x, toY: move.y, orderScore })
    }
  }
  allMoves.sort((a, b) => b.orderScore - a.orderScore)

  const oppSide = side === 'red' ? 'black' : 'red'

  for (const { piece, toX, toY } of allMoves) {
    const clone = clonePieces(pieces)
    const fromX = piece.x
    const fromY = piece.y
    const { captured } = applyMove(clone, piece, toX, toY)

    const score = minimax(clone, depth - 1, -Infinity, Infinity, false, oppSide)
    undoMove(clone, piece, fromX, fromY, captured)

    if (score > bestScore) {
      bestScore = score
      bestMove = { piece, toX, toY }
    }
  }

  return bestMove
}

// ============================================================
// AI入口
// ============================================================

export function getAIMove(pieces, side, difficulty) {
  switch (difficulty) {
    case DIFFICULTY.BEGINNER:
      return beginnerMove(pieces, side)
    case DIFFICULTY.EASY:
      return easyMove(pieces, side)
    case DIFFICULTY.MEDIUM:
      return mediumMove(pieces, side)
    default:
      return easyMove(pieces, side)
  }
}
