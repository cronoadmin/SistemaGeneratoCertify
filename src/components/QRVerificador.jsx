import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

const QRVerificador = () => {
  const [searchParams] = useSearchParams();
  const [datosCertificado, setDatosCertificado] = useState(null);
  const [verificando, setVerificando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const qrData = searchParams.get('data');
    
    if (qrData) {
      try {
        // Decodificar los datos del certificado
        const datos = JSON.parse(decodeURIComponent(qrData));
        setDatosCertificado(datos);
        setError(null);
      } catch (error) {
        setError('El código QR no es válido');
        setDatosCertificado(null);
      }
    } else {
      setError('No se encontraron datos del certificado');
    }
    
    setVerificando(false);
  }, [searchParams]);

  if (verificando) {
    return (
      <div className="verificador-page">
        <div className="verificador-container">
          <div className="verificando">
            <div className="spinner"></div>
            <p>Verificando certificado...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="verificador-page">
        <div className="verificador-container">
          <div className="certificado-invalido">
            <div className="error-icon">❌</div>
            <h3>Certificado No Válido</h3>
            <p>{error}</p>
            <div className="ayuda-box">
              <h4>¿Necesitas ayuda?</h4>
              <p>Si crees que esto es un error, contacta al administrador del sistema.</p>
              <button 
                className="volver-btn"
                onClick={() => window.location.href = '/'}
              >
                Volver al Inicio
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="verificador-page">
      <div className="verificador-container">
        <div className="certificado-preview">
          {/* Header del certificado */}
          <div className="preview-header">
            <h1>🎓 CRONO<span className="green-text">CERTIFY</span></h1>
            <div className="verification-badge">
              <span>✅ CERTIFICADO VÁLIDO</span>
            </div>
          </div>

          {/* Visualización del certificado */}
          <div className="certificado-visual">
            <div className="certificado-contenido">
              <h2 className="certificado-titulo">CERTIFICADO</h2>
              
              <div className="certificado-cuerpo">
                <p className="certificado-label">Otorgado a:</p>
                <p className="certificado-nombre">{datosCertificado.nombre}</p>
                
                <p className="certificado-label">Por haber completado:</p>
                <p className="certificado-curso">{datosCertificado.curso}</p>
                
                <p className="certificado-fecha">
                  Fecha: {new Date(datosCertificado.fecha).toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>

              {/* Sello de autenticidad */}
              <div className="certificado-sello">
                <div className="sello">
                  <span>🔒</span>
                  <span>VERIFICADO</span>
                </div>
                <p className="certificado-id">ID: {datosCertificado.id}</p>
              </div>
            </div>
          </div>

          {/* Información adicional */}
          <div className="preview-footer">
            <div className="info-adicional">
              <div className="info-item">
                <span className="info-icon">📅</span>
                <span>Fecha de emisión: {datosCertificado.fecha}</span>
              </div>
              <div className="info-item">
                <span className="info-icon">🔐</span>
                <span>Certificado digital verificable</span>
              </div>
            </div>

            {/* Nota de solo visualización */}
            <div className="visualizacion-nota">
              <p>
                ⚠️ Este certificado es solo para visualización. 
                Para obtener una copia física o digital, contacta al área administrativa.
              </p>
            </div>

            {/* Botones de acción limitados */}
            <div className="acciones-preview">
              <button 
                className="btn-volver"
                onClick={() => window.location.href = '/'}
              >
                ← Volver al Inicio
              </button>
              <button 
                className="btn-reportar"
                onClick={() => {
                  alert('Para reportar un problema, contacta a: admin@cronobot.com');
                }}
              >
                📧 Reportar Problema
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRVerificador;