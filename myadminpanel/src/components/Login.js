import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const Login = ({ onLogin }) => {
  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Debug: Log environment variables on component mount
    console.log('Environment Variables Check:', {
      adminEmail: process.env.REACT_APP_ADMIN_EMAIL,
      hasAdminEmail: !!process.env.REACT_APP_ADMIN_EMAIL,
      hasAdminPassword: !!process.env.REACT_APP_ADMIN_PASSWORD,
      allEnvVars: process.env
    });
  }, []);

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate inputs
    if (!credentials.email || !credentials.password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    try {
      // Get credentials from environment variables
      const adminEmail = process.env.REACT_APP_ADMIN_EMAIL;
      const adminPassword = process.env.REACT_APP_ADMIN_PASSWORD;

      console.log('Login Check:', {
        adminEmail,
        adminPassword: adminPassword ? '***' : undefined,
        hasEmail: !!adminEmail,
        hasPassword: !!adminPassword
      });

      // Check if environment variables are set
      if (!adminEmail || !adminPassword) {
        setError('Admin credentials not configured. Please restart your dev server after updating .env file.');
        setLoading(false);
        return;
      }

      // Trim whitespace from inputs
      const inputEmail = credentials.email.trim();
      const inputPassword = credentials.password.trim();

      if (inputEmail === adminEmail && inputPassword === adminPassword) {
        const user = {
          email: inputEmail,
          name: 'Admin User',
          role: 'admin',
        };
        
        // Store auth token and user info
        localStorage.setItem('authToken', 'demo-token-' + Date.now());
        localStorage.setItem('user', JSON.stringify(user));
        
        // Call parent onLogin callback
        if (onLogin) {
          onLogin(user);
        }
        
        // Navigate to dashboard
        navigate('/dashboard');
      } else {
        setError('Invalid email or password');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>🏠 Airbnb Admin</h1>
          <p>Sign in to manage your properties</p>
        </div>
        
        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={credentials.email}
              onChange={handleChange}
              placeholder="Enter your email"
              autoComplete="email"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={credentials.password}
              onChange={handleChange}
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={loading}
            />
          </div>

          <button 
            type="submit" 
            className="login-button"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
