import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import './CertificadoPreview.css';

const API_URL = import.meta.env.VITE_API_URL || '/.netlify/functions/certificados';

const CertificadoPreview = () => {
  const { idUnico } = useParams();
  const [certificado, setCertificado] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const buscarCertificado = async () => {
      try {
        setCargando(true);
        
        if (!idUnico) {
          setError('No se proporcionó un ID de certificado');
          return;
        }

        console.log('🔍 Buscando certificado con ID:', idUnico);
        
        // Intentar obtener datos del certificado (solo para validar que existe)
        const response = await fetch(`${API_URL}/certificado/${idUnico}`);
        
        if (response.ok) {
          const data = await response.json();
          console.log('📄 Datos recibidos:', data);
          setCertificado(data.certificado);
        } else {
          // Si no hay datos, al menos tenemos el ID
          setCertificado({ idUnico });
        }
        
      } catch (error) {
        console.error('❌ Error:', error);
        setError('No pudimos encontrar el certificado');
      } finally {
        setCargando(false);
      }
    };

    buscarCertificado();
  }, [idUnico]);

  if (cargando) {
    return (
      <div className="preview-container-dark">
        <div className="loading-screen-dark">
          <div className="spinner-dark"></div>
          <p>Cargando certificado...</p>
        </div>
      </div>
    );
  }

  if (error || !certificado) {
    return (
      <div className="preview-container-dark">
        <div className="error-screen-dark">
          <div className="error-icon">❌</div>
          <h2>Certificado No Encontrado</h2>
          <p>{error || 'El certificado no existe en nuestros registros'}</p>
          <p className="error-id-dark">ID: {idUnico}</p>
          
          <div className="cronobot-banner-dark">
            <a href="https://crono-bot.com" target="_blank" rel="noopener noreferrer">
              <span className="banner-icon">⚡</span>
              <span>Certificado emitido por <strong>CRONO BOT</strong></span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="preview-page-dark">
      {/* Banner superior */}
      <div className="cronobot-banner-dark sticky">
        <a href="https://crono-bot.com" target="_blank" rel="noopener noreferrer">
          <span className="banner-icon">⚡</span>
          <span>Certificado emitido por <strong>CRONO BOT</strong></span>
          <span className="banner-arrow">→</span>
        </a>
      </div>

      {/* Header minimalista */}
      <div className="preview-header-dark">
        <div className="brand-dark">
          <span className="brand-gray">crono-bot/</span>
          <span className="brand-green">certify</span>
        </div>
        <div className="header-badge-dark">
          <span className="badge-dot"></span>
          <span>Certificado Oficial</span>
        </div>
      </div>

      {/* Visor PDF - SOLO VISUALIZACIÓN, SIN DESCARGA */}
      <div className="pdf-viewer-full">
        <iframe
          src={`${API_URL}/pdf/${idUnico}#toolbar=0&navpanes=0&scrollbar=0`}
          title="Certificado PDF"
          width="100%"
          height="800px"
          style={{ 
            border: 'none',
            borderRadius: '12px',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.5)'
          }}
        />
      </div>

      {/* Footer */}
      <div className="cronobot-footer-dark">
        <div className="footer-content-dark">
          <a href="https://crono-bot.com" target="_blank" rel="noopener noreferrer" className="footer-link-dark">
            <span>Visítanos en </span>
            <strong>CRONO BOT</strong>
            <span className="link-arrow">↗</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default CertificadoPreview;