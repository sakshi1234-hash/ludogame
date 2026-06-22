import Dice from '../Dice/Dice'
import './PlayerPanel.css'

const COLOR_EMOJIS = { red: '🔴', blue: '🔵', green: '🟢', yellow: '🟡' }

const PlayerCard = ({ player, isActive, isCurrentUser }) => {
  const finishedCount = player.pieces.filter(p => p.isFinished).length
  const onBoardCount = player.pieces.filter(p => !p.isInYard && !p.isFinished).length
  const inYardCount = player.pieces.filter(p => p.isInYard).length

  return (
    <div className={`player-card player-card-${player.color} ${isActive ? 'active' : ''}`}>
      <div className="player-card-header">
        <div className="player-avatar" style={{ '--pc': player.color }}>
          {COLOR_EMOJIS[player.color]}
        </div>
        <div className="player-info">
          <div className="player-name">
            {player.username}
            {isCurrentUser && <span className="you-badge">You</span>}
            {player.id?.startsWith('bot-') && <span className="bot-badge">🤖</span>}
          </div>
          <div className="player-color-label">{player.color.toUpperCase()}</div>
        </div>
        {isActive && <div className="active-indicator">▶</div>}
      </div>

      <div className="piece-status">
        <div className="status-item">
          <span className="status-icon">🏠</span>
          <span>{inYardCount} yard</span>
        </div>
        <div className="status-item">
          <span className="status-icon">🎯</span>
          <span>{onBoardCount} board</span>
        </div>
        <div className="status-item">
          <span className="status-icon">⭐</span>
          <span>{finishedCount} home</span>
        </div>
      </div>

      <div className="piece-progress">
        {player.pieces.map((piece, i) => (
          <div
            key={i}
            className={`progress-piece ${piece.isFinished ? 'done' : piece.isInYard ? 'yard' : 'board'}`}
            style={{ '--pc': player.color }}
            title={`Piece ${i + 1}: ${piece.isFinished ? 'Finished' : piece.isInYard ? 'In Yard' : `Step ${piece.stepsTaken}`}`}
          />
        ))}
      </div>

      {player.hasWon && (
        <div className="winner-banner">🏆 WINNER!</div>
      )}
    </div>
  )
}

const PlayerPanel = ({
  players,
  currentPlayerIndex,
  diceValue,
  isRolling,
  diceRolled,
  onRoll,
  isMyTurn,
  gameLog,
  currentUser
}) => {
  const topPlayers = players.slice(0, 2)
  const bottomPlayers = players.slice(2, 4)

  return (
    <div className="player-panel">
      {/* Top players */}
      <div className="players-section">
        {topPlayers.map((player, i) => (
          <PlayerCard
            key={player.color}
            player={player}
            isActive={i === currentPlayerIndex}
            isCurrentUser={player.id === currentUser?.id}
          />
        ))}
      </div>

      {/* Center: Dice + Controls */}
      <div className="controls-section">
        <div className="turn-indicator">
          {players[currentPlayerIndex] && (
            <span>
              {COLOR_EMOJIS[players[currentPlayerIndex].color]}{' '}
              <strong>{players[currentPlayerIndex].username}</strong>'s turn
            </span>
          )}
        </div>

        <Dice
          value={diceValue}
          isRolling={isRolling}
          onRoll={onRoll}
          disabled={!isMyTurn || diceRolled || isRolling}
        />

        {diceRolled && !isRolling && (
          <div className="move-hint">
            Click a highlighted piece to move!
          </div>
        )}

        {/* Game Log */}
        <div className="game-log">
          <div className="log-title">📋 Game Log</div>
          <div className="log-entries">
            {(gameLog || []).slice(0, 8).map((entry, i) => (
              <div key={i} className={`log-entry ${i === 0 ? 'latest' : ''}`}>
                {entry}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom players */}
      <div className="players-section">
        {bottomPlayers.map((player, i) => (
          <PlayerCard
            key={player.color}
            player={player}
            isActive={i + 2 === currentPlayerIndex}
            isCurrentUser={player.id === currentUser?.id}
          />
        ))}
      </div>
    </div>
  )
}

export default PlayerPanel
