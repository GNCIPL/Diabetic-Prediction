import { useState } from 'react'
import './App.css'
import { useAuth } from './auth'
import { Chat } from './Chat'

function App() {
  const { token, me, login, register, logout } = useAuth()
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')

  if (!token) {
    return (
      <div style={{ maxWidth: 360, margin: '10vh auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h2>Sign in</h2>
        <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
        <input placeholder="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => login(username, password)}>Login</button>
          <button onClick={() => register(username, displayName || username, password)}>Register</button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div style={{ padding: 8, borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between' }}>
        <div>Signed in as {me?.displayName ?? me?.username}</div>
        <button onClick={logout}>Logout</button>
      </div>
      <Chat token={token} />
    </div>
  )
}

export default App
