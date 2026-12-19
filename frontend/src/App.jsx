import { useState } from 'react';
import Register from './components/Register.jsx';
import Login from './components/Login.jsx';
import Protected from './components/Protected.jsx';

function decodeTokenUsername(token) {
  try {
    const payload = token.split('.')[1];
    if (!payload) return '';
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return decoded.username || '';
  } catch {
    return '';
  }
}

function getInitialAuthState() {
  const storedToken = localStorage.getItem('jwt_token');
  if (!storedToken) {
    return { token: '', username: '' };
  }
  const storedUsername =
    localStorage.getItem('auth_username') || decodeTokenUsername(storedToken) || 'Authenticated User';
  return { token: storedToken, username: storedUsername };
}

function formatTokenPreview(token) {
  if (!token) return '';
  if (token.length <= 42) return token;
  return `${token.slice(0, 22)}...${token.slice(-16)}`;
}

function App() {
  const initial = getInitialAuthState();
  const [token, setToken] = useState(initial.token);
  const [currentUser, setCurrentUser] = useState(initial.username);
  const [suggestedUsername, setSuggestedUsername] = useState('');
  const [logoutMessage, setLogoutMessage] = useState('');
  const [authVersion, setAuthVersion] = useState(0);

  const isAuthenticated = Boolean(token);

  const handleRegistered = (username) => {
    setSuggestedUsername(username);
    setLogoutMessage('');
  };

  const handleLoginSuccess = ({ token: newToken, username }) => {
    setToken(newToken);
    setCurrentUser(username);
    setLogoutMessage('');
    setAuthVersion((v) => v + 1);
  };

  const handleLogout = () => {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('auth_username');
    setToken('');
    setCurrentUser('');
    setAuthVersion((v) => v + 1);
    setLogoutMessage('You have been logged out and your JWT has been removed from localStorage.');
  };

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="brand-block">
          <div className="brand-eyebrow">Task 36 • MERN Security Assignment</div>
          <h1>JWT Authentication Portal</h1>
          <p className="brand-description">
            Stateless authentication powered by Express.js, bcryptjs, and JSON Web Tokens (1-hour expiry).
          </p>
        </div>

        <div className="session-panel">
          <div
            className={`status-pill ${isAuthenticated ? 'status-authenticated' : 'status-guest'}`}
            data-testid="auth-status"
          >
            <span className="status-dot" aria-hidden="true" />
            {isAuthenticated ? `Signed in as ${currentUser}` : 'Logged Out'}
          </div>

          {isAuthenticated && (
            <button
              type="button"
              className="btn btn-outline-danger"
              onClick={handleLogout}
              id="logout-btn"
            >
              Logout
            </button>
          )}
        </div>
      </header>

      {logoutMessage && (
        <div className="alert alert-info banner-alert" role="status" data-testid="logout-message">
          {logoutMessage}
        </div>
      )}

      <main className="cards-grid">
        <Register onRegistered={handleRegistered} />
        <Login
          suggestedUsername={suggestedUsername}
          isAuthenticated={isAuthenticated}
          currentUser={currentUser}
          onLoginSuccess={handleLoginSuccess}
        />
        <Protected
          authVersion={authVersion}
          isAuthenticated={isAuthenticated}
          tokenPreview={formatTokenPreview(token)}
        />
      </main>

      <footer className="app-footer">
        <p>
          Note: Registered users are stored in an in-memory JavaScript array on the backend and reset when the server restarts.
        </p>
      </footer>
    </div>
  );
}

export default App;
