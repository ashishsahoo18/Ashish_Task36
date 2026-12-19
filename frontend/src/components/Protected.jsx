import { useEffect, useState } from 'react';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/+$/, '');

function Protected({ authVersion, isAuthenticated, tokenPreview }) {
  const [loading, setLoading] = useState(false);
  const [protectedData, setProtectedData] = useState(null);
  const [error, setError] = useState('');

  // Clear protected route content immediately on logout / auth reset
  useEffect(() => {
    if (!isAuthenticated) {
      setProtectedData(null);
      setError('');
    }
  }, [isAuthenticated, authVersion]);

  const handleAccessProtected = async () => {
    setError('');
    setProtectedData(null);
    setLoading(true);

    const token = localStorage.getItem('jwt_token');

    try {
      const headers = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(`${API_URL}/protected`, {
        method: 'GET',
        headers
      });

      const data = await response.json();

      if (!response.ok) {
        setError(
          `HTTP ${response.status}: ${data.message || 'Access denied. Valid JWT required.'}`
        );
        return;
      }

      setProtectedData(data);
    } catch (err) {
      setError('Unable to reach the protected endpoint. Please check the backend server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card card-wide" aria-labelledby="protected-heading">
      <div className="protected-header">
        <div>
          <span className="step-badge">Step 3</span>
          <h2 id="protected-heading">Protected Route Verification</h2>
          <p className="card-subtitle">
            Reads the JWT from <code>localStorage</code> and calls <code>GET /protected</code> with{' '}
            <code>Authorization: Bearer &lt;token&gt;</code>.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-accent"
          onClick={handleAccessProtected}
          disabled={loading}
          id="access-protected-btn"
        >
          {loading ? (
            <>
              <span className="spinner" aria-hidden="true" />
              Verifying JWT...
            </>
          ) : (
            'Access Protected Route'
          )}
        </button>
      </div>

      <div className="token-status-box">
        <span className="token-label">localStorage Token:</span>
        {tokenPreview ? (
          <code className="token-preview" data-testid="token-preview">
            {tokenPreview}
          </code>
        ) : (
          <span className="token-empty" data-testid="token-empty">
            No JWT found in localStorage
          </span>
        )}
      </div>

      {error && (
        <div className="alert alert-error" role="alert" data-testid="protected-error">
          {error}
        </div>
      )}

      {protectedData && (
        <div className="protected-result" role="status" data-testid="protected-success">
          <div className="protected-result-title">Protected Response Granted</div>
          <p className="protected-message">{protectedData.message}</p>
          <div className="protected-meta">
            <span>
              <strong>Authenticated User:</strong> {protectedData.user?.username}
            </span>
            <span>
              <strong>User ID:</strong> {protectedData.user?.id}
            </span>
            <span>
              <strong>Verified At:</strong>{' '}
              {protectedData.accessedAt
                ? new Date(protectedData.accessedAt).toLocaleTimeString()
                : 'Just now'}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}

export default Protected;
