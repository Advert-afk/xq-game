// 棋子类型
export const PieceType = {
  KING: 'king',      // 帅/将
  ADVISOR: 'advisor',// 仕/士
  BISHOP: 'bishop',  // 相/象
  KNIGHT: 'knight',  // 马
  ROOK: 'rook',      // 车
  CANNON: 'cannon',  // 炮
  PAWN: 'pawn'       // 兵/卒
}

// 棋子中文名
export const PieceName = {
  [PieceType.KING]: { red: '帅', black: '将' },
  [PieceType.ADVISOR]: { red: '仕', black: '士' },
  [PieceType.BISHOP]: { red: '相', black: '象' },
  [PieceType.KNIGHT]: { red: '馬', black: '馬' },
  [PieceType.ROOK]: { red: '車', black: '車' },
  [PieceType.CANNON]: { red: '炮', black: '砲' },
  [PieceType.PAWN]: { red: '兵', black: '卒' }
}

// 初始棋盘布局 [type, side, x, y]
// x: 0-8 列 (从左到右), y: 0-9 行 (从上到下，黑方在上)
export const INITIAL_PIECES = [
  // 黑方 (side: 'black', y: 0-4)
  { type: PieceType.ROOK,   side: 'black', x: 0, y: 0 },
  { type: PieceType.KNIGHT,  side: 'black', x: 1, y: 0 },
  { type: PieceType.BISHOP,  side: 'black', x: 2, y: 0 },
  { type: PieceType.ADVISOR, side: 'black', x: 3, y: 0 },
  { type: PieceType.KING,    side: 'black', x: 4, y: 0 },
  { type: PieceType.ADVISOR, side: 'black', x: 5, y: 0 },
  { type: PieceType.BISHOP,  side: 'black', x: 6, y: 0 },
  { type: PieceType.KNIGHT,  side: 'black', x: 7, y: 0 },
  { type: PieceType.ROOK,   side: 'black', x: 8, y: 0 },
  { type: PieceType.CANNON,  side: 'black', x: 1, y: 2 },
  { type: PieceType.CANNON,  side: 'black', x: 7, y: 2 },
  { type: PieceType.PAWN,    side: 'black', x: 0, y: 3 },
  { type: PieceType.PAWN,    side: 'black', x: 2, y: 3 },
  { type: PieceType.PAWN,    side: 'black', x: 4, y: 3 },
  { type: PieceType.PAWN,    side: 'black', x: 6, y: 3 },
  { type: PieceType.PAWN,    side: 'black', x: 8, y: 3 },

  // 红方 (side: 'red', y: 6-9)
  { type: PieceType.PAWN,    side: 'red', x: 0, y: 6 },
  { type: PieceType.PAWN,    side: 'red', x: 2, y: 6 },
  { type: PieceType.PAWN,    side: 'red', x: 4, y: 6 },
  { type: PieceType.PAWN,    side: 'red', x: 6, y: 6 },
  { type: PieceType.PAWN,    side: 'red', x: 8, y: 6 },
  { type: PieceType.CANNON,  side: 'red', x: 1, y: 7 },
  { type: PieceType.CANNON,  side: 'red', x: 7, y: 7 },
  { type: PieceType.ROOK,   side: 'red', x: 0, y: 9 },
  { type: PieceType.KNIGHT,  side: 'red', x: 1, y: 9 },
  { type: PieceType.BISHOP,  side: 'red', x: 2, y: 9 },
  { type: PieceType.ADVISOR, side: 'red', x: 3, y: 9 },
  { type: PieceType.KING,    side: 'red', x: 4, y: 9 },
  { type: PieceType.ADVISOR, side: 'red', x: 5, y: 9 },
  { type: PieceType.BISHOP,  side: 'red', x: 6, y: 9 },
  { type: PieceType.KNIGHT,  side: 'red', x: 7, y: 9 },
  { type: PieceType.ROOK,   side: 'red', x: 8, y: 9 }
]

// 棋盘常量
export const BOARD_COLS = 9
export const BOARD_ROWS = 10

// 难度
export const DIFFICULTY = {
  BEGINNER: 'beginner',   // 入门：随机走
  EASY: 'easy',          // 初级：贪心
  MEDIUM: 'medium'       // 中级：Minimax
}

// 游戏模式
export const GAME_MODE = {
  VS_AI: 'vs_ai',
  TWO_PLAYER: 'two_player'
}

// 棋子基础价值（用于AI评估）
export const PIECE_VALUES = {
  [PieceType.KING]: 10000,
  [PieceType.ROOK]: 900,
  [PieceType.CANNON]: 450,
  [PieceType.KNIGHT]: 400,
  [PieceType.BISHOP]: 200,
  [PieceType.ADVISOR]: 200,
  [PieceType.PAWN]: 100
}

// 过河兵价值
export const PAWN_CROSSED_RIVER_BONUS = 80

// 棋盘主题
export const THEMES = {
  CLASSIC: 'classic',  // 经典红木
  BAMBOO: 'bamboo'     // 淡雅竹青
}
