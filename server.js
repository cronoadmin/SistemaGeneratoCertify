import express from 'express';
import fs from 'fs';
import path from 'path';
import cors from 'cors';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// Configuración CORS para el frontend
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));

app.use(express.json({ limit: '50mb' }));

const certificadosDir = path.join(__dirname, 'Certificados');
console.log('📁 Ruta de certificados:', certificadosDir);

// Asegurar que la carpeta existe
if (!fs.existsSync(certificadosDir)) {
  fs.mkdirSync(certificadosDir, { recursive: true });
  console.log('📁 Carpeta Certificados creada');
}

// ===== ENDPOINT PRINCIPAL: Redirigir al frontend =====
app.get('/cert/:idUnico', (req, res) => {
  const { idUnico } = req.params;
  console.log('🔄 Redirigiendo certificado:', idUnico);
  
  // Redirigir al frontend con el ID
  const frontendUrl = `http://localhost:5173/cert/${idUnico}`;
  console.log('👉 Redirigiendo a:', frontendUrl);
  
  res.redirect(302, frontendUrl);
});

// ===== API: Obtener datos del certificado =====
app.get('/api/certificado/:idUnico', (req, res) => {
  try {
    const { idUnico } = req.params;
    console.log('🔍 Buscando datos del certificado:', idUnico);
    
    if (!fs.existsSync(certificadosDir)) {
      return res.status(404).json({ error: 'Carpeta no encontrada' });
    }
    
    // Buscar el archivo PDF
    const files = fs.readdirSync(certificadosDir);
    const pdfEncontrado = files.find(f => f.includes(idUnico) && f.endsWith('.pdf'));
    
    if (!pdfEncontrado) {
      console.log('❌ PDF no encontrado para ID:', idUnico);
      console.log('📄 PDFs disponibles:', files.filter(f => f.endsWith('.pdf')));
      
      return res.status(404).json({ 
        error: 'Certificado no encontrado',
        id: idUnico,
        disponibles: files.filter(f => f.endsWith('.pdf'))
      });
    }
    
    console.log('✅ PDF encontrado:', pdfEncontrado);
    
    // Extraer información del nombre del archivo
    const nombreSinExt = pdfEncontrado.replace('.pdf', '');
    const partes = nombreSinExt.split('-');
    
    // Construir nombre y curso desde las partes
    let nombre = partes[0] || 'Usuario';
    let curso = partes.slice(1, -3).join('-') || 'Curso';
    
    // Capitalizar primera letra
    nombre = nombre.charAt(0).toUpperCase() + nombre.slice(1);
    curso = curso.split('-').map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
    
    // Devolver los datos del certificado
    res.json({
      success: true,
      certificado: {
        idUnico: idUnico,
        nombreArchivo: pdfEncontrado,
        nombre: nombre,
        curso: curso,
        fecha: new Date().toISOString().split('T')[0],
        horas: '40',
        docente: 'Dr. Carlos Rodríguez',
        cofundador: 'Ana Martínez',
        urlPDF: `http://localhost:3001/api/pdf/${idUnico}`,
        urlFrontend: `http://localhost:5173/cert/${idUnico}`
      }
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ===== Servir el PDF para visualización =====
app.get('/api/pdf/:idUnico', (req, res) => {
  try {
    const { idUnico } = req.params;
    
    const files = fs.readdirSync(certificadosDir);
    const pdfEncontrado = files.find(f => f.includes(idUnico) && f.endsWith('.pdf'));
    
    if (!pdfEncontrado) {
      return res.status(404).json({ error: 'PDF no encontrado' });
    }
    
    const pdfPath = path.join(certificadosDir, pdfEncontrado);
    
    // Configurar headers para mostrar el PDF
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="' + pdfEncontrado + '"');
    
    res.sendFile(pdfPath);
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== API: Guardar certificado =====
app.post('/api/guardar-certificado', (req, res) => {
  try {
    const { pdfBase64, nombreArchivo, idUnico, datosCertificado } = req.body;
    
    console.log('📥 Guardando certificado:', nombreArchivo);
    console.log('📥 ID único:', idUnico);
    
    if (!pdfBase64 || !nombreArchivo) {
      return res.status(400).json({ error: 'Faltan datos' });
    }

    const pdfBuffer = Buffer.from(pdfBase64, 'base64');
    const filePath = path.join(certificadosDir, nombreArchivo);
    fs.writeFileSync(filePath, pdfBuffer);
    
    console.log('✅ PDF guardado en:', filePath);
    console.log('🔗 Frontend: http://localhost:5173/cert/' + idUnico);
    
    res.json({ 
      success: true, 
      path: filePath,
      idUnico: idUnico,
      link: `http://localhost:5173/cert/${idUnico}`
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ===== Endpoint para listar certificados =====
app.get('/api/certificados', (req, res) => {
  try {
    const files = fs.readdirSync(certificadosDir);
    const pdfs = files.filter(f => f.endsWith('.pdf'));
    
    const certificados = pdfs.map(pdf => {
      const id = pdf.replace('.pdf', '');
      return {
        archivo: pdf,
        id: id,
        nombre: id.split('-')[0] || 'Desconocido',
        frontend: `http://localhost:5173/cert/${id}`,
        pdf: `http://localhost:3001/api/pdf/${id}`
      };
    });
    
    res.json({
      total: certificados.length,
      certificados: certificados
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== Página HTML de prueba =====
app.get('/test', (req, res) => {
  const files = fs.existsSync(certificadosDir) ? fs.readdirSync(certificadosDir) : [];
  const pdfs = files.filter(f => f.endsWith('.pdf'));
  
  let html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Certificados - Test</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; background: #f5f5f5; }
        h1 { color: #333; }
        .container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        ul { list-style: none; padding: 0; }
        li { margin: 15px 0; padding: 15px; background: #f9f9f9; border-radius: 5px; border-left: 4px solid #00c853; }
        .id { font-family: monospace; font-size: 14px; color: #666; margin-bottom: 10px; }
        .links { display: flex; gap: 10px; flex-wrap: wrap; }
        .btn { 
          padding: 8px 15px; 
          background: #00c853; 
          color: white; 
          text-decoration: none; 
          border-radius: 5px; 
          font-size: 14px;
          display: inline-block;
        }
        .btn:hover { background: #00a844; }
        .btn.secondary { background: #2563eb; }
        .btn.secondary:hover { background: #1d4ed8; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>📄 Certificados disponibles (${pdfs.length})</h1>
        <ul>
  `;
  
  pdfs.forEach(pdf => {
    const id = pdf.replace('.pdf', '');
    html += `
      <li>
        <div class="id">📁 ${pdf}</div>
        <div class="links">
          <a href="/cert/${id}" class="btn">➡️ Redirigir a Frontend</a>
          <a href="/api/pdf/${id}" class="btn secondary" target="_blank">📄 Ver PDF directo</a>
        </div>
      </li>
    `;
  });
  
  html += `
        </ul>
        <p><a href="/api/certificados" target="_blank">🔍 API JSON</a></p>
      </div>
    </body>
    </html>
  `;
  
  res.send(html);
});

// ===== Health check =====
app.get('/api/health', (req, res) => {
  const files = fs.existsSync(certificadosDir) ? fs.readdirSync(certificadosDir) : [];
  const pdfs = files.filter(f => f.endsWith('.pdf'));
  
  res.json({ 
    status: 'ok',
    carpeta: certificadosDir,
    totalPDFs: pdfs.length,
    frontend: 'http://localhost:5173',
    endpoints: {
      redireccion: 'http://localhost:3001/cert/:idUnico',
      apiDatos: 'http://localhost:3001/api/certificado/:idUnico',
      apiPDF: 'http://localhost:3001/api/pdf/:idUnico',
      lista: 'http://localhost:3001/api/certificados',
      test: 'http://localhost:3001/test'
    }
  });
});

app.listen(PORT, () => {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 SERVIDOR DE CERTIFICADOS INICIADO');
  console.log('='.repeat(60));
  console.log(`📡 Puerto: ${PORT}`);
  console.log(`📁 Carpeta: ${certificadosDir}`);
  console.log('\n🔗 ENDPOINTS:');
  console.log(`   🔄 Redirección: http://localhost:${PORT}/cert/:idUnico → http://localhost:5173/cert/:idUnico`);
  console.log(`   🔍 API Datos: http://localhost:${PORT}/api/certificado/:idUnico`);
  console.log(`   📄 API PDF: http://localhost:${PORT}/api/pdf/:idUnico`);
  console.log(`   📋 Lista: http://localhost:${PORT}/api/certificados`);
  console.log(`   🧪 Página test: http://localhost:${PORT}/test`);
  
  // Mostrar certificados existentes
  try {
    if (fs.existsSync(certificadosDir)) {
      const files = fs.readdirSync(certificadosDir);
      const pdfs = files.filter(f => f.endsWith('.pdf'));
      
      if (pdfs.length > 0) {
        console.log('\n📄 CERTIFICADOS DISPONIBLES:');
        pdfs.forEach(pdf => {
          const id = pdf.replace('.pdf', '');
          console.log(`   - ${pdf}`);
          console.log(`     🔗 Frontend: http://localhost:5173/cert/${id}`);
          console.log(`     🔄 Redir: http://localhost:3001/cert/${id}`);
        });
      } else {
        console.log('\n📂 No hay certificados en la carpeta');
      }
    }
  } catch (e) {
    console.log('\n📂 Error al leer carpeta');
  }
  
  console.log('\n' + '='.repeat(60) + '\n');
});