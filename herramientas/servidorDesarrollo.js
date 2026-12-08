const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const RAIZ_PROYECTO = path.resolve(__dirname, '..');
const PUERTO = Number(process.env.PUERTO || process.env.PORT || 3000);

const TIPOS_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.yaml': 'text/yaml; charset=utf-8',
  '.yml': 'text/yaml; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

/**
 * Inicia el observador de Tailwind CSS en segundo plano.
 */
function iniciarObservadorTailwind() {
  const binarioLocal = path.join(
    RAIZ_PROYECTO,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'tailwindcss.cmd' : 'tailwindcss'
  );

  const comando = fs.existsSync(binarioLocal) ? binarioLocal : 'npx';
  const argumentos = fs.existsSync(binarioLocal)
    ? ['-i', './css/entrada.css', '-o', './css/estilos.css', '--watch']
    : ['tailwindcss', '-i', './css/entrada.css', '-o', './css/estilos.css', '--watch'];

  return spawn(comando, argumentos, {
    cwd: RAIZ_PROYECTO,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
}

/**
 * Resuelve la ruta del archivo solicitado dentro del proyecto de forma segura.
 */
function resolverRutaSegura(urlSolicitud) {
  const rutaLimpia = decodeURIComponent((urlSolicitud || '/').split('?')[0]);
  const rutaRelativa = rutaLimpia === '/' ? 'index.html' : rutaLimpia.replace(/^\/+/, '');
  const rutaCompleta = path.resolve(RAIZ_PROYECTO, rutaRelativa);

  if (!rutaCompleta.startsWith(RAIZ_PROYECTO + path.sep) && rutaCompleta !== RAIZ_PROYECTO) {
    return null;
  }

  return rutaCompleta;
}

const servidor = http.createServer((solicitud, respuesta) => {
  const rutaArchivo = resolverRutaSegura(solicitud.url);
  if (!rutaArchivo) {
    respuesta.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    respuesta.end('Acceso denegado');
    return;
  }

  fs.stat(rutaArchivo, (error, estadisticas) => {
    if (error || !estadisticas.isFile()) {
      respuesta.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      respuesta.end('Archivo no encontrado');
      return;
    }

    const extension = path.extname(rutaArchivo).toLowerCase();
    const tipoContenido = TIPOS_MIME[extension] || 'application/octet-stream';

    respuesta.writeHead(200, {
      'Content-Type': tipoContenido,
      'Cache-Control': 'no-store',
    });

    fs.createReadStream(rutaArchivo).pipe(respuesta);
  });
});

const procesoTailwind = iniciarObservadorTailwind();

servidor.listen(PUERTO, () => {
  console.log(`Servidor de desarrollo activo en http://localhost:${PUERTO}`);
});

function cerrarServicios() {
  if (procesoTailwind && !procesoTailwind.killed) {
    procesoTailwind.kill();
  }
  servidor.close(() => process.exit(0));
}

process.on('SIGINT', cerrarServicios);
process.on('SIGTERM', cerrarServicios);
