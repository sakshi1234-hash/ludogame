import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import AuthModal from '../components/Auth/AuthModal'
import './Home.css'

const Home = () => {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [showAuth, setShowAuth] = useState(false)

  const handlePlayLocal = () => navigate('/game?mode=local')
  const handlePlayOnline = () => {
    if (!user) { setShowAuth(true); return }
    navigate('/lobby')
  }

  return (
    <div className="home">
      {/* Animated background */}
      <div className="home-bg">
        <div className="bg-orb orb-1" />
        <div className="bg-orb orb-2" />
        <div className="bg-orb orb-3" />
        <div className="bg-grid" />
      </div>

      {/* Header */}
      <header className="home-header">
        <div className="logo">🎲 LudoVerse</div>
        <nav className="home-nav">
          {user ? (
            <div className="user-info">
              <div className="user-avatar">
                {profile?.username?.[0]?.toUpperCase() || '?'}
              </div>
              <span className="user-name">{profile?.username || user.email}</span>
              <button className="btn-ghost" onClick={signOut}>Sign Out</button>
            </div>
          ) : (
            <button className="btn-secondary" onClick={() => setShowAuth(true)}>
              Sign In
            </button>
          )}
        </nav>
      </header>

      {/* Hero */}
      <main className="home-main">
        <div className="hero">
          <div className="hero-badge">🎮 The Ultimate Board Game</div>
          <h1 className="hero-title">
            Play <span className="gradient-text">Ludo</span> Online
          </h1>
          <p className="hero-subtitle">
            Roll the dice, capture your rivals, and race your pieces home in this 
            classic strategy board game — now with real-time multiplayer!
          </p>

          <div className="hero-actions">
            <button className="btn-primary" onClick={handlePlayLocal} id="play-local-btn">
              <span>🎮</span>
              Play vs AI
            </button>
            <button className="btn-secondary hero-btn" onClick={handlePlayOnline} id="play-online-btn">
              <span>🌐</span>
              Play Online
              {!user && <span className="badge-lock">🔒</span>}
            </button>
          </div>

          {/* Stats */}
          {profile && (
            <div className="profile-stats">
              <div className="stat-card">
                <div className="stat-value">{profile.games_played || 0}</div>
                <div className="stat-label">Games</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{profile.wins || 0}</div>
                <div className="stat-label">Wins</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">
                  {profile.games_played > 0
                    ? Math.round((profile.wins / profile.games_played) * 100)
                    : 0}%
                </div>
                <div className="stat-label">Win Rate</div>
              </div>
            </div>
          )}
        </div>

        {/* Feature cards */}
        <div className="features">
          <div className="feature-card">
            <div className="feature-icon">🤖</div>
            <h3>Smart AI</h3>
            <p>Practice against our AI opponents with reactive strategies</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Real-time</h3>
            <p>Instant game sync via Supabase — play with friends anywhere</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🏆</div>
            <h3>Leaderboard</h3>
            <p>Track your wins, losses, and climb the global rankings</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🎨</div>
            <h3>Stunning Design</h3>
            <p>A beautiful, animated board with smooth piece movements</p>
          </div>
        </div>
      </main>

      {/* Floating dice decorations */}
      <div className="floating-dice dice-d1">🎲</div>
      <div className="floating-dice dice-d2">🎲</div>
      <div className="floating-dice dice-d3">🎲</div>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  )
}

export default Home
