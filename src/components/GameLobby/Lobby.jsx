import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import { generateRoomCode } from '../../lib/boardConfig'
import './Lobby.css'

const Lobby = () => {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  
  const [activeRooms, setActiveRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [joinCode, setJoinCode] = useState('')
  const [error, setError] = useState('')
  
  useEffect(() => {
    if (!user) {
      navigate('/')
      return
    }
    
    fetchRooms()
    
    const channel = supabase
      .channel('public:game_rooms')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'game_rooms' }, fetchRooms)
      .subscribe()
      
    return () => { channel.unsubscribe() }
  }, [user, navigate])
  
  const fetchRooms = async () => {
    try {
      const { data, error } = await supabase
        .from('game_rooms')
        .select(`
          id, room_code, status, max_players, current_players,
          host:host_id(username)
        `)
        .eq('status', 'waiting')
        .order('created_at', { ascending: false })
        
      if (!error) setActiveRooms(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }
  
  const handleCreateRoom = async () => {
    try {
      const roomCode = generateRoomCode()
      
      // Create room
      const { data: room, error: roomError } = await supabase
        .from('game_rooms')
        .insert({
          room_code: roomCode,
          host_id: user.id,
          status: 'waiting',
          current_players: 1
        })
        .select()
        .single()
        
      if (roomError) throw roomError
      
      // Join as player
      await supabase
        .from('game_players')
        .insert({
          room_id: room.id,
          player_id: user.id,
          color: 'red', // Host gets red by default
          player_index: 0
        })
        
      navigate(`/game?mode=multiplayer&room=${room.id}`)
    } catch (err) {
      setError(err.message || 'Failed to create room')
    }
  }
  
  const handleJoinRoom = async (roomId, currentPlayers) => {
    if (currentPlayers >= 4) {
      setError('Room is full')
      return
    }
    
    try {
      // Pick available color
      const colors = ['red', 'blue', 'green', 'yellow']
      const assignedColor = colors[currentPlayers]
      
      const { error } = await supabase
        .from('game_players')
        .insert({
          room_id: roomId,
          player_id: user.id,
          color: assignedColor,
          player_index: currentPlayers
        })
        
      if (error) {
        if (error.code === '23505') {
          // Already joined
          navigate(`/game?mode=multiplayer&room=${roomId}`)
          return
        }
        throw error
      }
      
      // Update room count
      await supabase
        .from('game_rooms')
        .update({ current_players: currentPlayers + 1 })
        .eq('id', roomId)
        
      navigate(`/game?mode=multiplayer&room=${roomId}`)
    } catch (err) {
      setError(err.message || 'Failed to join room')
    }
  }
  
  const handleJoinByCode = async (e) => {
    e.preventDefault()
    if (!joinCode) return
    
    const room = activeRooms.find(r => r.room_code === joinCode.toUpperCase())
    if (room) {
      handleJoinRoom(room.id, room.current_players)
    } else {
      setError('Room not found or game already started')
    }
  }
  
  return (
    <div className="lobby-container">
      <div className="lobby-header">
        <button className="btn-ghost" onClick={() => navigate('/')}>← Back</button>
        <h1>Multiplayer Lobby</h1>
        <div className="lobby-user">
          Playing as: <strong>{profile?.username}</strong>
        </div>
      </div>
      
      {error && <div className="lobby-error">{error}</div>}
      
      <div className="lobby-actions">
        <button className="btn-primary" onClick={handleCreateRoom}>
          <span>➕</span> Create New Game
        </button>
        
        <form className="join-form" onSubmit={handleJoinByCode}>
          <input 
            type="text" 
            placeholder="Enter Room Code" 
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            maxLength={6}
          />
          <button type="submit" className="btn-secondary">Join</button>
        </form>
      </div>
      
      <div className="room-list">
        <h2>Open Rooms</h2>
        {loading ? (
          <div className="lobby-loading">Loading rooms...</div>
        ) : activeRooms.length === 0 ? (
          <div className="no-rooms">No open rooms right now. Create one!</div>
        ) : (
          <div className="rooms-grid">
            {activeRooms.map(room => (
              <div key={room.id} className="room-card">
                <div className="room-info">
                  <div className="room-code">{room.room_code}</div>
                  <div className="room-host">Host: {room.host?.username || 'Unknown'}</div>
                </div>
                <div className="room-players">
                  {room.current_players}/{room.max_players} Players
                </div>
                <button 
                  className="btn-secondary"
                  onClick={() => handleJoinRoom(room.id, room.current_players)}
                  disabled={room.current_players >= room.max_players}
                >
                  Join Game
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Lobby
