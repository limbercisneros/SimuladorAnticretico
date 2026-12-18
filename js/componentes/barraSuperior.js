(function (espacio) {
  'use strict';

  const { obtenerIconoSvg } = espacio.iconos;
  let elementos = {};

  /**
   * Renderiza la barra superior minimalista y acciones rápidas.
   */
  function inicializarBarraSuperior(contenedor, acciones) {
    contenedor.innerHTML = `
      <header
        class="toolbar-superior sticky top-0 z-30 h-14 px-4 sm:px-6 flex items-center justify-between gap-3 sin-imprimir"
      >
        <div class="flex items-center gap-3 min-w-0">
          <button
            type="button"
            id="boton-abrir-menu-movil"
            class="btn-tonal lg:hidden w-8 h-8 grid place-items-center shrink-0"
            aria-label="Abrir parámetros"
            title="Abrir panel de parámetros"
          >
            ${obtenerIconoSvg('ajustes', 'w-4 h-4')}
          </button>
          <span class="text-[14px] sm:text-[15px] font-semibold tracking-tight truncate" style="color: var(--text-primary)">
            <span class="hidden 2xs:inline sm:hidden">Simulador</span>
            <span class="hidden sm:inline">Simulador Anticrético</span>
          </span>
          <nav
            class="segmented-pill shrink-0"
            aria-label="Vistas del simulador"
          >
            <button type="button" data-vista="decision">Decisión</button>
            <button type="button" data-vista="analisis">Análisis</button>
          </nav>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            id="boton-exportar-csv"
            title="Descargar tabla en CSV"
            class="btn-tonal h-8 px-3 flex items-center gap-1.5"
          >
            ${obtenerIconoSvg('csv', 'w-3.5 h-3.5', 'color: var(--text-secondary)')}
            <span class="hidden xs:inline">CSV</span>
          </button>
          <details id="menu-mas-acciones" class="relative">
            <summary
              class="btn-tonal list-none h-8 px-3 flex items-center gap-1.5"
              aria-label="Más opciones"
            >
              ${obtenerIconoSvg('mas', 'w-3.5 h-3.5', 'color: var(--text-secondary)')}
              <span class="hidden xs:inline">Más</span>
            </summary>
            <div
              class="absolute right-0 top-10 w-52 p-1.5 rounded-[12px] z-50 space-y-0.5"
              style="background: var(--bg-modal); border: 1px solid var(--border-control); box-shadow: var(--shadow-modal)"
            >
              <button type="button" id="boton-exportar-yaml" class="w-full px-2.5 py-2 rounded-[7px] text-left text-[12.5px] font-medium hover:bg-[var(--bg-nav-active)] flex items-center gap-2 transition-colors" style="color: var(--text-strong)">
                ${obtenerIconoSvg('descargar', 'w-4 h-4', 'color: var(--text-muted)')} <span>Guardar YAML</span>
              </button>
              <button type="button" id="boton-importar-yaml" class="w-full px-2.5 py-2 rounded-[7px] text-left text-[12.5px] font-medium hover:bg-[var(--bg-nav-active)] flex items-center gap-2 transition-colors" style="color: var(--text-strong)">
                ${obtenerIconoSvg('subir', 'w-4 h-4', 'color: var(--text-muted)')} <span>Cargar YAML</span>
              </button>
              <input type="file" id="entrada-archivo-yaml" accept=".yaml,.yml" class="hidden" />
              <div class="my-1" style="border-top: 1px solid var(--border-divider)"></div>
              <button type="button" id="boton-guia-calculo" class="w-full px-2.5 py-2 rounded-[7px] text-left text-[12.5px] font-medium hover:bg-[var(--bg-nav-active)] flex items-center gap-2 transition-colors" style="color: var(--text-strong)">
                ${obtenerIconoSvg('ayuda', 'w-4 h-4', 'color: var(--text-muted)')} <span>Guía de cálculo</span>
              </button>
              <button type="button" id="boton-imprimir-pdf" class="w-full px-2.5 py-2 rounded-[7px] text-left text-[12.5px] font-medium hover:bg-[var(--bg-nav-active)] flex items-center gap-2 transition-colors" style="color: var(--text-strong)">
                ${obtenerIconoSvg('imprimir', 'w-4 h-4', 'color: var(--text-muted)')} <span>Imprimir / PDF</span>
              </button>
              <button type="button" id="boton-cambiar-tema" class="w-full px-2.5 py-2 rounded-[7px] text-left text-[12.5px] font-medium hover:bg-[var(--bg-nav-active)] flex items-center gap-2 transition-colors" style="color: var(--text-strong)">
                <span id="contenedor-icono-tema" class="inline-flex items-center" style="color: var(--text-muted)"></span> <span>Cambiar tema</span>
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
      boton.classList.toggle('active', estaActiva);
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
