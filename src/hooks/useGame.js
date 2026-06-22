import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../lib/supabase'
import {
  rollDice, getMovablePieces, movePiece, checkWinner,
  getNextPlayerIndex
} from '../lib/gameEngine'
import { createPlayer, COLORS, generateRoomCode } from '../lib/boardConfig'

const INITIAL_STATE = {
  players: [],
  currentPlayerIndex: 0,
  diceValue: null,
  diceRolled: false,
  winner: null,
  gameStatus: 'idle', // idle | playing | finished
  isRolling: false,
  gameLog: [],
  highlightedPieces: []
}

export const useGame = (roomId, currentUser, isMultiplayer = false) => {
  const [gameState, setGameState] = useState(INITIAL_STATE)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const channelRef = useRef(null)

  // ── Local game setup ──────────────────────────────────────
  const startLocalGame = useCallback((numPlayers = 4) => {
    const colors = COLORS.slice(0, numPlayers)
    const players = colors.map((color, i) => {
      if (i === 0 && currentUser) {
        return createPlayer(color, currentUser.id, currentUser.username || 'You')
      }
      return createPlayer(color, `bot-${i}`, `Bot ${i}`)
    })

    const initialState = {
      ...INITIAL_STATE,
      players,
      gameStatus: 'playing',
      gameLog: ['Game started! 🎮 Red player goes first.']
    }

    setGameState(initialState)
  }, [currentUser])

  // ── Dice Roll ─────────────────────────────────────────────
  const rollDiceAction = useCallback(async () => {
    if (gameState.diceRolled || gameState.isRolling || gameState.gameStatus !== 'playing') return

    setGameState(prev => ({ ...prev, isRolling: true }))

    // Animate dice rolling
    await new Promise(resolve => setTimeout(resolve, 600))

    const value = rollDice()
    const movable = getMovablePieces(gameState.players[gameState.currentPlayerIndex], value)

    const logMsg = `${gameState.players[gameState.currentPlayerIndex].username} rolled ${value}${movable.length === 0 ? ' — no moves available!' : ''}`

    const newState = {
      ...gameState,
      diceValue: value,
      diceRolled: true,
      isRolling: false,
      highlightedPieces: movable,
      gameLog: [logMsg, ...gameState.gameLog.slice(0, 19)]
    }

    setGameState(newState)

    // If no movable pieces, auto-advance turn
    if (movable.length === 0) {
      await new Promise(resolve => setTimeout(resolve, 1200))
      advanceTurn(newState)
    }

    // If multiplayer, sync to Supabase
    if (isMultiplayer && roomId) {
      await syncGameState(newState)
    }
  }, [gameState, isMultiplayer, roomId])

  // ── Move Piece ────────────────────────────────────────────
  const movePieceAction = useCallback(async (pieceIndex) => {
    if (!gameState.diceRolled || gameState.gameStatus !== 'playing') return
    if (!gameState.highlightedPieces.includes(pieceIndex)) return

    const { players, bonusTurn, capturedPiece, pieceFinished } = movePiece(
      gameState.players,
      gameState.currentPlayerIndex,
      pieceIndex,
      gameState.diceValue
    )

    const currentPlayer = players[gameState.currentPlayerIndex]
    let logMsg = `${currentPlayer.username} moved piece ${pieceIndex + 1}`
    if (capturedPiece) logMsg += ` 💥 captured ${capturedPiece.playerColor}!`
    if (pieceFinished) logMsg += ` 🏠 piece reached home!`
    if (currentPlayer.hasWon) logMsg = `🏆 ${currentPlayer.username} wins!`

    const winner = checkWinner(players)

    let newState
    if (winner) {
      newState = {
        ...gameState,
        players,
        diceValue: null,
        diceRolled: false,
        winner,
        gameStatus: 'finished',
        highlightedPieces: [],
        gameLog: [logMsg, ...gameState.gameLog.slice(0, 19)]
      }
    } else if (bonusTurn) {
      newState = {
        ...gameState,
        players,
        diceValue: null,
        diceRolled: false,
        highlightedPieces: [],
        gameLog: [`${currentPlayer.username} gets a bonus turn! 🎲`, logMsg, ...gameState.gameLog.slice(0, 18)]
      }
    } else {
      const nextIdx = getNextPlayerIndex(gameState.currentPlayerIndex, players.length)
      newState = {
        ...gameState,
        players,
        currentPlayerIndex: nextIdx,
        diceValue: null,
        diceRolled: false,
        highlightedPieces: [],
        gameLog: [logMsg, ...gameState.gameLog.slice(0, 19)]
      }
    }

    setGameState(newState)

    if (isMultiplayer && roomId) {
      await syncGameState(newState)
    }

    // AI turn
    if (newState.gameStatus === 'playing' && !winner) {
      const nextPlayer = newState.players[newState.currentPlayerIndex]
      if (nextPlayer.id.startsWith('bot-')) {
        setTimeout(() => triggerAITurn(newState), 1000)
      }
    }
  }, [gameState, isMultiplayer, roomId])

  // ── AI Turn ───────────────────────────────────────────────
  const triggerAITurn = useCallback(async (state) => {
    if (state.gameStatus !== 'playing') return

    // Roll dice for AI
    await new Promise(resolve => setTimeout(resolve, 800))
    const value = rollDice()
    const currentPlayer = state.players[state.currentPlayerIndex]
    const movable = getMovablePieces(currentPlayer, value)

    const afterRollState = {
      ...state,
      diceValue: value,
      diceRolled: true,
      highlightedPieces: movable,
      gameLog: [`${currentPlayer.username} (AI) rolled ${value}`, ...state.gameLog.slice(0, 19)]
    }

    setGameState(afterRollState)

    if (movable.length === 0) {
      await new Promise(resolve => setTimeout(resolve, 800))
      advanceTurn(afterRollState)
      return
    }

    // Pick piece to move (prefer captures, then farthest piece)
    await new Promise(resolve => setTimeout(resolve, 800))
    const chosenPiece = movable[Math.floor(Math.random() * movable.length)]

    const { players, bonusTurn, capturedPiece, pieceFinished } = movePiece(
      afterRollState.players,
      afterRollState.currentPlayerIndex,
      chosenPiece,
      value
    )

    const winner = checkWinner(players)
    let logMsg = `${currentPlayer.username} (AI) moved piece ${chosenPiece + 1}`
    if (capturedPiece) logMsg += ` 💥 captured ${capturedPiece.playerColor}!`

    let nextState
    if (winner) {
      nextState = {
        ...afterRollState,
        players,
        diceValue: null,
        diceRolled: false,
        winner,
        gameStatus: 'finished',
        highlightedPieces: [],
        gameLog: [`🏆 ${winner.username} wins!`, logMsg, ...afterRollState.gameLog.slice(0, 18)]
      }
    } else if (bonusTurn) {
      nextState = {
        ...afterRollState,
        players,
        diceValue: null,
        diceRolled: false,
        highlightedPieces: [],
        currentPlayerIndex: afterRollState.currentPlayerIndex,
        gameLog: [`${currentPlayer.username} gets bonus turn!`, logMsg, ...afterRollState.gameLog.slice(0, 18)]
      }
    } else {
      const nextIdx = getNextPlayerIndex(afterRollState.currentPlayerIndex, players.length)
      nextState = {
        ...afterRollState,
        players,
        currentPlayerIndex: nextIdx,
        diceValue: null,
        diceRolled: false,
        highlightedPieces: [],
        gameLog: [logMsg, ...afterRollState.gameLog.slice(0, 19)]
      }
    }

    setGameState(nextState)

    // Chain AI turns
    if (nextState.gameStatus === 'playing') {
      const nextPlayer = nextState.players[nextState.currentPlayerIndex]
      if (nextPlayer.id.startsWith('bot-')) {
        setTimeout(() => triggerAITurn(nextState), 1200)
      }
    }
  }, [])

  // ── Advance turn (no moves) ────────────────────────────────
  const advanceTurn = useCallback((state) => {
    const nextIdx = getNextPlayerIndex(state.currentPlayerIndex, state.players.length)
    const newState = {
      ...state,
      currentPlayerIndex: nextIdx,
      diceValue: null,
      diceRolled: false,
      highlightedPieces: []
    }
    setGameState(newState)

    // Trigger AI if needed
    const nextPlayer = newState.players[nextIdx]
    if (nextPlayer?.id?.startsWith('bot-')) {
      setTimeout(() => triggerAITurn(newState), 1000)
    }
  }, [])

  // ── Multiplayer Sync ───────────────────────────────────────
  const syncGameState = async (state) => {
    if (!roomId) return
    try {
      await supabase.from('game_states').upsert({
        room_id: roomId,
        current_player_index: state.currentPlayerIndex,
        dice_value: state.diceValue,
        dice_rolled: state.diceRolled,
        winner_id: state.winner?.id || null,
        players: state.players,
        game_log: state.gameLog,
        updated_at: new Date().toISOString()
      })
    } catch (err) {
      console.error('Sync error:', err)
    }
  }

  // ── Supabase Realtime ──────────────────────────────────────
  useEffect(() => {
    if (!isMultiplayer || !roomId) return

    const channel = supabase
      .channel(`game_state_${roomId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'game_states',
        filter: `room_id=eq.${roomId}`
      }, (payload) => {
        if (payload.new) {
          const remoteState = payload.new
          setGameState(prev => ({
            ...prev,
            players: remoteState.players,
            currentPlayerIndex: remoteState.current_player_index,
            diceValue: remoteState.dice_value,
            diceRolled: remoteState.dice_rolled,
            gameLog: remoteState.game_log || [],
            winner: remoteState.winner_id ? prev.players.find(p => p.id === remoteState.winner_id) : null,
            gameStatus: remoteState.winner_id ? 'finished' : 'playing'
          }))
        }
      })
      .subscribe()

    channelRef.current = channel
    return () => { channel.unsubscribe() }
  }, [isMultiplayer, roomId])

  const resetGame = useCallback(() => {
    setGameState(INITIAL_STATE)
  }, [])

  const isMyTurn = () => {
    if (!isMultiplayer || !currentUser) return true
    return gameState.players[gameState.currentPlayerIndex]?.id === currentUser.id
  }

  return {
    gameState,
    loading,
    error,
    startLocalGame,
    rollDiceAction,
    movePieceAction,
    resetGame,
    isMyTurn,
    currentPlayer: gameState.players[gameState.currentPlayerIndex]
  }
}
