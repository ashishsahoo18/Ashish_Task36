import { useEffect, useState } from 'react';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/+$/, '');

function Login({ suggestedUsername, isAuthenticated, currentUser, onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (suggestedUsername) {
      setUsername(suggestedUsername);
    }
  }, [suggestedUsername]);

  useEffect(() => {
    if (!isAuthenticated) {
      setSuccess('');
    }
  }, [isAuthenticated]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setError('Please enter both your username and password.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username: trimmedUsername, password })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Login failed.');
        return;
      }

      if (!data.token) {
        setError('Server did not return an authentication token.');
        return;
      }

      localStorage.setItem('jwt_token', data.token);
      if (data.user?.username) {
        localStorage.setItem('auth_username', data.user.username);
      }

      setSuccess(data.message || 'Login successful! JWT saved in localStorage.');
      setPassword('');
      onLoginSuccess({
        token: data.token,
        username: data.user?.username || trimmedUsername
      });
    } catch (err) {
      setError('Unable to reach the server. Please make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card" aria-labelledby="login-heading">
      <div className="card-header">
        <span className="step-badge">Step 2</span>
        <h2 id="login-heading">Sign In</h2>
        <p className="card-subtitle">
          Authenticate to receive a signed JWT (1-hour expiration) stored in localStorage.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="auth-form">
        <div className="form-group">
          <label htmlFor="login-username">Username</label>
          <input
            id="login-username"
            name="username"
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            name="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            disabled={loading}
          />
        </div>

        {error && (
          <div className="alert alert-error" role="alert" data-testid="login-error">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success" role="status" data-testid="login-success">
            {success}
          </div>
        )}

        {isAuthenticated && !success && (
          <div className="alert alert-info" role="status">
            Currently signed in as <strong>{currentUser}</strong>.
          </div>
        )}

        <button type="submit" className="btn btn-primary" disabled={loading} id="login-submit">
          {loading ? (
            <>
              <span className="spinner" aria-hidden="true" />
              Signing in...
            </>
          ) : (
            'Login'
          )}
        </button>
      </form>
    </section>
  );
}

export default Login;
