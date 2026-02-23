import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import html2canvas from 'html2canvas';

// Configuración
const DOMINIO_WEB = 'http://crono-bot.com';
const API_URL = import.meta.env.VITE_API_URL || '/.netlify/functions/certificados';

// Logo de la empresa
const LOGO_EMPRESA = '/src/assets/LogoCrono.jpg'; // Ruta al archivo JPG

// Función para generar ID único del certificado
const generarIdUnico = (nombre, curso) => {
  const nombreLimpio = nombre.toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .substring(0, 8);
  
  const cursoLimpio = curso.toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .substring(0, 8);
  
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 6);
  
  return `${nombreLimpio}-${cursoLimpio}-${timestamp}-${random}`;
};

// Función para generar el HTML del certificado con logos pequeños en toda la hoja
const generarHTMLCertificado = (datos, qrImage, linkValidacion, idUnico) => {
  const {
    nombre = 'Orlando',
    curso = 'Fundamentos QA',
    descripcion = '',
    horas = '40',
    fecha = '2026-02-22',
    docente = 'Dr. Carlos Rodríguez',
    cofundador = 'Ana Martínez'
  } = datos;

  // Formatear fecha
  let fechaFormateada = fecha;
  try {
    fechaFormateada = new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch (e) {
    fechaFormateada = fecha;
  }

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
          font-family: 'Inter', Arial, Helvetica, sans-serif; 
          background: white; 
          display: flex; 
          justify-content: center; 
          align-items: center; 
          min-height: 100vh; 
          margin: 0; 
          padding: 0;
        }
        .certificado {
          width: 297mm;
          height: 210mm;
          position: relative;
          background: white;
          overflow: hidden;
          box-shadow: 0 10px 30px rgba(0,0,0,0.05);
        }
        
        /* ===== MARCAS DE AGUA CON LOGOS PEQUEÑOS EN TODA LA HOJA ===== */
        /* Patrón de fondo con logos pequeños */
        .marca-agua-patron {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: url('${LOGO_EMPRESA}');
          background-repeat: repeat;
          background-size: 60px 60px; /* Tamaño pequeño del logo */
          opacity: 0.06; /* Muy sutil */
          z-index: 1;
          pointer-events: none;
          filter: grayscale(100%);
        }
        
        /* Logos individuales dispersos */
        .logo-dispero {
          position: absolute;
          z-index: 2;
          opacity: 0.08;
          pointer-events: none;
          filter: grayscale(100%);
        }
        
        .logo-dispero-1 {
          top: 10%;
          left: 5%;
          width: 40px;
          transform: rotate(-10deg);
        }

        /* Fondo decorativo */
        .fondo-lineas {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: 
            linear-gradient(45deg, #e8f5e9 1px, transparent 1px),
            linear-gradient(-45deg, #e8f5e9 1px, transparent 1px);
          background-size: 30px 30px;
          opacity: 0.2;
          pointer-events: none;
          z-index: 3;
        }
        
        .fondo-puntos {
          position: absolute;
          bottom: 30px;
          right: 30px;
          width: 150px;
          height: 150px;
          background-image: radial-gradient(#e8f5e9 2px, transparent 2px);
          background-size: 20px 20px;
          opacity: 0.15;
          pointer-events: none;
          z-index: 3;
        }
        
        /* Contenido principal */
        .contenido {
          position: relative;
          z-index: 10;
          padding: 25px 35px;
          height: 100%;
          display: flex;
          flex-direction: column;
        }
        
        /* Header con logo de la empresa */
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }
        
        .logo-container {
          display: flex;
          align-items: center;
        }
        
        .logo-empresa {
          width: 100px;
          height: auto;
          object-fit: contain;
        }
        
        .badge {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #e8f5e9;
          padding: 6px 15px;
          border-radius: 30px;
          border: 1px solid #00c853;
        }
        
        .badge-dot {
          width: 8px;
          height: 8px;
          background: #00c853;
          border-radius: 50%;
          animation: pulse 1.5s infinite;
        }
        
        .badge span {
          color: #00a844;
          font-weight: 600;
          font-size: 12px;
        }
        
        /* Título */
        .titulo {
          font-size: 48px;
          color: #2c3e50;
          text-align: center;
          margin: 5px 0 5px;
          font-weight: 800;
          letter-spacing: 4px;
        }
        
        .titulo-linea {
          width: 120px;
          height: 3px;
          background: linear-gradient(90deg, transparent, #00c853, transparent);
          margin: 0 auto 15px;
        }
        
        /* Cuerpo */
        .cuerpo {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          max-width: 800px;
          margin: 0 auto;
          width: 100%;
          padding: 0 20px;
        }
        
        .campo {
          margin-bottom: 20px;
          text-align: center;
        }
        
        .etiqueta {
          display: block;
          font-size: 12px;
          color: #95a5a6;
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-bottom: 6px;
        }
        
        .valor {
          display: block;
          font-size: 28px;
          font-weight: 700;
          line-height: 1.2;
        }
        
        .valor.nombre {
          color: #00a844;
        }
        
        .valor.curso {
          font-size: 22px;
          color: #2c3e50;
        }
        
        /* Descripción */
        .descripcion {
          font-size: 13px;
          color: #7f8c8d;
          font-style: italic;
          text-align: center;
          margin: 15px 0 20px;
          padding: 15px 25px;
          background: #e8f5e9;
          border-radius: 40px;
          border-left: 4px solid #00c853;
          max-width: 100%;
          word-wrap: break-word;
        }
        
        /* ===== HORAS MÁS PEQUEÑAS ===== */
        .horas-detalle {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin: 20px 0 15px;
          padding: 8px 20px;
          background: linear-gradient(135deg, #f8f9fa, #e9ecef);
          border-radius: 40px;
          width: fit-content;
          margin-left: auto;
          margin-right: auto;
        }
        
        .horas-icono {
          font-size: 16px;
          color: #00c853;
        }
        
        .horas-info {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }
        
        .horas-cantidad {
          font-size: 16px;
          font-weight: 700;
          color: #00a844;
          line-height: 1.2;
        }
        
        .horas-descripcion {
          font-size: 9px;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.8px;
        }
        
        .horas-detalle-texto {
          font-size: 10px;
          color: #475569;
          font-weight: 500;
          border-left: 2px solid #00c853;
          padding-left: 12px;
        }
        
        /* ===== FIRMAS ===== */
        .firmas-container {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 40px;
          margin: 25px 0 15px;
          padding: 15px;
          background: #f8fafc;
          border-radius: 50px;
        }
        
        .firma-item {
          text-align: center;
          min-width: 140px;
        }
        
        .firma-linea {
          width: 130px;
          height: 2px;
          background: linear-gradient(90deg, transparent, #bdc3c7, transparent);
          margin: 0 auto 6px;
        }
        
        .firma-nombre {
          display: block;
          font-size: 12px;
          font-weight: 600;
          color: #2c3e50;
          margin-bottom: 3px;
        }
        
        .firma-rol {
          display: block;
          font-size: 10px;
          color: #95a5a6;
        }
        
        .firma-divisor {
          width: 1px;
          height: 40px;
          background: linear-gradient(to bottom, transparent, #bdc3c7, transparent);
        }
        
        /* Link */
        .link {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #f0f7ff;
          padding: 6px 14px;
          border-radius: 30px;
          margin: 5px 0 10px;
          border: 1px solid #d0e0ff;
          width: fit-content;
          margin-left: auto;
          margin-right: auto;
        }
        
        .link-icon {
          font-size: 12px;
        }
        
        .link-texto {
          font-size: 9px;
          color: #2563eb;
          font-family: monospace;
          font-weight: 600;
          max-width: 350px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        
        /* ===== QR EN ESQUINA IZQUIERDA ===== */
        .qr-esquina {
          position: absolute;
          bottom: 25px;
          left: 30px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          z-index: 20;
        }
        
        .qr-imagen {
          width: 80px;
          height: 80px;
          border-radius: 10px;
          display: block;
          border: 2px solid #00c853;
          box-shadow: 0 4px 8px rgba(0,200,0,0.15);
        }
        
        .qr-texto {
          font-size: 9px;
          font-weight: 600;
          color: #00a844;
          background: #e8f5e9;
          padding: 3px 10px;
          border-radius: 16px;
          letter-spacing: 0.8px;
        }
        
        /* ===== FECHA MÁS PEQUEÑA EN ESQUINA DERECHA ===== */
        .fecha-esquina {
          position: absolute;
          bottom: 25px;
          right: 30px;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 6px;
          z-index: 20;
        }
        
        .fecha-emision {
          text-align: right;
        }
        
        .fecha-label {
          font-size: 7px;
          color: #95a5a6;
          text-transform: uppercase;
          letter-spacing: 0.8px;
        }
        
        .fecha-valor {
          font-size: 10px;
          font-weight: 600;
          color: #2c3e50;
          background: #f1f5f9;
          padding: 3px 10px;
          border-radius: 16px;
        }
        
        .id-certificado {
          font-family: monospace;
          font-size: 8px;
          color: #94a3b8;
          background: #f8fafc;
          padding: 3px 10px;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.1); }
        }
      </style>
    </head>
    <body>
      <div class="certificado" id="certificado-pdf">
        <!-- PATRÓN DE FONDO CON LOGOS PEQUEÑOS REPETIDOS EN TODA LA HOJA -->
        <div class="marca-agua-patron"></div>
        <div class="marca-agua-patron-2"></div>
        
        <div class="fondo-lineas"></div>
        <div class="fondo-puntos"></div>
        
        <!-- QR en esquina inferior izquierda -->
        <div class="qr-esquina">
          <img src="${qrImage}" class="qr-imagen" alt="QR Code" />
          <span class="qr-texto">ESCANEAR</span>
        </div>
        
        <!-- Fecha e ID en esquina inferior derecha -->
        <div class="fecha-esquina">
          <div class="fecha-emision">
            <div class="fecha-label">CERTIFICADO EMITIDO</div>
            <div class="fecha-valor">${fechaFormateada}</div>
          </div>
          <div class="id-certificado">ID: ${idUnico}</div>
        </div>
        
        <div class="contenido">
          <!-- Header con LOGO DE LA EMPRESA -->
          <div class="header">
            <div class="logo-container">
              <img src="${LOGO_EMPRESA}" class="logo-empresa" alt="CRONO BOT" />
            </div>
            <div class="badge">
              <div class="badge-dot"></div>
              <span>Original</span>
            </div>
          </div>
          
          <!-- Título -->
          <h1 class="titulo">CERTIFICADO</h1>
          <div class="titulo-linea"></div>
          
          <!-- Cuerpo -->
          <div class="cuerpo">
            <!-- Otorgado a -->
            <div class="campo">
              <span class="etiqueta">OTORGADO A</span>
              <span class="valor nombre">${nombre}</span>
            </div>
            
            <!-- Curso -->
            <div class="campo">
              <span class="etiqueta">POR HABER COMPLETADO EL CURSO DE</span>
              <span class="valor curso">${curso}</span>
            </div>
            
            <!-- Descripción -->
            ${descripcion ? `<div class="descripcion">"${descripcion}"</div>` : ''}
            
            <!-- Horas con detalle -->
            <div class="horas-detalle">
              <div class="horas-icono">⏱️</div>
              <div class="horas-info">
                <span class="horas-cantidad">${horas} HORAS</span>
                <span class="horas-descripcion">ACADÉMICAS DICTADAS</span>
              </div>
              <div class="horas-detalle-texto">
                ${horas} horas de formación intensiva<br />
                con evaluación práctica y teórica
              </div>
            </div>
            
            <!-- Firmas -->
            <div class="firmas-container">
              <div class="firma-item">
                <img src="${LOGO_EMPRESA}" class="logo-empresa" alt="CRONO BOT" />
                <div class="firma-linea"></div>
                <span class="firma-nombre">${docente}</span>
                <span class="firma-rol">Docente</span>
              </div>
              
              <div class="firma-divisor"></div>
              
              <div class="firma-item">
                <img src="${LOGO_EMPRESA}" class="logo-empresa" alt="CRONO BOT" />
                <div class="firma-linea"></div>
                <span class="firma-nombre">${cofundador}</span>
                <span class="firma-rol">Cofundadora</span>
              </div>
            </div>
            
            <!-- Link de validación -->
            <div class="link">
              <span class="link-icon">🔗</span>
              <span class="link-texto">${linkValidacion}</span>
            </div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
};

export const generarCertificadoPDF = async (datosCertificado, options = { autoDownload: true }) => {
  let contenedor = null;
  
  try {
    if (!datosCertificado) {
      throw new Error('No se recibieron datos del certificado');
    }

    const idUnico = generarIdUnico(datosCertificado.nombre, datosCertificado.curso);
    
    console.log('📄 Generando certificado con ID:', idUnico);
    console.log('📄 Para:', datosCertificado.nombre);

    const qrUrl = `http://localhost:5173/cert/${idUnico}`;
    
    const qrImage = await QRCode.toDataURL(qrUrl, {
      width: 250,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    const linkValidacion = `http://localhost:5173/cert/${idUnico}`;

    const htmlString = generarHTMLCertificado(datosCertificado, qrImage, linkValidacion, idUnico);

    contenedor = document.createElement('div');
    contenedor.style.position = 'absolute';
    contenedor.style.left = '-9999px';
    contenedor.style.top = '-9999px';
    contenedor.style.width = '297mm';
    contenedor.style.height = '210mm';
    contenedor.style.overflow = 'hidden';
    contenedor.style.backgroundColor = '#ffffff';
    contenedor.innerHTML = htmlString;
    
    document.body.appendChild(contenedor);

    await new Promise(resolve => setTimeout(resolve, 1000));

    const elemento = document.getElementById('certificado-pdf');
    if (!elemento) {
      throw new Error('No se encontró el elemento del certificado');
    }

    const canvas = await html2canvas(elemento, {
      scale: 2,
      backgroundColor: '#ffffff',
      logging: false,
      allowTaint: true,
      useCORS: true,
      windowWidth: 1123,
      windowHeight: 794
    });

    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    const imgData = canvas.toDataURL('image/png');
    doc.addImage(imgData, 'PNG', 0, 0, 297, 210);

    if (contenedor && contenedor.parentNode) {
      document.body.removeChild(contenedor);
    }

    const nombreArchivo = `${idUnico}.pdf`;

    try {
      const pdfBase64 = doc.output('datauristring').split(',')[1];
      
      await fetch(`${API_URL}/guardar-certificado`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          pdfBase64, 
          nombreArchivo,
          idUnico,
          datosCertificado: {
            ...datosCertificado,
            id: idUnico
          }
        })
      });
      console.log('✅ Certificado guardado en servidor');
    } catch (serverError) {
      console.log('⚠️ No se pudo guardar en servidor');
    }

    if (options.autoDownload) {
      doc.save(nombreArchivo);
      console.log('✅ PDF descargado:', nombreArchivo);
    }

    return {
      archivo: `Certificados/${nombreArchivo}`,
      nombreArchivo: nombreArchivo,
      linkValidacion: linkValidacion,
      idUnico: idUnico,
      blob: doc.output('blob')
    };

  } catch (error) {
    console.error('❌ Error en pdfGenerator:', error);
    
    if (contenedor && contenedor.parentNode) {
      document.body.removeChild(contenedor);
    }
    
    throw new Error('Error al generar el certificado: ' + error.message);
  }
};