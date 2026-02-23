import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import CertificadoForm from './components/CertificadoForm';
import CertificadoPreview from './components/CertificadoPreview';
import Login from './components/Login';
import './App.css';

// Componente para proteger rutas administrativas
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const location = useLocation();
  
  if (!isAuthenticated) {
    // Guardar la ruta que intentó acceder para redirigir después del login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  return children;
};

// Componente Layout que decide si mostrar menú y footer
const Layout = ({ children }) => {
  const location = useLocation();
  
  // Verificar si estamos en una ruta de certificado o login
  const isCertRoute = location.pathname.startsWith('/cert/') || 
                      location.pathname.startsWith('/validar/');
  const isLoginRoute = location.pathname === '/login';
  
  // No mostrar nada en rutas de certificado
  if (isCertRoute) {
    return <>{children}</>;
  }
  
  return (
    <div className="App">
      {/* Mostrar menú solo si NO estamos en login ni en certificado */}
      {!isLoginRoute && (
        <nav className="navbar">
          <div className="nav-brand">
            <Link to="/" className="brand-link">
              <h1>⚡ CRONO<span className="green-text">CERTIFY</span></h1>
            </Link>
          </div>
          
          <div className="nav-links">
            <a 
              href="https://crono-bot.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="nav-link empresa-link"
            >
              <span className="link-icon">🌐</span>
              crono-bot.com
            </a>
            
            {/* Botón de logout si está autenticado */}
            {localStorage.getItem('isAuthenticated') === 'true' && (
              <button 
                onClick={() => {
                  localStorage.removeItem('isAuthenticated');
                  localStorage.removeItem('loginTime');
                  localStorage.removeItem('username');
                  window.location.href = '/';
                }} 
                className="logout-btn"
              >
                <span>🔒</span> Cerrar Sesión
              </button>
            )}
          </div>
        </nav>
      )}
      
      {/* Contenido principal */}
      <main className={isCertRoute ? 'cert-route' : ''}>
        {children}
      </main>
      
      {/* Mostrar footer solo si no es login ni certificado */}
      {!isLoginRoute && !isCertRoute && (
        <footer className="app-footer">
          <div className="footer-content">
            <div className="footer-seal">
              <span className="seal-icon">⚡</span>
              <span className="seal-text">Certificado emitido por CRONO BOT</span>
            </div>
            <p className="footer-copy">
              © {new Date().getFullYear()} CRONO BOT - Certificados digitales verificables
            </p>
          </div>
        </footer>
      )}
    </div>
  );
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Verificar autenticación al cargar
    const auth = localStorage.getItem('isAuthenticated') === 'true';
    setIsAuthenticated(auth);
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          
          {/* Panel Admin - Protegido */}
          <Route path="/admin" element={
            <ProtectedRoute>
              <CertificadoForm />
            </ProtectedRoute>
          } />
          
          {/* Rutas de certificado - públicas */}
          <Route path="/cert/:idUnico" element={<CertificadoPreview />} />
          <Route path="/validar/:idUnico" element={<CertificadoPreview />} />
          
          {/* Redirección si no hay match */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

// Componente Home
const Home = () => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  
  return (
    <div className="home-page">
      <div className="hero-section">
        <h1 className="hero-title">
          <span className="brand-gray">crono-bot/</span>
          <span className="brand-green">certify</span>
        </h1>
        <p className="hero-subtitle">
          Sistema de certificación digital con verificación en línea
        </p>
        
        {!isAuthenticated ? (
          <Link to="/login" className="cta-button">
            Acceder al Panel Admin
          </Link>
        ) : (
          <Link to="/admin" className="cta-button">
            Ir al Panel Admin
          </Link>
        )}
      </div>

      <div className="features-grid">
        <div className="feature-card">
          <div className="feature-icon">🔐</div>
          <h3>Seguridad</h3>
          <p>Cada certificado tiene un ID único y código QR</p>
        </div>
        
        <div className="feature-card">
          <div className="feature-icon">⚡</div>
          <h3>Verificación</h3>
          <p>Valida certificados en línea con el link o QR</p>
        </div>
        
        <div className="feature-card">
          <div className="feature-icon">📱</div>
          <h3>Acceso</h3>
          <p>Escanea el QR desde cualquier dispositivo</p>
        </div>
      </div>
    </div>
  );
};

export default App;