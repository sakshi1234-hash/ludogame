// ============================================================
// LUDO GAME ENGINE
// Complete implementation of Ludo rules
// ============================================================

import { SAFE_POSITIONS, HOME_ENTRY, START_POSITIONS, MAIN_TRACK, TOTAL_PATH } from './boardConfig'

/**
 * Get absolute position on main track for a given color and local step
 */
export const getAbsolutePosition = (color, localStep) => {
  const start = START_POSITIONS[color]
  return (start + localStep) % MAIN_TRACK
}

/**
 * Get local step for a given absolute position and color
 */
export const getLocalStep = (color, absolutePos) => {
  const start = START_POSITIONS[color]
  return (absolutePos - start + MAIN_TRACK) % MAIN_TRACK
}

/**
 * Get full path position for a piece (combining main track + home stretch)
 * Returns track position 0-56 (0 = start, 56 = home/center)
 */
export const getPieceTrackPos = (piece) => {
  return piece.stepsTaken
}

/**
 * Roll dice - returns 1-6
 */
export const rollDice = () => Math.floor(Math.random() * 6) + 1

/**
 * Check if piece can move
 * - In yard: needs a 6 to enter
 * - On board: needs valid steps without overshooting home
 */
export const canPieceMove = (piece, diceValue) => {
  if (piece.isFinished) return false
  
  if (piece.isInYard) {
    return diceValue === 6
  }
  
  // Check if move would overshoot home (total path is 57 steps, 56 = finish)
  const newSteps = piece.stepsTaken + diceValue
  if (newSteps > 56) return false
  
  return true
}

/**
 * Get all movable pieces for current player
 */
export const getMovablePieces = (player, diceValue) => {
  return player.pieces
    .map((piece, index) => ({ piece, index }))
    .filter(({ piece }) => canPieceMove(piece, diceValue))
    .map(({ index }) => index)
}

/**
 * Check if a position is safe from capture
 */
export const isSafePosition = (color, stepsTaken) => {
  if (stepsTaken <= 0) return true
  if (stepsTaken >= 51) return true // In home column, always safe
  
  const absPos = getAbsolutePosition(color, stepsTaken)
  return SAFE_POSITIONS.has(absPos)
}

/**
 * Get the main track absolute position from stepsTaken
 * Returns null if piece is in home stretch
 */
export const getMainTrackPos = (color, stepsTaken) => {
  if (stepsTaken <= 0 || stepsTaken >= 51) return null
  return getAbsolutePosition(color, stepsTaken)
}

/**
 * Move a piece and return updated game state
 * Returns: { players, bonusTurn, capturedPiece, pieceFinished }
 */
export const movePiece = (players, currentPlayerIndex, pieceIndex, diceValue) => {
  const newPlayers = JSON.parse(JSON.stringify(players)) // deep clone
  const player = newPlayers[currentPlayerIndex]
  const piece = player.pieces[pieceIndex]
  
  let bonusTurn = false
  let capturedPiece = null
  let pieceFinished = false
  
  if (piece.isInYard && diceValue === 6) {
    // Enter the board
    piece.isInYard = false
    piece.position = START_POSITIONS[player.color]
    piece.stepsTaken = 1
    bonusTurn = true
  } else if (!piece.isInYard && !piece.isFinished) {
    piece.stepsTaken += diceValue
    piece.position = getAbsolutePosition(player.color, piece.stepsTaken)
    
    if (piece.stepsTaken === 56) {
      // Reached home!
      piece.isFinished = true
      piece.position = 999
      player.finishedPieces = (player.finishedPieces || 0) + 1
      pieceFinished = true
      bonusTurn = true
      
      if (player.finishedPieces >= 4) {
        player.hasWon = true
      }
    } else if (piece.stepsTaken < 51) {
      // Still on main track - check for captures
      const absPos = piece.position
      
      if (!SAFE_POSITIONS.has(absPos)) {
        // Check if any opponent piece is on this square
        newPlayers.forEach((otherPlayer, otherIdx) => {
          if (otherIdx !== currentPlayerIndex) {
            otherPlayer.pieces.forEach((otherPiece, otherPieceIdx) => {
              if (!otherPiece.isInYard && !otherPiece.isFinished) {
                const otherAbsPos = getAbsolutePosition(otherPlayer.color, otherPiece.stepsTaken)
                if (otherAbsPos === absPos && otherPiece.stepsTaken < 51) {
                  // Capture! Send back to yard
                  otherPiece.isInYard = true
                  otherPiece.position = -1
                  otherPiece.stepsTaken = 0
                  capturedPiece = { playerColor: otherPlayer.color, pieceIndex: otherPieceIdx }
                  bonusTurn = true
                }
              }
            })
          }
        })
      }
    }
  }
  
  // Rolling 6 also gives bonus turn
  if (diceValue === 6) bonusTurn = true
  
  return { players: newPlayers, bonusTurn, capturedPiece, pieceFinished }
}

/**
 * Check if game is over (someone won)
 */
export const checkWinner = (players) => {
  const winner = players.find(p => p.hasWon)
  return winner || null
}

/**
 * Get next player index
 */
export const getNextPlayerIndex = (currentIndex, totalPlayers) => {
  return (currentIndex + 1) % totalPlayers
}

/**
 * Calculate pixel position for a piece on the visual board
 * Returns {x, y} as percentages of board size
 */
