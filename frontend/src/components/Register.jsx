import { useState } from 'react';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/+$/, '');

function Register({ onRegistered }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setError('Please enter both a username and a password.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username: trimmedUsername, password })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Registration failed.');
        return;
      }

      setSuccess(data.message || 'User registered successfully. You can now log in.');
      setUsername('');
      setPassword('');
      if (onRegistered) {
        onRegistered(trimmedUsername);
      }
    } catch (err) {
      setError('Unable to reach the server. Please make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card" aria-labelledby="register-heading">
      <div className="card-header">
        <span className="step-badge">Step 1</span>
        <h2 id="register-heading">Create Account</h2>
        <p className="card-subtitle">
          Register a new user. Passwords are hashed with bcryptjs before in-memory storage.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="auth-form">
        <div className="form-group">
          <label htmlFor="register-username">Username</label>
          <input
            id="register-username"
            name="username"
            type="text"
            placeholder="e.g. ashish"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="register-password">Password</label>
          <input
            id="register-password"
            name="password"
            type="password"
            placeholder="Minimum 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            disabled={loading}
          />
        </div>

        {error && (
          <div className="alert alert-error" role="alert" data-testid="register-error">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success" role="status" data-testid="register-success">
            {success}
          </div>
        )}

        <button type="submit" className="btn btn-primary" disabled={loading} id="register-submit">
          {loading ? (
            <>
              <span className="spinner" aria-hidden="true" />
              Registering...
            </>
          ) : (
            'Register'
          )}
        </button>
      </form>
    </section>
  );
}

export default Register;
