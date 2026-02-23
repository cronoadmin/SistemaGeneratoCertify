const fs = require('fs');
const path = require('path');
const { getStore } = require('@netlify/blobs');

// Configuración
const ALLOWED_ORIGINS = [
  'https://tusitio.netlify.app', // Cambia por tu dominio real
  'http://localhost:5173',
  'http://localhost:8888'
];

// Helper para CORS
const getCorsHeaders = (origin) => {
  if (ALLOWED_ORIGINS.includes(origin)) {
    return {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
    };
  }
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
  };
};

// Helper para respuestas
const createResponse = (statusCode, body, origin) => ({
  statusCode,
  headers: getCorsHeaders(origin),
  body: JSON.stringify(body)
});

// Manejar OPTIONS (preflight)
const handleOptions = (origin) => ({
  statusCode: 200,
  headers: getCorsHeaders(origin),
  body: ''
});

// Guardar certificado
const guardarCertificado = async (event, origin) => {
  try {
    const { pdfBase64, nombreArchivo, idUnico, datosCertificado } = JSON.parse(event.body);

    if (!pdfBase64 || !nombreArchivo) {
      return createResponse(400, { error: 'Faltan datos' }, origin);
    }

    // Usar Netlify Blobs para almacenar PDFs
    const store = getStore('certificados');
    const pdfBuffer = Buffer.from(pdfBase64, 'base64');
    
    await store.set(nombreArchivo, pdfBuffer, {
      metadata: {
        contentType: 'application/pdf',
        idUnico: idUnico || ''
      }
    });

    console.log('✅ PDF guardado en Netlify Blobs:', nombreArchivo);

    // Guardar metadatos
    const metadataStore = getStore('metadata');
    let metadata = [];
    
    try {
      const existingMetadata = await metadataStore.get('certificados.json', { type: 'json' });
      metadata = existingMetadata || [];
    } catch (e) {
      console.log('No hay metadata existente, creando nueva');
      metadata = [];
    }

    const nuevoCertificado = {
      idUnico: idUnico || nombreArchivo.replace('.pdf', ''),
      nombreArchivo: nombreArchivo,
      nombre: datosCertificado?.nombre || 'Desconocido',
      curso: datosCertificado?.curso || 'Curso',
      fecha: datosCertificado?.fecha || new Date().toISOString().split('T')[0],
      horas: datosCertificado?.horas || '40',
      docente: datosCertificado?.docente || 'Dr. Carlos Rodríguez',
      cofundador: datosCertificado?.cofundador || 'Ana Martínez',
      descripcion: datosCertificado?.descripcion || '',
      timestamp: Date.now()
    };

    metadata.push(nuevoCertificado);
    await metadataStore.set('certificados.json', JSON.stringify(metadata, null, 2));

    return createResponse(200, {
      success: true,
      idUnico: nuevoCertificado.idUnico,
      mensaje: 'Certificado guardado exitosamente',
      link: `/cert/${nuevoCertificado.idUnico}`
    }, origin);

  } catch (error) {
    console.error('❌ Error guardando certificado:', error);
    return createResponse(500, { error: error.message }, origin);
  }
};

// Obtener certificado por ID
const obtenerCertificado = async (event, origin) => {
  try {
    const idUnico = event.path.split('/').pop(); // /api/certificado/:idUnico
    
    const metadataStore = getStore('metadata');
    let metadata = [];
    
    try {
      metadata = await metadataStore.get('certificados.json', { type: 'json' }) || [];
    } catch (e) {
      console.log('Error leyendo metadata:', e);
    }
    
    const certificado = metadata.find(c => c.idUnico === idUnico);
    
    if (!certificado) {
      return createResponse(404, { 
        error: 'Certificado no encontrado',
        id: idUnico 
      }, origin);
    }

    return createResponse(200, { certificado }, origin);

  } catch (error) {
    console.error('❌ Error obteniendo certificado:', error);
    return createResponse(500, { error: error.message }, origin);
  }
};

// Obtener PDF por ID
const obtenerPDF = async (event, origin) => {
  try {
    const idUnico = event.path.split('/').pop();
    
    const store = getStore('certificados');
    const metadataStore = getStore('metadata');
    
    let metadata = [];
    try {
      metadata = await metadataStore.get('certificados.json', { type: 'json' }) || [];
    } catch (e) {
      console.log('Error leyendo metadata:', e);
    }
    
    const certificado = metadata.find(c => c.idUnico === idUnico);
    
    if (!certificado) {
      return createResponse(404, { error: 'PDF no encontrado' }, origin);
    }

    const pdfData = await store.get(certificado.nombreArchivo, { type: 'arrayBuffer' });

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${certificado.nombreArchivo}"`,
        ...getCorsHeaders(origin)
      },
      body: Buffer.from(pdfData).toString('base64'),
      isBase64Encoded: true
    };

  } catch (error) {
    console.error('❌ Error obteniendo PDF:', error);
    return createResponse(500, { error: error.message }, origin);
  }
};

// Listar certificados
const listarCertificados = async (origin) => {
  try {
    const metadataStore = getStore('metadata');
    let metadata = [];
    
    try {
      metadata = await metadataStore.get('certificados.json', { type: 'json' }) || [];
    } catch (e) {
      console.log('Error leyendo metadata:', e);
    }
    
    const certificados = metadata.sort((a, b) => b.timestamp - a.timestamp);
    
    return createResponse(200, {
      total: certificados.length,
      certificados: certificados
    }, origin);

  } catch (error) {
    console.error('❌ Error listando certificados:', error);
    return createResponse(500, { error: error.message }, origin);
  }
};

// Health check
const healthCheck = async (origin) => {
  return createResponse(200, {
    status: 'ok',
    message: 'API de certificados funcionando',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  }, origin);
};

// Handler principal
exports.handler = async (event, context) => {
  const origin = event.headers.origin || '';
  const path = event.path;
  const method = event.httpMethod;

  console.log(`📡 ${method} ${path}`);

  // Manejar preflight CORS
  if (method === 'OPTIONS') {
    return handleOptions(origin);
  }

  // Rutas
  if (path.includes('/api/guardar-certificado') && method === 'POST') {
    return await guardarCertificado(event, origin);
  }
  
  if (path.includes('/api/certificado/') && method === 'GET') {
    return await obtenerCertificado(event, origin);
  }
  
  if (path.includes('/api/pdf/') && method === 'GET') {
    return await obtenerPDF(event, origin);
  }
  
  if (path.includes('/api/certificados') && method === 'GET') {
    return await listarCertificados(origin);
  }

  if (path.includes('/api/health') && method === 'GET') {
    return await healthCheck(origin);
  }

  return createResponse(404, { error: 'Ruta no encontrada' }, origin);
};