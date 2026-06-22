import Piece from '../Piece/Piece'
import './Board.css'

// The Ludo board is 15x15. We render it as an SVG-like CSS grid.
// Key zones:
// - Corner yards: top-left (red), top-right (blue), bottom-right (green), bottom-left (yellow)
// - Center home: middle area (star/arrow pattern)

const Board = ({ players, highlightedPieces, currentPlayerIndex, onPieceClick }) => {
  const renderPieces = () => {
    return players.map((player, playerIdx) =>
      player.pieces.map((piece, pieceIdx) => {
        const isHighlighted =
          playerIdx === currentPlayerIndex &&
          highlightedPieces.includes(pieceIdx)

        return (
          <Piece
            key={`${player.color}-${pieceIdx}`}
            piece={piece}
            color={player.color}
            pieceIndex={pieceIdx}
            isHighlighted={isHighlighted}
            onClick={() => onPieceClick(pieceIdx)}
          />
        )
      })
    )
  }

  return (
    <div className="board-container">
      <div className="board">
        {/* ── CORNER YARDS ────────────────────────────────── */}
        <div className="yard yard-red">
          <div className="yard-inner">
            <div className="yard-label">RED</div>
            <div className="yard-spots">
              {[0,1,2,3].map(i => (
                <div key={i} className="yard-spot yard-spot-red" />
              ))}
            </div>
          </div>
        </div>

        <div className="yard yard-blue">
          <div className="yard-inner">
            <div className="yard-label">BLUE</div>
            <div className="yard-spots">
              {[0,1,2,3].map(i => (
                <div key={i} className="yard-spot yard-spot-blue" />
              ))}
            </div>
          </div>
        </div>

        <div className="yard yard-green">
          <div className="yard-inner">
            <div className="yard-label">GREEN</div>
            <div className="yard-spots">
              {[0,1,2,3].map(i => (
                <div key={i} className="yard-spot yard-spot-green" />
              ))}
            </div>
          </div>
        </div>

        <div className="yard yard-yellow">
          <div className="yard-inner">
            <div className="yard-label">YELLOW</div>
            <div className="yard-spots">
              {[0,1,2,3].map(i => (
                <div key={i} className="yard-spot yard-spot-yellow" />
              ))}
            </div>
          </div>
        </div>

        {/* ── TOP PATH ────────────────────────────────────── */}
        <div className="path path-top-left">
          {Array.from({length: 6}).map((_, i) => (
            <div key={i} className={`cell ${i === 0 ? 'cell-safe cell-blue' : ''}`} />
          ))}
        </div>

        <div className="path path-top-center">
          {Array.from({length: 3}).map((_, i) => (
            <div key={i} className={`cell ${i === 1 ? 'cell-home-blue' : ''}`} />
          ))}
        </div>

        <div className="path path-top-right">
          {Array.from({length: 6}).map((_, i) => (
            <div key={i} className={`cell ${i === 5 ? 'cell-safe cell-red' : ''}`} />
          ))}
        </div>

        {/* ── LEFT PATH ───────────────────────────────────── */}
        <div className="path path-left-top">
          {Array.from({length: 6}).map((_, i) => (
            <div key={i} className={`cell ${i === 5 ? 'cell-safe cell-blue' : ''}`} />
          ))}
        </div>

        <div className="path path-left-center">
          {Array.from({length: 3}).map((_, i) => (
            <div key={i} className={`cell ${i === 1 ? 'cell-home-red' : ''}`} />
          ))}
        </div>

        <div className="path path-left-bottom">
          {Array.from({length: 6}).map((_, i) => (
            <div key={i} className={`cell ${i === 0 ? 'cell-safe cell-yellow' : ''}`} />
          ))}
        </div>

        {/* ── RIGHT PATH ──────────────────────────────────── */}
        <div className="path path-right-top">
          {Array.from({length: 6}).map((_, i) => (
            <div key={i} className={`cell ${i === 5 ? 'cell-safe cell-green' : ''}`} />
          ))}
        </div>

        <div className="path path-right-center">
          {Array.from({length: 3}).map((_, i) => (
            <div key={i} className={`cell ${i === 1 ? 'cell-home-green' : ''}`} />
          ))}
        </div>

        <div className="path path-right-bottom">
          {Array.from({length: 6}).map((_, i) => (
            <div key={i} className={`cell ${i === 0 ? 'cell-safe cell-yellow' : ''}`} />
          ))}
        </div>

        {/* ── BOTTOM PATH ─────────────────────────────────── */}
        <div className="path path-bottom-left">
          {Array.from({length: 6}).map((_, i) => (
            <div key={i} className={`cell ${i === 5 ? 'cell-safe cell-green' : ''}`} />
          ))}
        </div>

        <div className="path path-bottom-center">
          {Array.from({length: 3}).map((_, i) => (
            <div key={i} className={`cell ${i === 1 ? 'cell-home-yellow' : ''}`} />
          ))}
        </div>

        <div className="path path-bottom-right">
          {Array.from({length: 6}).map((_, i) => (
            <div key={i} className={`cell ${i === 0 ? 'cell-safe cell-red' : ''}`} />
          ))}
        </div>

        {/* ── CENTER HOME ─────────────────────────────────── */}
        <div className="home-center">
          <div className="home-star">⭐</div>
        </div>

        {/* ── PIECES OVERLAY ──────────────────────────────── */}
        <div className="pieces-layer">
          {renderPieces()}
        </div>
      </div>
    </div>
  )
}

export default Board
