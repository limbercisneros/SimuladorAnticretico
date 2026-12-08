(function (espacio) {
  'use strict';

  const { obtenerIconoSvg } = espacio.iconos;
  let elementos = {};

  /**
   * Renderiza la barra superior de navegación y acciones rápidas.
   */
  function inicializarBarraSuperior(contenedor, acciones) {
    contenedor.innerHTML = `
      <header
        class="min-h-[3.25rem] sm:min-h-[3.5rem] py-1.5 border-b flex items-center justify-between gap-2 px-3 sm:px-5 sticky top-0 z-30 efecto-vidrio sin-imprimir"
        style="border-color: var(--border)"
      >
        <div class="flex items-center gap-2 min-w-0">
          <button
            type="button"
            id="boton-abrir-menu-movil"
            class="lg:hidden w-9 h-9 rounded-lg border grid place-items-center shrink-0 active:scale-95"
            style="border-color: var(--border); color: var(--text)"
            aria-label="Abrir parámetros"
            title="Abrir panel de parámetros"
          >
            ${obtenerIconoSvg('ajustes', 'w-4 h-4')}
          </button>
          <span class="text-[15px] sm:text-[17px] font-extrabold tracking-tight truncate">
            <span class="hidden 2xs:inline sm:hidden">Simulador</span>
            <span class="hidden sm:inline">Simulador Anticrético</span>
          </span>
          <nav
            class="flex items-center rounded-lg border p-0.5 text-[13px] sm:text-[13.5px] font-bold shrink-0"
            style="border-color: var(--border); background: var(--surface-2)"
            aria-label="Vistas del simulador"
          >
            <button type="button" data-vista="decision" class="px-2.5 py-1.5 sm:py-1 rounded-md">Decisión</button>
            <button type="button" data-vista="analisis" class="px-2.5 py-1.5 sm:py-1 rounded-md">Análisis</button>
          </nav>
        </div>

        <div class="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            id="boton-exportar-csv"
            title="Descargar tabla en CSV"
            class="h-9 sm:h-8 px-2.5 sm:px-3 rounded-lg border text-[13px] sm:text-[13.5px] font-bold flex items-center gap-1.5 transition-all hover:bg-[var(--surface-hover)] active:scale-95"
            style="border-color: var(--border); color: var(--text-muted)"
          >
            ${obtenerIconoSvg('csv', 'w-4 h-4', 'color: var(--success-text)')}
            <span class="hidden xs:inline">CSV</span>
          </button>
          <details id="menu-mas-acciones" class="relative">
            <summary
              class="list-none cursor-pointer h-9 sm:h-8 px-2.5 sm:px-3 rounded-lg border text-[13px] sm:text-[13.5px] font-bold flex items-center gap-1.5"
              style="border-color: var(--border); color: var(--text-muted)"
              aria-label="Más opciones"
            >
              ${obtenerIconoSvg('mas', 'w-4 h-4')}<span class="hidden xs:inline">Más</span>
            </summary>
            <div
              class="absolute right-0 top-10 w-52 p-1.5 rounded-xl border shadow-lg z-50 space-y-0.5"
              style="background: var(--surface); border-color: var(--border)"
            >
              <button type="button" id="boton-exportar-yaml" class="w-full px-2.5 py-2 rounded-lg text-left text-[13.5px] font-semibold hover:bg-[var(--surface-hover)] flex items-center gap-2">
                ${obtenerIconoSvg('descargar', 'w-4 h-4')} <span>Guardar YAML</span>
              </button>
              <button type="button" id="boton-importar-yaml" class="w-full px-2.5 py-2 rounded-lg text-left text-[13.5px] font-semibold hover:bg-[var(--surface-hover)] flex items-center gap-2">
                ${obtenerIconoSvg('subir', 'w-4 h-4')} <span>Cargar YAML</span>
              </button>
              <input type="file" id="entrada-archivo-yaml" accept=".yaml,.yml" class="hidden" />
              <hr class="my-1" style="border-color: var(--border)" />
              <button type="button" id="boton-guia-calculo" class="w-full px-2.5 py-2 rounded-lg text-left text-[13.5px] font-semibold hover:bg-[var(--surface-hover)] flex items-center gap-2">
                ${obtenerIconoSvg('ayuda', 'w-4 h-4')} <span>Guía de cálculo</span>
              </button>
              <button type="button" id="boton-imprimir-pdf" class="w-full px-2.5 py-2 rounded-lg text-left text-[13.5px] font-semibold hover:bg-[var(--surface-hover)] flex items-center gap-2">
                ${obtenerIconoSvg('imprimir', 'w-4 h-4')} <span>Imprimir / PDF</span>
              </button>
              <button type="button" id="boton-cambiar-tema" class="w-full px-2.5 py-2 rounded-lg text-left text-[13.5px] font-semibold hover:bg-[var(--surface-hover)] flex items-center gap-2">
                <span id="contenedor-icono-tema" class="inline-flex items-center"></span> <span>Cambiar tema</span>
              </button>
            </div>
          </details>
        </div>
      </header>
    `;

    elementos = {
      menuDesplegable: contenedor.querySelector('#menu-mas-acciones'),
      botonesVista: Array.from(contenedor.querySelectorAll('[data-vista]')),
      contenedorIconoTema: contenedor.querySelector('#contenedor-icono-tema'),
      entradaArchivoYaml: contenedor.querySelector('#entrada-archivo-yaml'),
    };

    contenedor.querySelector('#boton-abrir-menu-movil').addEventListener('click', acciones.alAbrirMenuMovil);
    contenedor.querySelector('#boton-exportar-csv').addEventListener('click', acciones.alExportarCsv);

    contenedor.querySelector('#boton-exportar-yaml').addEventListener('click', () => {
      elementos.menuDesplegable.open = false;
      acciones.alExportarYaml();
    });

    contenedor.querySelector('#boton-importar-yaml').addEventListener('click', () => {
      elementos.menuDesplegable.open = false;
      elementos.entradaArchivoYaml.value = '';
      elementos.entradaArchivoYaml.click();
    });

    elementos.entradaArchivoYaml.addEventListener('change', (evento) => {
      const archivo = evento.target.files && evento.target.files[0];
      if (archivo) {
        acciones.alImportarYaml(archivo);
      }
    });

    elementos.botonesVista.forEach((boton) => {
      boton.addEventListener('click', () => acciones.alCambiarVista(boton.dataset.vista));
    });

    contenedor.querySelector('#boton-guia-calculo').addEventListener('click', () => {
      elementos.menuDesplegable.open = false;
      acciones.alAbrirGuia();
    });

    contenedor.querySelector('#boton-imprimir-pdf').addEventListener('click', () => {
      elementos.menuDesplegable.open = false;
      window.print();
    });

    contenedor.querySelector('#boton-cambiar-tema').addEventListener('click', () => {
      elementos.menuDesplegable.open = false;
      acciones.alAlternarTema();
    });

    document.addEventListener('click', (evento) => {
      if (elementos.menuDesplegable.open && !elementos.menuDesplegable.contains(evento.target)) {
        elementos.menuDesplegable.open = false;
      }
    });

    document.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape' && elementos.menuDesplegable.open) {
        elementos.menuDesplegable.open = false;
      }
    });
  }

  /**
   * Actualiza la pestaña activa y el icono del tema en la barra superior.
   */
  function actualizarBarraSuperior(vistaActiva, temaActual) {
    if (!elementos.botonesVista) return;

    elementos.botonesVista.forEach((boton) => {
      const estaActiva = boton.dataset.vista === vistaActiva;
      boton.className = `px-2 sm:px-2.5 py-1.5 sm:py-1 rounded-md transition-colors ${
        estaActiva ? 'bg-[var(--accent)] text-[var(--accent-contrast)]' : 'text-[var(--text-muted)]'
      }`;
    });

    if (elementos.contenedorIconoTema) {
      elementos.contenedorIconoTema.innerHTML = obtenerIconoSvg(temaActual === 'dark' ? 'sol' : 'luna', 'w-4 h-4');
    }
  }

  espacio.barraSuperior = {
    inicializarBarraSuperior,
    actualizarBarraSuperior,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
