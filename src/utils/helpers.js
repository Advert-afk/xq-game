/**
 * 判断坐标是否在棋盘内
 */
export function isOnBoard(x, y) {
  return x >= 0 && x <= 8 && y >= 0 && y <= 9
}

/**
 * 判断坐标是否在九宫内
 */
export function isInPalace(x, y, side) {
  if (side === 'black') {
    return x >= 3 && x <= 5 && y >= 0 && y <= 2
  } else {
    return x >= 3 && x <= 5 && y >= 7 && y <= 9
  }
}

/**
 * 判断兵是否已过河
 */
export function hasPawnCrossedRiver(y, side) {
  if (side === 'black') {
    return y >= 5 // 黑方从上往下，过了第5行
  } else {
    return y <= 4 // 红方从下往上，过了第4行
  }
}

/**
 * 通过坐标查找棋子
 */
export function getPieceAt(pieces, x, y) {
  return pieces.find(p => p.x === x && p.y === y) || null
}

/**
 * 深拷贝棋盘状态
 */
export function clonePieces(pieces) {
  return pieces.map(p => ({ ...p }))
}

/**
 * 生成唯一ID
 */
let nextId = 1
export function generatePieceId() {
  return `piece_${nextId++}`
}
