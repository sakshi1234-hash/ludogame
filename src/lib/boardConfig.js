// ============================================================
// LUDO BOARD CONFIGURATION
// Standard Ludo board is 15x15 grid
// ============================================================

export const COLORS = ['red', 'blue', 'green', 'yellow']

export const COLOR_CONFIG = {
  red: {
    name: 'Red',
    homeBase: { row: 1, col: 1 },
    startCell: 1,      // position on main track where pieces enter
    homeColumn: [100, 101, 102, 103, 104], // positions in home stretch
    pieces: [0, 1, 2, 3],
    gradient: 'from-red-500 to-red-700',
    bg: '#ef4444',
    light: '#fca5a5',
    dark: '#991b1b',
    text: 'text-red-400',
    border: 'border-red-500',
    cssVar: '--color-red'
  },
  blue: {
    name: 'Blue',
    homeBase: { row: 1, col: 9 },
    startCell: 14,
    homeColumn: [200, 201, 202, 203, 204],
    pieces: [0, 1, 2, 3],
    gradient: 'from-blue-500 to-blue-700',
    bg: '#3b82f6',
    light: '#93c5fd',
    dark: '#1e3a8a',
    text: 'text-blue-400',
    border: 'border-blue-500',
    cssVar: '--color-blue'
  },
  green: {
    name: 'Green',
    homeBase: { row: 9, col: 9 },
    startCell: 27,
    homeColumn: [300, 301, 302, 303, 304],
    pieces: [0, 1, 2, 3],
    gradient: 'from-green-500 to-green-700',
    bg: '#22c55e',
    light: '#86efac',
    dark: '#14532d',
    text: 'text-green-400',
    border: 'border-green-500',
    cssVar: '--color-green'
  },
  yellow: {
    name: 'Yellow',
    homeBase: { row: 9, col: 1 },
    startCell: 40,
    homeColumn: [400, 401, 402, 403, 404],
    pieces: [0, 1, 2, 3],
    gradient: 'from-yellow-400 to-yellow-600',
    bg: '#eab308',
    light: '#fde047',
    dark: '#713f12',
    text: 'text-yellow-400',
    border: 'border-yellow-500',
    cssVar: '--color-yellow'
  }
}

// Main track - 52 positions (0-51)
// Positions are numbered clockwise starting from red's entry
export const MAIN_TRACK = 52

// Safe positions (stars and home entry points)
export const SAFE_POSITIONS = new Set([0, 8, 13, 21, 26, 34, 39, 47])

// Color home stretch entry positions
export const HOME_ENTRY = {
  red: 50,
  blue: 11,
  green: 24,
  yellow: 37
}

// Color start positions on main track
export const START_POSITIONS = {
  red: 0,
  blue: 13,
  green: 26,
  yellow: 39
}

// Total path length for each color (52 main + 6 home stretch)
export const TOTAL_PATH = 57  // positions 0-56, 56 = center

// Piece initial state
export const createInitialPiece = (pieceIndex) => ({
  id: pieceIndex,
  position: -1,      // -1 = in yard (not started), 0-51 = main track, 100-106 = home column, 999 = finished
  isInYard: true,
  isFinished: false,
  stepsTaken: 0
})

// Create initial player state
export const createPlayer = (color, userId, username) => ({
  id: userId,
  username,
  color,
  pieces: [0, 1, 2, 3].map(i => createInitialPiece(i)),
  isActive: false,
  hasWon: false,
  finishedPieces: 0
})

// Generate unique room code
export const generateRoomCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}
