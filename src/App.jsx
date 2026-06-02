import { useState } from 'react'
import Login from './Login.jsx'
import AiPage from './AiPage.jsx'
import { setToken } from './api.js'

function App() {
  const [loggedIn, setLoggedIn] = useState(false)

  const handleLogin = (token) => {
    setToken(token)
    setLoggedIn(true)
  }

  return loggedIn ? <AiPage /> : <Login onLogin={handleLogin} />
}

export default App
