(function (espacio) {
  'use strict';

  const { ATAJOS_PERMANENCIA, limitarRango } = espacio.motorFinanciero;

  const PARAMETROS_DESLIZANTES = [
    {
      clave: 'monto',
      icono: 'fa-solid fa-money-bill-wave',
      etiqueta: 'Monto Anticrético',
      sufijo: 'Bs',
      minimo: 10000,
      maximo: 1500000,
      paso: 5000,
    },
    {
      clave: 'tasaAnual',
      icono: 'fa-solid fa-percent',
      etiqueta: 'Tasa Anual del Banco',
      sufijo: '%',
      minimo: 0,
      maximo: 25,
      paso: 0.1,
    },
    {
      clave: 'plazoMeses',
      icono: 'fa-regular fa-calendar-days',
      etiqueta: 'Plazo Crédito Total',
      sufijo: 'meses',
      minimo: 6,
      maximo: 180,
      paso: 1,
    },
    {
      clave: 'mesSalida',
      icono: 'fa-solid fa-door-open',
      etiqueta: 'Mes de Salida (Desocupar)',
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

    return `
      <div class="space-y-1">
        <div class="flex items-center justify-between gap-2 text-[13.5px] sm:text-[14px] font-bold" style="color: var(--text-muted)">
          <span class="flex items-center gap-1.5 min-w-0">
            <i class="${config.icono} text-[12px] shrink-0" style="color: var(--accent)"></i>
            <span class="truncate">${config.etiqueta}</span>
          </span>
          <div class="flex items-center gap-1 shrink-0">
            <input
              type="number"
              inputmode="decimal"
              data-campo-numero="${config.clave}"
              value="${valorInicial}"
              min="${config.minimo}"
              max="${maximo}"
              step="${config.paso}"
              class="w-[88px] sm:w-24 h-8 px-2 rounded-lg text-right text-[14px] font-bold tabular-nums outline-none border focus:ring-1"
              style="background: var(--surface-2); border-color: var(--border); color: var(--text); --tw-ring-color: var(--accent)"
            />
            ${config.sufijo ? `<span class="text-[12px] font-semibold" style="color: var(--text-subtle)">${config.sufijo}</span>` : ''}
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
          class="h-7 px-2 rounded-lg text-[10.5px] font-semibold border transition-all text-left truncate active:scale-95"
        >
          ${atajo.etiqueta}
        </button>
      `
    ).join('');

    const htmlDeslizadoresPrincipales = PARAMETROS_DESLIZANTES.slice(0, 3)
      .map((cfg) => crearHtmlDeslizador(cfg, estadoInicial[cfg.clave]))
      .join('');

    const configSalida = PARAMETROS_DESLIZANTES[3];
    const htmlDeslizadorSalida = `
      <div class="p-3 rounded-xl border" style="background: var(--surface-2); border-color: var(--border)">
        ${crearHtmlDeslizador(configSalida, estadoInicial.mesSalida, estadoInicial.plazoMeses)}
        <p class="text-[12px] font-medium mt-1 text-[var(--text-subtle)] leading-snug">
          Al salir: recibes el <strong>100%</strong> y pagas el saldo deudor al banco.
        </p>
      </div>
    `;

    contenedor.innerHTML = `
      <div
        id="fondo-barra-movil"
        class="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden transition-opacity hidden"
        aria-label="Cerrar parámetros"
      ></div>

      <aside
        id="panel-barra-lateral"
        class="contenedor-barra-lateral fixed top-0 bottom-0 left-0 z-50 h-[100dvh] w-[90vw] max-w-[350px] sm:w-[340px] flex flex-col justify-between border-r shadow-2xl lg:shadow-none transition-transform duration-300 ease-out -translate-x-full lg:translate-x-0"
        style="background: var(--sidebar-bg); border-color: var(--border)"
      >
        <div class="p-3.5 border-b flex items-center justify-between gap-2" style="border-color: var(--border)">
          <div class="flex items-center gap-2.5 min-w-0">
            <div
              class="w-8 h-8 rounded-lg grid place-items-center text-[14px] font-bold shrink-0"
              style="background: var(--accent); color: var(--accent-contrast)"
            >
              <i class="fa-solid fa-calculator"></i>
            </div>
            <div class="min-w-0">
              <h1 class="text-[16px] font-extrabold leading-tight truncate">Supuestos del escenario</h1>
              <p class="text-[12px] font-medium truncate" style="color: var(--text-subtle)">Cambia datos; el resultado se actualiza</p>
            </div>
          </div>

          <button
            type="button"
            id="boton-cerrar-movil"
            class="lg:hidden w-9 h-9 rounded-lg grid place-items-center border text-[14px] shrink-0 active:scale-95"
            style="border-color: var(--border); color: var(--text-muted)"
            aria-label="Cerrar"
          >
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div class="p-3.5 flex-1 min-h-0 overflow-y-auto barra-desplazamiento space-y-4">
          <div>
            <label class="text-[12px] font-bold uppercase tracking-wider block mb-2" style="color: var(--text-subtle)">
              Permanencia estimada
            </label>
            <div class="grid grid-cols-2 gap-1.5">
              ${botonesAtajos}
            </div>
          </div>

          <hr style="border-color: var(--border)" />

          ${htmlDeslizadoresPrincipales}
          ${htmlDeslizadorSalida}

          <div class="p-3 rounded-xl border" style="background: var(--info-bg); border-color: var(--info-border)">
            <div class="flex items-center justify-between gap-2 text-[13.5px] sm:text-[14px] font-bold mb-1.5" style="color: var(--info-text)">
              <span class="flex items-center gap-1.5 truncate">
                <i class="fa-solid fa-building-user text-[12px]"></i>
                <span class="truncate">Alquiler Referencia</span>
              </span>
              <div class="flex items-center gap-1 shrink-0">
                <input
                  type="number"
                  inputmode="decimal"
                  data-campo-directo="alquilerReferencia"
                  value="${estadoInicial.alquilerReferencia}"
                  min="0"
                  max="50000"
                  step="100"
                  class="w-[88px] sm:w-24 h-8 px-2 rounded text-right text-[14px] font-bold tabular-nums outline-none border focus:ring-1"
                  style="background: var(--surface); border-color: var(--border); color: var(--text); --tw-ring-color: var(--accent)"
                />
                <span class="text-[12px] font-semibold" style="color: var(--text-subtle)">Bs/m</span>
              </div>
            </div>
            <p class="text-[12px] font-medium text-[var(--text-subtle)] leading-snug">
              Cuánto costaría alquilar este inmueble (calcula tu ahorro neto real).
            </p>
          </div>

          <div class="p-3 rounded-xl border" style="background: var(--surface-2); border-color: var(--border)">
            <div class="flex items-center justify-between gap-2 text-[13.5px] sm:text-[14px] font-bold mb-1.5" style="color: var(--text-muted)">
              <span class="flex items-center gap-1.5 truncate">
                <i class="fa-solid fa-receipt text-[12px]"></i>
                <span class="truncate">Costos adicionales</span>
              </span>
              <div class="flex items-center gap-1 shrink-0">
                <input
                  type="number"
                  inputmode="decimal"
                  data-campo-directo="costosAdicionales"
                  value="${estadoInicial.costosAdicionales}"
                  min="0"
                  max="500000"
                  step="100"
                  class="w-[88px] sm:w-24 h-8 px-2 rounded text-right text-[14px] font-bold tabular-nums outline-none border focus:ring-1"
                  style="background: var(--surface); border-color: var(--border); color: var(--text); --tw-ring-color: var(--accent)"
                />
                <span class="text-[12px] font-semibold" style="color: var(--text-subtle)">Bs</span>
              </div>
            </div>
            <p class="text-[12px] font-medium text-[var(--text-subtle)] leading-snug">
              Notaría, seguro, comisión o penalidad. Déjalo en <strong>0</strong> si no aplica.
            </p>
          </div>
        </div>

        <div class="p-3 border-t space-y-2" style="border-color: var(--border)">
          <button
            type="button"
            id="boton-aplicar-movil"
            class="lg:hidden w-full h-10 rounded-lg text-[14px] font-bold flex items-center justify-center gap-1.5 active:scale-95"
            style="background: var(--accent); color: var(--accent-contrast)"
          >
            <i class="fa-solid fa-check text-[13px]"></i>
            Ver resultado
          </button>
          <button
            type="button"
            id="boton-restablecer"
            class="w-full h-9 rounded-lg border text-[13px] font-bold flex items-center justify-center gap-1.5 transition-all hover:bg-[var(--surface-hover)] active:scale-95"
            style="border-color: var(--border); color: var(--text-muted)"
          >
            <i class="fa-solid fa-arrow-rotate-left text-[12px]"></i>
            Restablecer Valores Iniciales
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
      boton.className = `h-9 sm:h-8 px-2.5 rounded-lg text-[13px] sm:text-[13.5px] font-bold border transition-all text-left truncate active:scale-95 ${
        coincide
          ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]'
          : 'hover:bg-[var(--surface-hover)] text-[var(--text-muted)] border-[var(--border)]'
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
