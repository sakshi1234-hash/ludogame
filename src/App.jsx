import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './hooks/useAuth'
import Home from './pages/Home'
import Game from './pages/Game'
import Lobby from './components/GameLobby/Lobby'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/game" element={<Game />} />
          <Route path="/lobby" element={<Lobby />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
