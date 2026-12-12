import { useState } from 'react'

const API = 'http://localhost:5000/api'

export default function Login({
  onRegisterClick,
  onLoginSuccess,
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')

    try {
      setLoading(true)

      const response = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Login failed.')
      }

      localStorage.setItem('torquehub-token', data.token)
      localStorage.setItem(
        'torquehub-user',
        JSON.stringify(data.user)
      )

      if (onLoginSuccess) {
        onLoginSuccess(data.user)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>
          TORQUE<span>HUB</span>
        </div>

        <h1 style={styles.title}>Welcome Back</h1>

        <p style={styles.subtitle}>
          Login to your TorqueHub account
        </p>

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>
            Email
          </label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            style={styles.input}
          />

          <label style={styles.label}>
            Password
          </label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            style={styles.input}
          />

          <button
            type="submit"
            disabled={loading}
            style={styles.button}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p style={styles.bottomText}>
          Don't have an account?{' '}
          <button
            onClick={onRegisterClick}
            style={styles.linkButton}
          >
            Register
          </button>
        </p>
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: '#f4f6f8',
    padding: 20,
    fontFamily: 'Arial, sans-serif',
  },

  card: {
    width: '100%',
    maxWidth: 430,
    background: '#fff',
    padding: 35,
    borderRadius: 15,
    boxShadow: '0 10px 35px rgba(0,0,0,0.08)',
  },

  logo: {
    textAlign: 'center',
    fontSize: 27,
    fontWeight: 800,
    letterSpacing: 1,
    color: '#111827',
  },

  title: {
    textAlign: 'center',
    margin: '25px 0 8px',
    fontSize: 25,
  },

  subtitle: {
    textAlign: 'center',
    color: '#718096',
    marginBottom: 25,
  },

  label: {
    display: 'block',
    marginBottom: 7,
    marginTop: 15,
    fontWeight: 600,
    fontSize: 14,
  },

  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: 12,
    border: '1px solid #d5dce3',
    borderRadius: 7,
    fontSize: 14,
  },

  button: {
    width: '100%',
    marginTop: 25,
    padding: 13,
    border: 0,
    borderRadius: 7,
    background: '#00a990',
    color: '#fff',
    fontWeight: 700,
    fontSize: 15,
    cursor: 'pointer',
  },

  error: {
    background: '#fee2e2',
    color: '#b91c1c',
    padding: 11,
    borderRadius: 7,
    marginBottom: 15,
    fontSize: 14,
  },

  bottomText: {
    textAlign: 'center',
    marginTop: 22,
    color: '#718096',
  },

  linkButton: {
    border: 0,
    background: 'none',
    color: '#009b86',
    fontWeight: 700,
    cursor: 'pointer',
  },
}