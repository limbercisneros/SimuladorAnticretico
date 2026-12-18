(function (espacio) {
  'use strict';

  const { ATAJOS_PERMANENCIA, limitarRango } = espacio.motorFinanciero;
  const { obtenerIconoSvg } = espacio.iconos;

  const PARAMETROS_DESLIZANTES = [
    {
      clave: 'monto',
      icono: 'dinero',
      etiqueta: 'Monto Anticrético',
      sufijo: 'Bs',
      minimo: 10000,
      maximo: 1500000,
      paso: 5000,
    },
    {
      clave: 'tasaAnual',
      icono: 'porcentaje',
      etiqueta: 'Tasa Anual del Banco',
      sufijo: '%',
      minimo: 0,
      maximo: 25,
      paso: 0.1,
    },
    {
      clave: 'plazoMeses',
      icono: 'calendario',
      etiqueta: 'Plazo Crédito Total',
      sufijo: 'meses',
      minimo: 6,
      maximo: 180,
      paso: 1,
    },
    {
      clave: 'mesSalida',
      icono: 'salida',
      etiqueta: 'Mes de Salida',
      sufijo: 'mes',
      minimo: 1,
      maximo: 60,
      paso: 1,
      envoltorioEspecial: true,
    },
  ];

  const estadoEscribiendo = {};
  let contenedorActual = null;
  let referencias = {};

  function crearHtmlDeslizador(config, valorInicial, maximoDinamico) {
    const maximo = maximoDinamico ?? config.maximo;
    const valorSeguro = limitarRango(Number(valorInicial) || config.minimo, config.minimo, maximo);
    const porcentaje = maximo > config.minimo ? ((valorSeguro - config.minimo) / (maximo - config.minimo)) * 100 : 0;
    const anchoCampo = config.clave === 'monto' ? 'w-[92px]' : 'w-[60px]';

    return `
      <div class="px-3.5 py-3 space-y-1">
        <div class="flex items-center justify-between gap-2 text-[13px] font-medium" style="color: var(--text-strong)">
          <span class="flex items-center gap-2 min-w-0">
            ${obtenerIconoSvg(config.icono, 'w-4 h-4', 'color: var(--text-muted)')}
            <span class="truncate">${config.etiqueta}</span>
          </span>
          <div class="flex items-center gap-1.5 shrink-0">
            <input
              type="number"
              inputmode="decimal"
              data-campo-numero="${config.clave}"
              value="${valorInicial}"
              min="${config.minimo}"
              max="${maximo}"
              step="${config.paso}"
              class="input-caja ${anchoCampo} h-7 px-2 text-right text-[12.5px] tabular-nums"
            />
            ${config.sufijo ? `<span class="text-[11px] font-medium min-w-[28px] text-right" style="color: var(--text-subtle)">${config.sufijo}</span>` : ''}
          </div>
        </div>
        <input
          type="range"
          data-campo-rango="${config.clave}"
          class="deslizador-rango"
          min="${config.minimo}"
          max="${maximo}"
          step="${config.paso}"
          value="${valorSeguro}"
          style="--porcentaje: ${porcentaje}%"
        />
      </div>
    `;
  }

  /**
   * Construye la barra lateral de parámetros y enlaza sus eventos.
   */
  function inicializarBarraLateral(contenedor, estadoInicial, alCambiarParametro, alRestablecer) {
    contenedorActual = contenedor;

    const botonesAtajos = ATAJOS_PERMANENCIA.map(
      (atajo) => `
        <button
          type="button"
          data-atajo-salida="${atajo.salida}"
          class="chip-selector h-8 px-2 text-center truncate"
        >
          ${atajo.etiqueta}
        </button>
      `
    ).join('');

    const htmlDeslizadoresPrincipales = PARAMETROS_DESLIZANTES.slice(0, 3)
      .map((cfg) => `<div style="border-top: 1px solid var(--border-divider)" class="first:border-t-0">${crearHtmlDeslizador(cfg, estadoInicial[cfg.clave])}</div>`)
      .join('');

    const configSalida = PARAMETROS_DESLIZANTES[3];
    const htmlDeslizadorSalida = `
      <div class="group-card overflow-hidden">
        ${crearHtmlDeslizador(configSalida, estadoInicial.mesSalida, estadoInicial.plazoMeses)}
        <div class="px-3.5 py-2.5 text-[11.5px] leading-relaxed" style="border-top: 1px solid var(--border-divider); color: var(--text-muted)">
          Al salir recibes el <span class="font-medium" style="color: var(--text-primary)">100%</span> y pagas el saldo deudor al banco.
        </div>
      </div>
    `;

    contenedor.innerHTML = `
      <div
        id="fondo-barra-movil"
        class="fixed inset-0 z-40 lg:hidden transition-opacity hidden"
        style="background: var(--bg-backdrop)"
        aria-label="Cerrar parámetros"
      ></div>

      <aside
        id="panel-barra-lateral"
        class="contenedor-barra-lateral panel-sidebar fixed top-0 bottom-0 left-0 z-50 h-[100dvh] w-[90vw] max-w-[350px] sm:w-[340px] flex flex-col justify-between transition-transform duration-300 ease-out -translate-x-full lg:translate-x-0"
      >
        <div class="px-4 h-14 flex items-center justify-between gap-2 shrink-0" style="border-bottom: 1px solid var(--border-subtle)">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-7 h-7 rounded-[7px] grid place-items-center shrink-0" style="background: var(--bg-btn-tonal); color: var(--text-primary)">
              ${obtenerIconoSvg('calculadora', 'w-4 h-4')}
            </div>
            <div class="min-w-0">
              <h1 class="text-[13.5px] font-semibold leading-tight truncate" style="color: var(--text-primary)">Supuestos del escenario</h1>
              <p class="text-[11px] truncate" style="color: var(--text-muted)">Edición en tiempo real</p>
            </div>
          </div>

          <button
            type="button"
            id="boton-cerrar-movil"
            class="btn-icono lg:hidden w-8 h-8 grid place-items-center shrink-0"
            aria-label="Cerrar"
          >
            ${obtenerIconoSvg('cerrar', 'w-4 h-4')}
          </button>
        </div>

        <div class="px-4 py-4 flex-1 min-h-0 overflow-y-auto barra-desplazamiento space-y-5">
          <div class="space-y-2">
            <span class="micro-titulo block px-0.5">Permanencia estimada</span>
            <div class="group-card p-1 grid grid-cols-2 gap-1">
              ${botonesAtajos}
            </div>
          </div>

          <div class="space-y-2">
            <span class="micro-titulo block px-0.5">Crédito bancario</span>
            <div class="group-card overflow-hidden">
              ${htmlDeslizadoresPrincipales}
            </div>
          </div>

          <div class="space-y-2">
            <span class="micro-titulo block px-0.5">Salida del anticrético</span>
            ${htmlDeslizadorSalida}
          </div>

          <div class="space-y-2">
            <span class="micro-titulo block px-0.5">Comparativa y costos</span>
            <div class="group-card overflow-hidden">
              <div class="px-3.5 py-3 space-y-1">
                <div class="flex items-center justify-between gap-2 text-[13px] font-medium" style="color: var(--text-strong)">
                  <span class="flex items-center gap-2 min-w-0">
                    ${obtenerIconoSvg('alquiler', 'w-4 h-4', 'color: var(--text-muted)')}
                    <span class="truncate">Alquiler Referencia</span>
                  </span>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <input
                      type="number"
                      inputmode="decimal"
                      data-campo-directo="alquilerReferencia"
                      value="${estadoInicial.alquilerReferencia}"
                      min="0"
                      max="50000"
                      step="100"
                      class="input-caja w-[78px] h-7 px-2 text-right text-[12.5px] tabular-nums"
                    />
                    <span class="text-[11px] font-medium min-w-[28px] text-right" style="color: var(--text-subtle)">Bs/m</span>
                  </div>
                </div>
                <p class="text-[11.5px] leading-snug" style="color: var(--text-muted)">
                  Alquiler equivalente del inmueble para medir ahorro neto.
                </p>
              </div>

              <div class="px-3.5 py-3 space-y-1" style="border-top: 1px solid var(--border-divider)">
                <div class="flex items-center justify-between gap-2 text-[13px] font-medium" style="color: var(--text-strong)">
                  <span class="flex items-center gap-2 min-w-0">
                    ${obtenerIconoSvg('recibo', 'w-4 h-4', 'color: var(--text-muted)')}
                    <span class="truncate">Costos adicionales</span>
                  </span>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <input
                      type="number"
                      inputmode="decimal"
                      data-campo-directo="costosAdicionales"
                      value="${estadoInicial.costosAdicionales}"
                      min="0"
                      max="500000"
                      step="100"
                      class="input-caja w-[78px] h-7 px-2 text-right text-[12.5px] tabular-nums"
                    />
                    <span class="text-[11px] font-medium min-w-[28px] text-right" style="color: var(--text-subtle)">Bs</span>
                  </div>
                </div>
                <p class="text-[11.5px] leading-snug" style="color: var(--text-muted)">
                  Notaría, seguro o comisión. Déjalo en <span class="font-mono-num" style="color: var(--text-secondary)">0</span> si no aplica.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div class="px-4 py-3 space-y-2 shrink-0" style="border-top: 1px solid var(--border-subtle)">
          <button
            type="button"
            id="boton-aplicar-movil"
            class="btn-primario lg:hidden w-full h-9 flex items-center justify-center gap-1.5"
          >
            ${obtenerIconoSvg('confirmar', 'w-4 h-4')}
            Ver resultado
          </button>
          <button
            type="button"
            id="boton-restablecer"
            class="btn-cta-outlined w-full h-9 px-3 flex items-center justify-between gap-2"
          >
            <span class="flex items-center gap-2">
              ${obtenerIconoSvg('reiniciar', 'w-3.5 h-3.5', 'color: var(--text-muted)')}
              Restablecer valores
            </span>
            <span class="kbd-chip">Default</span>
          </button>
        </div>
      </aside>
    `;

    referencias = {
      fondoMovil: contenedor.querySelector('#fondo-barra-movil'),
      panelLateral: contenedor.querySelector('#panel-barra-lateral'),
      botonCerrarMovil: contenedor.querySelector('#boton-cerrar-movil'),
      botonRestablecer: contenedor.querySelector('#boton-restablecer'),
      botonesAtajos: Array.from(contenedor.querySelectorAll('[data-atajo-salida]')),
      numeros: {},
      rangos: {},
      directos: {},
    };

    PARAMETROS_DESLIZANTES.forEach((cfg) => {
      const entradaNumero = contenedor.querySelector(`[data-campo-numero="${cfg.clave}"]`);
      const entradaRango = contenedor.querySelector(`[data-campo-rango="${cfg.clave}"]`);
      referencias.numeros[cfg.clave] = entradaNumero;
      referencias.rangos[cfg.clave] = entradaRango;

      entradaNumero.addEventListener('focus', () => {
        estadoEscribiendo[cfg.clave] = true;
      });

      entradaNumero.addEventListener('input', () => {
        const maximoActual = Number(entradaNumero.max);
        const valorParseado = parseFloat(entradaNumero.value);
        if (!Number.isNaN(valorParseado) && valorParseado >= cfg.minimo && valorParseado <= maximoActual) {
          alCambiarParametro(cfg.clave, valorParseado);
        }
      });

      entradaNumero.addEventListener('blur', () => {
        estadoEscribiendo[cfg.clave] = false;
        const maximoActual = Number(entradaNumero.max);
        let valorParseado = parseFloat(entradaNumero.value);
        if (Number.isNaN(valorParseado)) valorParseado = cfg.minimo;
        const valorLimitado = limitarRango(valorParseado, cfg.minimo, maximoActual);
        entradaNumero.value = String(valorLimitado);
        alCambiarParametro(cfg.clave, valorLimitado);
      });

      entradaNumero.addEventListener('keydown', (evento) => {
        if (evento.key === 'Enter') {
          entradaNumero.blur();
        }
      });

      entradaRango.addEventListener('input', () => {
        const valorParseado = parseFloat(entradaRango.value);
        entradaNumero.value = String(valorParseado);
        alCambiarParametro(cfg.clave, valorParseado);
      });
    });

    ['alquilerReferencia', 'costosAdicionales'].forEach((clave) => {
      const entrada = contenedor.querySelector(`[data-campo-directo="${clave}"]`);
      referencias.directos[clave] = entrada;
      entrada.addEventListener('input', () => {
        const valor = Math.max(0, parseFloat(entrada.value) || 0);
        alCambiarParametro(clave, valor);
      });
    });

    referencias.botonesAtajos.forEach((boton) => {
      boton.addEventListener('click', () => {
        const salidaDeseada = Number(boton.dataset.atajoSalida);
        const plazoActual = Number(referencias.numeros.plazoMeses.value) || 60;
        alCambiarParametro('mesSalida', Math.min(salidaDeseada, plazoActual));
      });
    });

    referencias.fondoMovil.addEventListener('click', () => alternarBarraLateralMovil(false));
    referencias.botonCerrarMovil.addEventListener('click', () => alternarBarraLateralMovil(false));
    contenedor.querySelector('#boton-aplicar-movil').addEventListener('click', () => alternarBarraLateralMovil(false));
    referencias.botonRestablecer.addEventListener('click', alRestablecer);

    document.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape' && referencias.panelLateral.classList.contains('translate-x-0')) {
        alternarBarraLateralMovil(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024) {
        document.body.classList.remove('overflow-hidden');
        referencias.fondoMovil.classList.add('hidden');
      }
    });

    sincronizarBarraLateral(estadoInicial);
  }

  /**
   * Sincroniza los controles visuales de la barra lateral con el estado actual.
   */
  function sincronizarBarraLateral(estado) {
    if (!contenedorActual) return;

    PARAMETROS_DESLIZANTES.forEach((cfg) => {
      const maximoActual = cfg.clave === 'mesSalida' ? Number(estado.plazoMeses) : cfg.maximo;
      const entradaNumero = referencias.numeros[cfg.clave];
      const entradaRango = referencias.rangos[cfg.clave];
      const valorActual = estado[cfg.clave];
      const valorSeguro = limitarRango(Number(valorActual) || cfg.minimo, cfg.minimo, maximoActual);
      const porcentaje =
        maximoActual > cfg.minimo ? ((valorSeguro - cfg.minimo) / (maximoActual - cfg.minimo)) * 100 : 0;

      entradaNumero.max = String(maximoActual);
      entradaRango.max = String(maximoActual);

      if (!estadoEscribiendo[cfg.clave]) {
        entradaNumero.value = String(valorActual);
      }
      entradaRango.value = String(valorSeguro);
      entradaRango.style.setProperty('--porcentaje', `${porcentaje}%`);
    });

    ['alquilerReferencia', 'costosAdicionales'].forEach((clave) => {
      const entrada = referencias.directos[clave];
      if (document.activeElement !== entrada) {
        entrada.value = String(estado[clave]);
      }
    });

    referencias.botonesAtajos.forEach((boton) => {
      const coincide = Number(estado.mesSalida) === Number(boton.dataset.atajoSalida);
      boton.className = `chip-selector h-8 px-2 text-center truncate ${
        coincide ? 'active' : ''
      }`;
    });
  }

  /**
   * Abre o cierra el panel lateral en pantallas móviles y tabletas.
   */
  function alternarBarraLateralMovil(abierta) {
    if (!referencias.panelLateral || !referencias.fondoMovil) return;
    if (abierta) {
      referencias.fondoMovil.classList.remove('hidden');
      referencias.panelLateral.classList.remove('-translate-x-full');
      referencias.panelLateral.classList.add('translate-x-0');
      document.body.classList.add('overflow-hidden');
    } else {
      referencias.fondoMovil.classList.add('hidden');
      referencias.panelLateral.classList.add('-translate-x-full');
      referencias.panelLateral.classList.remove('translate-x-0');
      document.body.classList.remove('overflow-hidden');
    }
  }

  espacio.barraLateral = {
    inicializarBarraLateral,
    sincronizarBarraLateral,
    alternarBarraLateralMovil,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
