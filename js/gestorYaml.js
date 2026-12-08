(function (espacio) {
  'use strict';

  const { VALORES_INICIALES, limitarRango } = espacio.motorFinanciero;
  const CLAVE_CONFIG_YAML = 'configuracion_simulador_yaml';

  function convertirValorEscalar(valorCrudo) {
    const limpio = valorCrudo.trim();
    if (limpio === '' || limpio === 'null' || limpio === '~') return null;
    if (limpio === 'true') return true;
    if (limpio === 'false') return false;
    if (limpio === '[]') return [];

    if (
      (limpio.startsWith('"') && limpio.endsWith('"')) ||
      (limpio.startsWith("'") && limpio.endsWith("'"))
    ) {
      return limpio.slice(1, -1);
    }

    if (/^-?\d+(\.\d+)?$/.test(limpio)) {
      return Number(limpio);
    }

    return limpio;
  }

  function formatearEscalarYaml(valor) {
    if (valor === null || valor === undefined) return 'null';
    if (typeof valor === 'number' || typeof valor === 'boolean') return String(valor);
    const texto = String(valor);
    if (/[:#\-\[\]\{\},&\*!|>'"%@`\n]|^\s|\s$/.test(texto) || texto === '') {
      return `"${texto.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
    }
    return texto;
  }

  /**
   * Analiza un texto YAML simple (mapas anidados, listas de objetos y escalares).
   */
  function analizarYaml(textoYaml) {
    const resultado = {};
    const lineas = String(textoYaml || '').split(/\r?\n/);
    let seccionActual = null;
    let objetoListaActual = null;

    lineas.forEach((lineaOriginal) => {
      if (!lineaOriginal.trim() || lineaOriginal.trim().startsWith('#')) return;

      const sinComentario = lineaOriginal.replace(/\s+#.*$/, '');
      const sangria = sinComentario.search(/\S/);
      const contenido = sinComentario.trim();

      if (sangria === 0) {
        objetoListaActual = null;
        const indiceDosPuntos = contenido.indexOf(':');
        if (indiceDosPuntos === -1) return;

        const clave = contenido.slice(0, indiceDosPuntos).trim();
        const resto = contenido.slice(indiceDosPuntos + 1).trim();

        if (resto === '') {
          seccionActual = clave;
          if (!(clave in resultado)) {
            resultado[clave] = clave === 'escenariosGuardados' ? [] : {};
          }
        } else {
          seccionActual = null;
          resultado[clave] = convertirValorEscalar(resto);
        }
        return;
      }

      if (!seccionActual) return;

      if (contenido.startsWith('- ')) {
        if (!Array.isArray(resultado[seccionActual])) {
          resultado[seccionActual] = [];
        }
        const restoItem = contenido.slice(2).trim();
        const indiceDosPuntos = restoItem.indexOf(':');

        if (indiceDosPuntos !== -1) {
          objetoListaActual = {};
          const claveItem = restoItem.slice(0, indiceDosPuntos).trim();
          const valorItem = restoItem.slice(indiceDosPuntos + 1).trim();
          objetoListaActual[claveItem] = convertirValorEscalar(valorItem);
          resultado[seccionActual].push(objetoListaActual);
        } else {
          objetoListaActual = null;
          resultado[seccionActual].push(convertirValorEscalar(restoItem));
        }
        return;
      }

      const indiceDosPuntos = contenido.indexOf(':');
      if (indiceDosPuntos === -1) return;

      const claveAnidada = contenido.slice(0, indiceDosPuntos).trim();
      const valorAnidado = convertirValorEscalar(contenido.slice(indiceDosPuntos + 1).trim());

      if (Array.isArray(resultado[seccionActual]) && objetoListaActual) {
        objetoListaActual[claveAnidada] = valorAnidado;
      } else if (resultado[seccionActual] && typeof resultado[seccionActual] === 'object') {
        resultado[seccionActual][claveAnidada] = valorAnidado;
      }
    });

    return resultado;
  }

  /**
   * Convierte el estado actual del usuario a formato YAML legible.
   */
  function serializarYaml(estado) {
    const supuestos = {
      monto: Number(estado.monto),
      tasaAnual: Number(estado.tasaAnual),
      plazoMeses: Number(estado.plazoMeses),
      mesSalida: Number(estado.mesSalida),
      alquilerReferencia: Number(estado.alquilerReferencia),
      costosAdicionales: Number(estado.costosAdicionales),
    };

    const lineas = [
      '# Configuración del Simulador Anticrético',
      `tema: ${formatearEscalarYaml(estado.temaActual === 'light' ? 'light' : 'dark')}`,
      `vistaActiva: ${formatearEscalarYaml(estado.vistaActiva === 'analisis' ? 'analisis' : 'decision')}`,
      '',
      'supuestos:',
      `  monto: ${supuestos.monto}`,
      `  tasaAnual: ${supuestos.tasaAnual}`,
      `  plazoMeses: ${supuestos.plazoMeses}`,
      `  mesSalida: ${supuestos.mesSalida}`,
      `  alquilerReferencia: ${supuestos.alquilerReferencia}`,
      `  costosAdicionales: ${supuestos.costosAdicionales}`,
      '',
      'capacidadPago:',
      `  ingresoMensual: ${Math.max(0, Number(estado.ingresoMensual) || 0)}`,
      '',
    ];

    const escenarios = Array.isArray(estado.escenariosGuardados) ? estado.escenariosGuardados.slice(0, 3) : [];
    if (escenarios.length === 0) {
      lineas.push('escenariosGuardados: []');
    } else {
      lineas.push('escenariosGuardados:');
      escenarios.forEach((escenario) => {
        lineas.push(`  - id: ${formatearEscalarYaml(escenario.id)}`);
        lineas.push(`    nombre: ${formatearEscalarYaml(escenario.nombre)}`);
        lineas.push(`    monto: ${Number(escenario.monto) || 0}`);
        lineas.push(`    tasaAnual: ${Number(escenario.tasaAnual) || 0}`);
        lineas.push(`    plazoMeses: ${Number(escenario.plazoMeses) || 1}`);
        lineas.push(`    mesSalida: ${Number(escenario.mesSalida) || 1}`);
        lineas.push(`    cuotaMensual: ${Number(escenario.cuotaMensual) || 0}`);
        lineas.push(`    ahorroTotal: ${Number(escenario.ahorroTotal) || 0}`);
        lineas.push(`    recuperado: ${Number(escenario.recuperado) || 0}`);
      });
    }

    return lineas.join('\n') + '\n';
  }

  /**
   * Normaliza y valida un objeto de configuración leído desde YAML.
   */
  function normalizarConfiguracion(datos) {
    const sup = datos && typeof datos.supuestos === 'object' && datos.supuestos ? datos.supuestos : {};
    const cap = datos && typeof datos.capacidadPago === 'object' && datos.capacidadPago ? datos.capacidadPago : {};

    const plazoMeses = limitarRango(parseInt(sup.plazoMeses, 10) || VALORES_INICIALES.plazoMeses, 6, 180);
    const mesSalida = limitarRango(parseInt(sup.mesSalida, 10) || VALORES_INICIALES.mesSalida, 1, plazoMeses);

    const escenariosCrudos = Array.isArray(datos && datos.escenariosGuardados) ? datos.escenariosGuardados : [];
    const escenariosGuardados = escenariosCrudos
      .filter((item) => item && typeof item === 'object')
      .slice(0, 3)
      .map((item, indice) => ({
        id: String(item.id || `escenario-yaml-${indice + 1}`),
        nombre: String(item.nombre || `Alternativa ${indice + 1}`),
        monto: Math.max(0, Number(item.monto) || 0),
        tasaAnual: Math.max(0, Number(item.tasaAnual) || 0),
        plazoMeses: Math.max(1, parseInt(item.plazoMeses, 10) || 60),
        mesSalida: Math.max(1, parseInt(item.mesSalida, 10) || 1),
        cuotaMensual: Number(item.cuotaMensual) || 0,
        ahorroTotal: Number(item.ahorroTotal) || 0,
        recuperado: Number(item.recuperado) || 0,
      }));

    return {
      temaActual: datos && datos.tema === 'light' ? 'light' : 'dark',
      vistaActiva: datos && datos.vistaActiva === 'analisis' ? 'analisis' : 'decision',
      monto: limitarRango(Number(sup.monto ?? VALORES_INICIALES.monto), 10000, 1500000),
      tasaAnual: limitarRango(Number(sup.tasaAnual ?? VALORES_INICIALES.tasaAnual), 0, 25),
      plazoMeses,
      mesSalida,
      alquilerReferencia: Math.max(0, Number(sup.alquilerReferencia ?? VALORES_INICIALES.alquilerReferencia) || 0),
      costosAdicionales: Math.max(0, Number(sup.costosAdicionales ?? VALORES_INICIALES.costosAdicionales) || 0),
      ingresoMensual: Math.max(0, Number(cap.ingresoMensual ?? 0) || 0),
      escenariosGuardados,
    };
  }

  /**
   * Guarda la configuración actual en localStorage en formato YAML.
   */
  function guardarConfiguracionLocal(estado) {
    try {
      const yaml = serializarYaml(estado);
      localStorage.setItem(CLAVE_CONFIG_YAML, yaml);
      return yaml;
    } catch (_) {
      return null;
    }
  }

  /**
   * Carga la configuración del usuario guardada en localStorage (YAML).
   */
  function cargarConfiguracionLocal() {
    try {
      const yaml = localStorage.getItem(CLAVE_CONFIG_YAML);
      if (!yaml) return null;
      return normalizarConfiguracion(analizarYaml(yaml));
    } catch (_) {
      return null;
    }
  }

  /**
   * Intenta cargar la configuración base desde ./configuracion.yaml (cuando se sirve por HTTP).
   */
  async function cargarConfiguracionBaseArchivo() {
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') {
      return null;
    }
    try {
      const respuesta = await fetch('./configuracion.yaml', { cache: 'no-store' });
      if (!respuesta.ok) return null;
      const texto = await respuesta.text();
      return normalizarConfiguracion(analizarYaml(texto));
    } catch (_) {
      return null;
    }
  }

  /**
   * Descarga un archivo configuracion.yaml con la configuración actual del usuario.
   */
  function descargarConfiguracionYaml(estado) {
    const contenidoYaml = serializarYaml(estado);
    const archivoBlob = new Blob([contenidoYaml], { type: 'text/yaml;charset=utf-8;' });
    const enlaceUrl = URL.createObjectURL(archivoBlob);
    const enlace = document.createElement('a');
    enlace.href = enlaceUrl;
    enlace.download = 'configuracion.yaml';
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
    URL.revokeObjectURL(enlaceUrl);
  }

  /**
   * Lee y normaliza un archivo YAML seleccionado por el usuario.
   */
  async function leerArchivoConfiguracionYaml(archivo) {
    const texto = await archivo.text();
    const datos = analizarYaml(texto);
    return normalizarConfiguracion(datos);
  }

  espacio.gestorYaml = {
    analizarYaml,
    serializarYaml,
    normalizarConfiguracion,
    guardarConfiguracionLocal,
    cargarConfiguracionLocal,
    cargarConfiguracionBaseArchivo,
    descargarConfiguracionYaml,
    leerArchivoConfiguracionYaml,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