export const getPieceVisualPosition = (color, stepsTaken, isInYard, isFinished, pieceIndex) => {
  if (isFinished) return { x: 50, y: 50 } // center
  if (isInYard) return getYardPosition(color, pieceIndex)
  if (stepsTaken >= 51) return getHomeStretchPosition(color, stepsTaken)
  return getMainTrackVisualPos(color, stepsTaken)
}

// Yard positions for each color (4 pieces per yard)
const YARD_POSITIONS = {
  red: [
    { x: 13.5, y: 13.5 }, { x: 20.5, y: 13.5 },
    { x: 13.5, y: 20.5 }, { x: 20.5, y: 20.5 }
  ],
  blue: [
    { x: 79.5, y: 13.5 }, { x: 86.5, y: 13.5 },
    { x: 79.5, y: 20.5 }, { x: 86.5, y: 20.5 }
  ],
  green: [
    { x: 79.5, y: 79.5 }, { x: 86.5, y: 79.5 },
    { x: 79.5, y: 86.5 }, { x: 86.5, y: 86.5 }
  ],
  yellow: [
    { x: 13.5, y: 79.5 }, { x: 20.5, y: 79.5 },
    { x: 13.5, y: 86.5 }, { x: 20.5, y: 86.5 }
  ]
}

export const getYardPosition = (color, pieceIndex) => YARD_POSITIONS[color][pieceIndex]

// Main track positions as {x%, y%}
const MAIN_TRACK_POSITIONS = [
  // Step 0 is unused (yard). Steps 1-52 on main track
  null,
  { x: 34, y: 93 },  // 1 - red start
  { x: 34, y: 87 },
  { x: 34, y: 80 },
  { x: 34, y: 73 },
  { x: 34, y: 67 },
  { x: 27, y: 60 },  // 6
  { x: 20, y: 60 },
  { x: 13, y: 60 },  // 8 - safe
  { x: 7, y: 60 },
  { x: 0, y: 60 },   // 10 - adjusted
  { x: 0, y: 53 },   // 11
  { x: 0, y: 47 },   // 12 
  { x: 7, y: 40 },   // 13 - blue start / safe
  { x: 13, y: 40 },
  { x: 20, y: 40 },
  { x: 27, y: 40 },
  { x: 34, y: 33 },
  { x: 34, y: 27 },
  { x: 34, y: 20 },
  { x: 34, y: 13 },
  { x: 34, y: 7 },   // 21 - safe
  { x: 40, y: 0 },   // 22
  { x: 47, y: 0 },   // 23
  { x: 53, y: 0 },   // 24 - safe (approx green start zone)
  { x: 60, y: 0 },   // 25
  { x: 66, y: 7 },   // 26 - green start
  { x: 66, y: 13 },
  { x: 66, y: 20 },
  { x: 66, y: 27 },
  { x: 66, y: 33 },
  { x: 73, y: 40 },
  { x: 80, y: 40 },
  { x: 87, y: 40 },  // 33
  { x: 93, y: 40 },  // 34 - safe
  { x: 100, y: 47 }, // 35
  { x: 100, y: 53 }, // 36
  { x: 93, y: 60 },  // 37
  { x: 87, y: 60 },  // 38
  { x: 80, y: 60 },  // 39 - yellow start
  { x: 73, y: 60 },  // 40 - safe  
  { x: 66, y: 67 },  // 41
  { x: 66, y: 73 },
  { x: 66, y: 80 },
  { x: 66, y: 87 },
  { x: 66, y: 93 },  // 45
  { x: 60, y: 100 }, // 46
  { x: 53, y: 100 }, // 47 - safe
  { x: 47, y: 100 }, // 48
  { x: 40, y: 100 }, // 49
  { x: 34, y: 100 }, // 50
]

export const getMainTrackVisualPos = (color, stepsTaken) => {
  if (stepsTaken < 1 || stepsTaken > 50) return { x: 50, y: 50 }
  return MAIN_TRACK_POSITIONS[stepsTaken] || { x: 50, y: 50 }
}

// Home stretch positions (step 51-55) + center (56)
const HOME_STRETCH_POSITIONS = {
  red: [
    { x: 40, y: 87 }, { x: 40, y: 80 }, { x: 40, y: 73 },
    { x: 40, y: 67 }, { x: 40, y: 60 }, { x: 50, y: 50 }
  ],
  blue: [
    { x: 13, y: 53 }, { x: 20, y: 53 }, { x: 27, y: 53 },
    { x: 33, y: 53 }, { x: 40, y: 53 }, { x: 50, y: 50 }
  ],
  green: [
    { x: 60, y: 13 }, { x: 60, y: 20 }, { x: 60, y: 27 },
    { x: 60, y: 33 }, { x: 60, y: 40 }, { x: 50, y: 50 }
  ],
  yellow: [
    { x: 87, y: 47 }, { x: 80, y: 47 }, { x: 73, y: 47 },
    { x: 67, y: 47 }, { x: 60, y: 47 }, { x: 50, y: 50 }
  ]
}

export const getHomeStretchPosition = (color, stepsTaken) => {
  const stretchIndex = stepsTaken - 51
  if (stretchIndex < 0 || stretchIndex > 5) return { x: 50, y: 50 }
  return HOME_STRETCH_POSITIONS[color][stretchIndex]
}
