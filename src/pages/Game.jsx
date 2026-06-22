import { useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useGame } from '../hooks/useGame'
import { useAuth } from '../hooks/useAuth'
import Board from '../components/Board/Board'
import PlayerPanel from '../components/PlayerPanel/PlayerPanel'
import './Game.css'

const Game = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const mode = searchParams.get('mode') // 'local' or 'multiplayer'
  const roomId = searchParams.get('room')

  const {
    gameState,
    startLocalGame,
    rollDiceAction,
    movePieceAction,
    isMyTurn,
    currentPlayer
  } = useGame(roomId, user, mode === 'multiplayer')

  useEffect(() => {
    if (mode === 'local' && gameState.gameStatus === 'idle') {
      startLocalGame(4)
    } else if (mode === 'multiplayer' && !roomId) {
      navigate('/lobby')
    }
  }, [mode, roomId, gameState.gameStatus, startLocalGame, navigate])

  if (gameState.gameStatus === 'idle') {
    return <div className="game-loading">Setting up game...</div>
  }

  return (
    <div className="game-container">
      <div className="game-layout">
        <div className="game-board-section">
          <Board
            players={gameState.players}
            highlightedPieces={gameState.highlightedPieces}
            currentPlayerIndex={gameState.currentPlayerIndex}
            onPieceClick={movePieceAction}
          />
        </div>
        
        <div className="game-panel-section">
          <PlayerPanel
            players={gameState.players}
            currentPlayerIndex={gameState.currentPlayerIndex}
            diceValue={gameState.diceValue}
            isRolling={gameState.isRolling}
            diceRolled={gameState.diceRolled}
            onRoll={rollDiceAction}
            isMyTurn={isMyTurn()}
            gameLog={gameState.gameLog}
            currentUser={user}
          />
        </div>
      </div>
      
      {gameState.winner && (
        <div className="winner-overlay">
          <div className="winner-modal">
            <h2>🏆 Game Over 🏆</h2>
            <p>{gameState.winner.username} wins!</p>
            <button className="btn-primary" onClick={() => navigate('/')}>
              Back to Home
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Game
