(function (espacio) {
  'use strict';

  const { obtenerIconoSvg } = espacio.iconos;
  const { atributoMontoRecortable } = espacio.gestorMontos;

  const ESTILOS_POR_TIPO = {
    predeterminado: { color: 'var(--text-primary)', iconoColor: 'var(--text-muted)' },
    advertencia: { color: 'var(--warning-text)', iconoColor: 'var(--warning)' },
    informativo: { color: 'var(--success-text)', iconoColor: 'var(--success)' },
    peligro: { color: 'var(--danger-text)', iconoColor: 'var(--danger)' },
  };

  /**
   * Genera el HTML de una tarjeta de indicador clave (KPI).
   */
  function renderizarTarjetaIndicador({ icono, etiqueta, valor, pista, tipoColor = 'predeterminado' }) {
    const estilo = ESTILOS_POR_TIPO[tipoColor] || ESTILOS_POR_TIPO.predeterminado;

    return `
      <div class="group-card p-4 sm:px-5 sm:py-4 flex flex-col justify-between min-w-0">
        <div class="flex items-center justify-between text-[12.5px] font-medium" style="color: var(--text-secondary)">
          <span class="truncate">${etiqueta}</span>
          ${obtenerIconoSvg(icono, 'w-4 h-4 ml-1.5', `color: ${estilo.iconoColor}`)}
        </div>
        <p
          ${atributoMontoRecortable(valor)}
          class="text-[22px] sm:text-[24px] font-semibold mt-1.5 tabular-nums leading-tight tracking-tight whitespace-nowrap truncate"
          style="color: ${estilo.color}"
        >
          ${valor}
        </p>
        <p class="text-[12px] mt-1 leading-snug" style="color: var(--text-muted)">
          ${pista}
        </p>
      </div>
    `;
  }

  espacio.tarjetaIndicador = {
    renderizarTarjetaIndicador,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
