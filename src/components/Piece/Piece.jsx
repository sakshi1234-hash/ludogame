import { getPieceVisualPosition } from '../../lib/gameEngine'
import './Piece.css'

const Piece = ({ piece, color, isHighlighted, onClick, pieceIndex }) => {
  const pos = getPieceVisualPosition(
    color,
    piece.stepsTaken || 0,
    piece.isInYard,
    piece.isFinished,
    pieceIndex
  )

  const colorMap = {
    red: '#ef4444',
    blue: '#3b82f6',
    green: '#22c55e',
    yellow: '#eab308'
  }

  const glowMap = {
    red: 'rgba(239, 68, 68, 0.8)',
    blue: 'rgba(59, 130, 246, 0.8)',
    green: 'rgba(34, 197, 94, 0.8)',
    yellow: 'rgba(234, 179, 8, 0.8)'
  }

  return (
    <div
      className={`piece ${isHighlighted ? 'highlighted' : ''} ${piece.isFinished ? 'finished' : ''}`}
      style={{
        left: `${pos.x}%`,
        top: `${pos.y}%`,
        '--piece-color': colorMap[color],
        '--piece-glow': glowMap[color]
      }}
      onClick={isHighlighted ? onClick : undefined}
      role={isHighlighted ? 'button' : undefined}
      aria-label={isHighlighted ? `Move ${color} piece ${pieceIndex + 1}` : undefined}
    >
      <div className="piece-body">
        <div className="piece-shine" />
        {piece.isFinished && <span className="piece-crown">★</span>}
      </div>
      {isHighlighted && <div className="piece-pulse" />}
    </div>
  )
}

export default Piece
