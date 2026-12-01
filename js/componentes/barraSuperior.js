(function (espacio) {
  'use strict';

  let elementos = {};

  /**
   * Renderiza la barra superior de navegación y acciones rápidas.
   */
  function inicializarBarraSuperior(contenedor, acciones) {
    contenedor.innerHTML = `
      <header
        class="h-12 sm:h-13 border-b flex items-center justify-between px-3 sm:px-5 sticky top-0 z-30 efecto-vidrio sin-imprimir"
        style="border-color: var(--border)"
      >
        <div class="flex items-center gap-2 min-w-0">
          <button
            type="button"
            id="boton-abrir-menu-movil"
            class="lg:hidden w-8 h-8 rounded-lg border grid place-items-center text-[12px] shrink-0 active:scale-95"
            style="border-color: var(--border); color: var(--text)"
            aria-label="Abrir parámetros"
            title="Abrir panel de parámetros"
          >
            <i class="fa-solid fa-sliders"></i>
          </button>
          <span class="text-[12px] sm:text-[13px] font-bold tracking-tight truncate">Simulador Anticrético</span>
          <nav
            class="flex items-center rounded-lg border p-0.5 text-[10px] font-semibold"
            style="border-color: var(--border); background: var(--surface-2)"
            aria-label="Vistas del simulador"
          >
            <button type="button" data-vista="decision" class="px-1.5 sm:px-2 py-1 rounded-md">Decisión</button>
            <button type="button" data-vista="analisis" class="px-1.5 sm:px-2 py-1 rounded-md">Análisis</button>
          </nav>
        </div>

        <div class="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            id="boton-exportar-csv"
            title="Descargar tabla en CSV"
            class="h-7 sm:h-8 px-2 sm:px-2.5 rounded-lg border text-[10.5px] sm:text-[11px] font-bold flex items-center gap-1 transition-all hover:bg-[var(--surface-hover)] active:scale-95"
            style="border-color: var(--border); color: var(--text-muted)"
          >
            <i class="fa-solid fa-file-csv text-[11px]" style="color: var(--success-text)"></i>
            <span class="hidden xs:inline">CSV</span>
          </button>
          <details id="menu-mas-acciones" class="relative">
            <summary
              class="list-none cursor-pointer h-7 sm:h-8 px-2 rounded-lg border text-[10.5px] sm:text-[11px] font-bold flex items-center gap-1"
              style="border-color: var(--border); color: var(--text-muted)"
            >
              <i class="fa-solid fa-ellipsis"></i><span class="hidden xs:inline">Más</span>
            </summary>
            <div
              class="absolute right-0 top-9 w-36 p-1.5 rounded-lg border shadow-lg z-50 space-y-0.5"
              style="background: var(--surface); border-color: var(--border)"
            >
              <button type="button" id="boton-guia-calculo" class="w-full px-2 py-1.5 rounded text-left text-[10.5px] hover:bg-[var(--surface-hover)]">
                <i class="fa-regular fa-circle-question w-4"></i> Guía de cálculo
              </button>
              <button type="button" id="boton-imprimir-pdf" class="w-full px-2 py-1.5 rounded text-left text-[10.5px] hover:bg-[var(--surface-hover)]">
                <i class="fa-solid fa-print w-4"></i> Imprimir / PDF
              </button>
              <button type="button" id="boton-cambiar-tema" class="w-full px-2 py-1.5 rounded text-left text-[10.5px] hover:bg-[var(--surface-hover)]">
                <i id="icono-tema" class="fa-solid fa-sun w-4"></i> Cambiar tema
              </button>
            </div>
          </details>
        </div>
      </header>
    `;

    elementos = {
      menuDesplegable: contenedor.querySelector('#menu-mas-acciones'),
      botonesVista: Array.from(contenedor.querySelectorAll('[data-vista]')),
      iconoTema: contenedor.querySelector('#icono-tema'),
    };

    contenedor.querySelector('#boton-abrir-menu-movil').addEventListener('click', acciones.alAbrirMenuMovil);
    contenedor.querySelector('#boton-exportar-csv').addEventListener('click', acciones.alExportarCsv);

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
  }

  /**
   * Actualiza la pestaña activa y el icono del tema en la barra superior.
   */
  function actualizarBarraSuperior(vistaActiva, temaActual) {
    if (!elementos.botonesVista) return;

    elementos.botonesVista.forEach((boton) => {
      const estaActiva = boton.dataset.vista === vistaActiva;
      boton.className = `px-1.5 sm:px-2 py-1 rounded-md ${
        estaActiva ? 'bg-[var(--accent)] text-[var(--accent-contrast)]' : 'text-[var(--text-muted)]'
      }`;
    });

    if (elementos.iconoTema) {
      elementos.iconoTema.className = `fa-solid ${temaActual === 'dark' ? 'fa-sun' : 'fa-moon'} w-4`;
    }
  }

  espacio.barraSuperior = {
    inicializarBarraSuperior,
    actualizarBarraSuperior,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
