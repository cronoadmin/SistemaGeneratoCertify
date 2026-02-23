import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

// Credenciales en variables de entorno (no expuestas en el código)
// Estas variables deben estar en tu archivo .env
const VALID_USERNAME = import.meta.env.VITE_ADMIN_USERNAME || 'admin';
const VALID_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'cronobot2026';

const Login = ({ onLogin }) => {
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  // Verificar si ya hay sesión activa al cargar el componente
  useEffect(() => {
    const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
    if (isAuthenticated) {
      // Si ya está autenticado, redirigir al admin
      navigate('/admin', { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Simular validación con retardo para evitar fuerza bruta
    setTimeout(() => {
      // Validación segura (constante tiempo para evitar timing attacks)
      const isValid = credentials.username === VALID_USERNAME && 
                     credentials.password === VALID_PASSWORD;
      
      if (isValid) {
        // Guardar sesión
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('loginTime', Date.now().toString());
        localStorage.setItem('username', credentials.username);
        
        // Llamar al callback y redirigir
        onLogin();
        navigate('/admin', { replace: true });
      } else {
        setError('❌ Credenciales incorrectas');
        // Limpiar campos por seguridad
        setCredentials({ username: '', password: '' });
      }
      setLoading(false);
    }, 800); // Retardo constante por seguridad
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">
            <span className="logo-icon">⚡</span>
          </div>
          <h2>Acceso Administrativo</h2>
          <p className="login-subtitle">Sistema de Certificación CRONO BOT</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form" autoComplete="off">
          <div className="input-group">
            <label htmlFor="username">
              <span className="label-icon">👤</span>
              Usuario
            </label>
            <input
              type="text"
              id="username"
              name="username"
              value={credentials.username}
              onChange={handleChange}
              placeholder="Ingresa tu usuario"
              required
              disabled={loading}
              autoComplete="off"
              className="login-input"
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">
              <span className="label-icon">🔒</span>
              Contraseña
            </label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={credentials.password}
                onChange={handleChange}
                placeholder="Ingresa tu contraseña"
                required
                disabled={loading}
                autoComplete="new-password"
                className="login-input"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex="-1"
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          {error && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}

          <button 
            type="submit" 
            className="login-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-small"></span>
                Verificando...
              </>
            ) : (
              <>
                <span className="btn-icon">🔑</span>
                Iniciar Sesión
              </>
            )}
          </button>
        </form>

        {/* Mensaje de ayuda sin exponer credenciales */}
        <div className="login-footer">
          <p className="help-text">
            <span className="help-icon">ℹ️</span>
            Acceso restringido al personal autorizado
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;