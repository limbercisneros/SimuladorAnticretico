(function (espacio) {
  'use strict';

  const ESTILOS_POR_TIPO = {
    predeterminado: { color: 'var(--text)', borde: 'var(--border)' },
    advertencia: { color: 'var(--warning-text)', borde: 'var(--warning-border)' },
    informativo: { color: 'var(--info-text)', borde: 'var(--info-border)' },
    peligro: { color: 'var(--danger-text)', borde: 'var(--danger-border)' },
  };

  /**
   * Genera el HTML de una tarjeta de indicador clave (KPI).
   */
  function renderizarTarjetaIndicador({ icono, etiqueta, valor, pista, tipoColor = 'predeterminado' }) {
    const estilo = ESTILOS_POR_TIPO[tipoColor] || ESTILOS_POR_TIPO.predeterminado;

    return `
      <div class="panel-tarjeta p-3.5 sm:p-4 flex flex-col justify-between">
        <div class="flex items-center justify-between text-[13.5px] sm:text-[14px] font-bold" style="color: var(--text-muted)">
          <span class="truncate">${etiqueta}</span>
          <i class="${icono} text-[14px] shrink-0 ml-1.5" style="color: ${estilo.color}"></i>
        </div>
        <p class="text-[22px] sm:text-[26px] font-extrabold mt-1.5 tabular-nums leading-tight tracking-tight" style="color: ${estilo.color}">
          ${valor}
        </p>
        <p class="text-[12.5px] font-medium mt-1.5 leading-snug" style="color: var(--text-subtle)">
          ${pista}
        </p>
      </div>
    `;
  }

  espacio.tarjetaIndicador = {
    renderizarTarjetaIndicador,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
