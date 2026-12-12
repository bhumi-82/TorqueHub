import { useState } from 'react'

const API = 'http://localhost:5000/api'

export default function Register({ onLoginClick, onRegistered }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(`${API}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.')
      }

      setSuccess('Registration successful! Please login.')

      setForm({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
      })

      setTimeout(() => {
        if (onRegistered) {
          onRegistered()
        }
      }, 1000)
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

        <h1 style={styles.title}>Create Account</h1>
        <p style={styles.subtitle}>
          Register as a TorqueHub customer
        </p>

        {error && <div style={styles.error}>{error}</div>}

        {success && (
          <div style={styles.success}>{success}</div>
        )}

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>
            Full Name
          </label>

          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter your name"
            required
            style={styles.input}
          />

          <label style={styles.label}>
            Email
          </label>

          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
            style={styles.input}
          />

          <label style={styles.label}>
            Password
          </label>

          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Minimum 6 characters"
            required
            style={styles.input}
          />

          <label style={styles.label}>
            Confirm Password
          </label>

          <input
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm password"
            required
            style={styles.input}
          />

          <button
            type="submit"
            disabled={loading}
            style={styles.button}
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p style={styles.bottomText}>
          Already have an account?{' '}
          <button
            onClick={onLoginClick}
            style={styles.linkButton}
          >
            Login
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

  success: {
    background: '#d9f8ef',
    color: '#07866f',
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