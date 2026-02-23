import React, { useState } from 'react';
import { generarCertificadoPDF } from '../utils/pdfGenerator';
import './CertificadoForm.css';

const CertificadoForm = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    curso: '',
    descripcion: '',
    horas: '40',
    fecha: new Date().toISOString().split('T')[0],
    docente: 'Dr. Carlos Rodríguez',
    cofundador: 'Ana Martínez'
  });

  const [generando, setGenerando] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
  const [certificadoGenerado, setCertificadoGenerado] = useState(null);
  const [pdfBlob, setPdfBlob] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Evitar doble envío
    if (generando) return;
    
    setGenerando(true);
    setMensaje({ tipo: '', texto: '' });
    setCertificadoGenerado(null);
    setPdfBlob(null);
    
    // Validaciones
    if (!formData.nombre.trim()) {
      setMensaje({ 
        tipo: 'error', 
        texto: '❌ El nombre del participante es obligatorio' 
      });
      setGenerando(false);
      return;
    }

    if (!formData.curso.trim()) {
      setMensaje({ 
        tipo: 'error', 
        texto: '❌ El nombre del curso es obligatorio' 
      });
      setGenerando(false);
      return;
    }

    if (formData.horas <= 0 || formData.horas > 1000) {
      setMensaje({ 
        tipo: 'error', 
        texto: '❌ Las horas deben ser entre 1 y 1000' 
      });
      setGenerando(false);
      return;
    }

    // Generar ID único para el certificado
    const certificadoData = {
      ...formData,
      id: 'CERT-' + Date.now().toString() + '-' + Math.random().toString(36).substr(2, 8).toUpperCase()
    };

    try {
      console.log('📄 Generando certificado para:', certificadoData.nombre);
      console.log('📊 Datos completos:', certificadoData);
      
      // Generar el PDF pero sin descargar automáticamente
      const resultado = await generarCertificadoPDF(certificadoData, { autoDownload: false });
      
      setCertificadoGenerado(resultado);
      setPdfBlob(resultado.blob);
      
      setMensaje({ 
        tipo: 'exito', 
        texto: `✅ Certificado generado exitosamente para ${formData.nombre}` 
      });
      
    } catch (error) {
      console.error('❌ Error detallado:', error);
      setMensaje({ 
        tipo: 'error', 
        texto: `❌ Error al generar certificado: ${error.message || 'Intenta de nuevo'}` 
      });
    } finally {
      setGenerando(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDownload = (e) => {
    // Prevenir cualquier evento por defecto
    e.preventDefault();
    e.stopPropagation();
    
    if (pdfBlob && certificadoGenerado) {
      console.log('⬇️ Iniciando descarga manual:', certificadoGenerado.nombreArchivo);
      
      // Crear URL del blob y descargar
      const url = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = certificadoGenerado.nombreArchivo || 'certificado.pdf';
      link.style.display = 'none';
      
      document.body.appendChild(link);
      link.click();
      
      // Limpiar después de un pequeño retraso
      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }, 100);
      
      console.log('✅ PDF descargado manualmente:', certificadoGenerado.nombreArchivo);
    } else {
      console.warn('⚠️ No hay PDF disponible para descargar');
    }
  };

  const copiarAlPortapapeles = (texto) => {
    navigator.clipboard.writeText(texto);
    alert('✅ Link copiado al portapapeles');
  };

  return (
    <div className="admin-container">
      <div className="form-container modern-form">
        <div className="form-header">
          <div className="header-icon">📜</div>
          <h2>Generar Nuevo Certificado</h2>
          <p className="form-subtitle">Completa los datos del participante y el curso</p>
        </div>
        
        <form onSubmit={handleSubmit} className="certificado-form">
          <div className="form-grid">
            {/* Columna izquierda */}
            <div className="form-column">
              <div className="form-group">
                <label htmlFor="nombre">
                  <span className="label-icon">👤</span>
                  Nombre del participante <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  required
                  placeholder="Ej: Orlando Aldair Valencia Giraldo"
                  disabled={generando}
                  className="modern-input"
                />
                <small className="input-hint">Nombre completo del participante</small>
              </div>

              <div className="form-group">
                <label htmlFor="curso">
                  <span className="label-icon">📚</span>
                  Nombre del curso <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="curso"
                  name="curso"
                  value={formData.curso}
                  onChange={handleChange}
                  required
                  placeholder="Ej: Fundamentos QA"
                  disabled={generando}
                  className="modern-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="descripcion">
                  <span className="label-icon">📝</span>
                  Descripción del curso
                </label>
                <textarea
                  id="descripcion"
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={handleChange}
                  placeholder="Descripción detallada del contenido del curso"
                  disabled={generando}
                  className="modern-input textarea-input"
                  rows="3"
                />
                <small className="input-hint">
                  {formData.descripcion.length}/200 caracteres
                </small>
              </div>
            </div>

            {/* Columna derecha */}
            <div className="form-column">
              <div className="form-group">
                <label htmlFor="horas">
                  <span className="label-icon">⏱️</span>
                  Horas académicas <span className="required">*</span>
                </label>
                <div className="horas-input-group">
                  <input
                    type="number"
                    id="horas"
                    name="horas"
                    value={formData.horas}
                    onChange={handleChange}
                    required
                    min="1"
                    max="1000"
                    disabled={generando}
                    className="modern-input horas-input"
                  />
                  <span className="horas-label">horas</span>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="fecha">
                  <span className="label-icon">📅</span>
                  Fecha de finalización <span className="required">*</span>
                </label>
                <input
                  type="date"
                  id="fecha"
                  name="fecha"
                  value={formData.fecha}
                  onChange={handleChange}
                  required
                  disabled={generando}
                  className="modern-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="docente">
                  <span className="label-icon">👨‍🏫</span>
                  Nombre del docente
                </label>
                <input
                  type="text"
                  id="docente"
                  name="docente"
                  value={formData.docente}
                  onChange={handleChange}
                  placeholder="Dr. Carlos Rodríguez"
                  disabled={generando}
                  className="modern-input"
                />
                <small className="input-hint">Quién firma como docente</small>
              </div>

              <div className="form-group">
                <label htmlFor="cofundador">
                  <span className="label-icon">👩‍💼</span>
                  Nombre del cofundador
                </label>
                <input
                  type="text"
                  id="cofundador"
                  name="cofundador"
                  value={formData.cofundador}
                  onChange={handleChange}
                  placeholder="Ana Martínez"
                  disabled={generando}
                  className="modern-input"
                />
                <small className="input-hint">Quién firma como cofundador</small>
              </div>
            </div>
          </div>

          {/* Vista previa del contenido */}
          <div className="preview-section">
            <h3>Vista previa del certificado</h3>
            <div className="preview-card">
              <div className="preview-item">
                <span className="preview-label">Nombre:</span>
                <span className="preview-value">{formData.nombre || '—'}</span>
              </div>
              <div className="preview-item">
                <span className="preview-label">Curso:</span>
                <span className="preview-value">{formData.curso || '—'}</span>
              </div>
              <div className="preview-item">
                <span className="preview-label">Horas:</span>
                <span className="preview-value">{formData.horas} horas</span>
              </div>
              <div className="preview-item">
                <span className="preview-label">Descripción:</span>
                <span className="preview-value preview-description">
                  {formData.descripcion || '—'}
                </span>
              </div>
              <div className="preview-item">
                <span className="preview-label">Docente:</span>
                <span className="preview-value">{formData.docente}</span>
              </div>
              <div className="preview-item">
                <span className="preview-label">Cofundador:</span>
                <span className="preview-value">{formData.cofundador}</span>
              </div>
              <div className="preview-item">
                <span className="preview-label">Fecha:</span>
                <span className="preview-value">
                  {new Date(formData.fecha).toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              </div>
            </div>
          </div>
          
          {/* Mensaje de éxito/error */}
          {mensaje.texto && (
            <div className={`mensaje ${mensaje.tipo}`}>
              {mensaje.texto}
            </div>
          )}

          {/* Información del certificado generado */}
          {certificadoGenerado && (
            <div className="certificado-exito">
              <h4>📄 Certificado generado</h4>
              
              <p>
                <strong>📁 Archivo:</strong> {certificadoGenerado.nombreArchivo}
              </p>
              
              {certificadoGenerado.linkValidacion && (
                <div className="link-section">
                  <p><strong>🔗 Link de verificación:</strong></p>
                  <div className="link-container">
                    <a 
                      href={certificadoGenerado.linkValidacion} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="link-value"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {certificadoGenerado.linkValidacion}
                    </a>
                    <button 
                      className="copy-btn"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        copiarAlPortapapeles(certificadoGenerado.linkValidacion);
                      }}
                      title="Copiar link"
                    >
                      📋
                    </button>
                  </div>
                </div>
              )}
              
              <p><strong>📱 QR:</strong> Incluido en el PDF - Escanea para verificar</p>
              
              <div className="action-buttons">
                {pdfBlob && (
                  <button 
                    className="btn-download"
                    onClick={handleDownload}
                    type="button"
                  >
                    ⬇️ Descargar Certificado PDF
                  </button>
                )}
              </div>
            </div>
          )}
          
          <button 
            type="submit" 
            className="generar-btn"
            disabled={generando}
          >
            {generando ? (
              <>
                <span className="spinner-small"></span>
                Generando Certificado...
              </>
            ) : (
              <>
                <span className="btn-icon">🎯</span>
                Generar Certificado
              </>
            )}
          </button>
        </form>

        <div className="info-ayuda">
          <p>
            <span>ℹ️</span> 
            Los certificados se guardan en la carpeta <strong>Certificados/</strong> del proyecto
          </p>
          <p>
            <span>🔐</span>
            El PDF incluye un código QR funcional y link de verificación
          </p>
          <p>
            <span>⬇️</span>
            Después de generar, haz clic en "Descargar Certificado PDF" para guardarlo
          </p>
        </div>
      </div>
    </div>
  );
};

export default CertificadoForm;