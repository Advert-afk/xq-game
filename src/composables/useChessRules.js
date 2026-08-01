import { PieceType } from '../utils/constants.js'
import { isOnBoard, isInPalace, hasPawnCrossedRiver, getPieceAt, clonePieces } from '../utils/helpers.js'

// ============================================================
// 棋子基础走法（不考虑将军限制）
// ============================================================

function getKingMoves(piece, pieces) {
  const moves = []
  const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]]
  for (const [dx, dy] of dirs) {
    const nx = piece.x + dx
    const ny = piece.y + dy
    if (isInPalace(nx, ny, piece.side) && !isFriendly(pieces, nx, ny, piece.side)) {
      moves.push({ x: nx, y: ny })
    }
  }
  // "将帅照面"规则：如果对方帅和自己帅在同一列且中间无子，则不能移动导致这种情况
  // 这个在 isKingSafe 中处理
  return moves
}

function getAdvisorMoves(piece, pieces) {
  const moves = []
  const dirs = [[1, 1], [1, -1], [-1, 1], [-1, -1]]
  for (const [dx, dy] of dirs) {
    const nx = piece.x + dx
    const ny = piece.y + dy
    if (isInPalace(nx, ny, piece.side) && !isFriendly(pieces, nx, ny, piece.side)) {
      moves.push({ x: nx, y: ny })
    }
  }
  return moves
}

function getBishopMoves(piece, pieces) {
  const moves = []
  const dirs = [[2, 2], [2, -2], [-2, 2], [-2, -2]]
  for (const [dx, dy] of dirs) {
    const nx = piece.x + dx
    const ny = piece.y + dy
    // 象不能过河
    const isBlackSide = piece.side === 'black'
    const validRow = isBlackSide ? (ny >= 0 && ny <= 4) : (ny >= 5 && ny <= 9)
    if (validRow && isOnBoard(nx, ny) && !isFriendly(pieces, nx, ny, piece.side)) {
      // 检查塞象眼（田字中心）
      const eyeX = piece.x + dx / 2
      const eyeY = piece.y + dy / 2
      if (!getPieceAt(pieces, eyeX, eyeY)) {
        moves.push({ x: nx, y: ny })
      }
    }
  }
  return moves
}

function getKnightMoves(piece, pieces) {
  const moves = []
  // 马走日字：先直走一格再斜走一格
  const knightOffsets = [
    { leg: [0, -1], target: [1, -2] },   // 上右
    { leg: [0, -1], target: [-1, -2] },  // 上左
    { leg: [0, 1], target: [1, 2] },     // 下右
    { leg: [0, 1], target: [-1, 2] },    // 下左
    { leg: [-1, 0], target: [-2, 1] },   // 左上
    { leg: [-1, 0], target: [-2, -1] },  // 左下
    { leg: [1, 0], target: [2, 1] },     // 右上
    { leg: [1, 0], target: [2, -1] }     // 右下
  ]
  for (const { leg, target } of knightOffsets) {
    const legX = piece.x + leg[0]
    const legY = piece.y + leg[1]
    const tx = piece.x + target[0]
    const ty = piece.y + target[1]
    // 蹩马腿检查
    if (isOnBoard(tx, ty) && !getPieceAt(pieces, legX, legY) && !isFriendly(pieces, tx, ty, piece.side)) {
      moves.push({ x: tx, y: ty })
    }
  }
  return moves
}

function getRookMoves(piece, pieces) {
  const moves = []
  const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]]
  for (const [dx, dy] of dirs) {
    let nx = piece.x + dx
    let ny = piece.y + dy
    while (isOnBoard(nx, ny)) {
      const target = getPieceAt(pieces, nx, ny)
      if (target) {
        if (target.side !== piece.side) {
          moves.push({ x: nx, y: ny }) // 可吃对方
        }
        break // 有子阻挡
      }
      moves.push({ x: nx, y: ny })
      nx += dx
      ny += dy
    }
  }
  return moves
}

function getCannonMoves(piece, pieces) {
  const moves = []
  const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]]
  for (const [dx, dy] of dirs) {
    let nx = piece.x + dx
    let ny = piece.y + dy
    // 移动：无子直接走
    while (isOnBoard(nx, ny) && !getPieceAt(pieces, nx, ny)) {
      moves.push({ x: nx, y: ny })
      nx += dx
      ny += dy
    }
    // 吃子：隔一个子（炮架）
    if (isOnBoard(nx, ny)) {
      // 跳过第一个子（炮架）
      nx += dx
      ny += dy
      while (isOnBoard(nx, ny)) {
        const target = getPieceAt(pieces, nx, ny)
        if (target) {
          if (target.side !== piece.side) {
            moves.push({ x: nx, y: ny }) // 可吃对方
          }
          break // 有子阻挡
        }
        nx += dx
        ny += dy
      }
    }
  }
  return moves
}

function getPawnMoves(piece, pieces) {
  const moves = []
  const forward = piece.side === 'black' ? 1 : -1 // 黑方向下，红方向上
  const crossed = hasPawnCrossedRiver(piece.y, piece.side)

  // 前进
  const fx = piece.x
  const fy = piece.y + forward
  if (isOnBoard(fx, fy) && !isFriendly(pieces, fx, fy, piece.side)) {
    moves.push({ x: fx, y: fy })
  }

  // 过河后可左右
  if (crossed) {
    for (const dx of [-1, 1]) {
      const lx = piece.x + dx
      if (isOnBoard(lx, piece.y) && !isFriendly(pieces, lx, piece.y, piece.side)) {
        moves.push({ x: lx, y: piece.y })
      }
    }
  }

  return moves
}

// ============================================================
// 辅助函数
// ============================================================

function isFriendly(pieces, x, y, side) {
  const piece = getPieceAt(pieces, x, y)
  return piece && piece.side === side
}

/**
 * 获取棋子的原始合法走法（不考虑将军限制）
 */
function getRawMoves(piece, pieces) {
  switch (piece.type) {
    case PieceType.KING:    return getKingMoves(piece, pieces)
    case PieceType.ADVISOR: return getAdvisorMoves(piece, pieces)
    case PieceType.BISHOP:  return getBishopMoves(piece, pieces)
    case PieceType.KNIGHT:  return getKnightMoves(piece, pieces)
    case PieceType.ROOK:   return getRookMoves(piece, pieces)
    case PieceType.CANNON:  return getCannonMoves(piece, pieces)
    case PieceType.PAWN:    return getPawnMoves(piece, pieces)
    default: return []
  }
}

// ============================================================
// 将军检测
// ============================================================

/**
 * 判断指定方是否处于将军状态
 */
export function isInCheck(pieces, side) {
  const king = pieces.find(p => p.type === PieceType.KING && p.side === side)
  if (!king) return true // 将不存在视为被将（安全处理）
  const oppSide = side === 'red' ? 'black' : 'red'

  for (const piece of pieces) {
    if (piece.side !== oppSide) continue
    const moves = getRawMoves(piece, pieces)
    if (moves.some(m => m.x === king.x && m.y === king.y)) {
      return true
    }
  }
  return false
}

/**
 * 判断移动后是否会使己方被将军（用于合法走法过滤）
 */
function isKingSafe(pieces, movePiece, toX, toY) {
  const clone = clonePieces(pieces)
  // 在 clone 中模拟移动
  const movedPiece = clone.find(p => p.id === movePiece.id)
  if (!movedPiece) return false
  movedPiece.x = toX
  movedPiece.y = toY
  // 移除被吃掉的棋子
  const capturedIndex = clone.findIndex(p => p.id !== movePiece.id && p.x === toX && p.y === toY)
  if (capturedIndex !== -1) {
    clone.splice(capturedIndex, 1)
  }

  // 检查将帅照面：两王在同一列且中间无子
  const redKing = clone.find(p => p.type === PieceType.KING && p.side === 'red')
  const blackKing = clone.find(p => p.type === PieceType.KING && p.side === 'black')
  if (redKing && blackKing && redKing.x === blackKing.x) {
    const minY = Math.min(redKing.y, blackKing.y)
    const maxY = Math.max(redKing.y, blackKing.y)
    let blocked = false
    for (const p of clone) {
      if (p.x === redKing.x && p.y > minY && p.y < maxY) {
        blocked = true
        break
      }
    }
    if (!blocked) return false // 将帅照面，非法
  }

  return !isInCheck(clone, movePiece.side)
}

// ============================================================
// 公开API
// ============================================================

/**
 * 获取棋子的所有合法走法（过滤自将）
 */
export function getLegalMoves(piece, pieces) {
  const rawMoves = getRawMoves(piece, pieces)
  return rawMoves.filter(move => isKingSafe(pieces, piece, move.x, move.y))
}

/**
 * 检查某方是否有合法走法
 */
export function hasLegalMoves(pieces, side) {
  const sidePieces = pieces.filter(p => p.side === side)
  for (const piece of sidePieces) {
    if (getLegalMoves(piece, pieces).length > 0) {
      return true
    }
  }
  return false
}

/**
 * 判断游戏是否结束
 * 返回 { isOver, winner, reason }
 */
export function checkGameOver(pieces, currentSide) {
  const inCheck = isInCheck(pieces, currentSide)
  const canMove = hasLegalMoves(pieces, currentSide)

  if (!canMove) {
    if (inCheck) {
      // 将死
      return {
        isOver: true,
        winner: currentSide === 'red' ? 'black' : 'red',
        reason: 'checkmate'
      }
    } else {
      // 困毙
      return {
        isOver: true,
        winner: currentSide === 'red' ? 'black' : 'red',
        reason: 'stalemate'
      }
    }
  }

  return { isOver: false, winner: null, reason: null }
}

/**
 * 判断当前是否有将军
 */
export function checkForCheck(pieces, side) {
  return isInCheck(pieces, side)
}
