(function (espacio) {
  'use strict';

  const { obtenerIconoSvg } = espacio.iconos;
  let raizModal = null;

  /**
   * Construye el modal de guía financiera en el DOM y enlaza el cierre.
   */
  function inicializarModalGuia(contenedor) {
    contenedor.innerHTML = `
      <div id="capa-modal-guia" class="fixed inset-0 z-50 hidden items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm">
        <div class="panel-tarjeta max-w-[540px] w-full p-4 sm:p-5 max-h-[90dvh] overflow-y-auto barra-desplazamiento shadow-2xl">
          <div class="flex items-center justify-between pb-3 border-b" style="border-color: var(--border)">
            <div class="flex items-center gap-2">
              <span class="w-7 h-7 rounded-lg grid place-items-center" style="background: var(--info-bg); color: var(--info-text)">
                ${obtenerIconoSvg('ayuda', 'w-4 h-4')}
              </span>
              <h3 class="text-[16px] sm:text-[17px] font-extrabold">Lógica Financiera del Anticrético</h3>
            </div>
            <button
              type="button"
              id="boton-cerrar-guia-x"
              class="w-8 h-8 rounded-full grid place-items-center hover:bg-[var(--surface-hover)] active:scale-95"
              aria-label="Cerrar"
            >
              ${obtenerIconoSvg('cerrar', 'w-4 h-4')}
            </button>
          </div>

          <div class="mt-3.5 space-y-3 text-[14px] font-medium leading-relaxed" style="color: var(--text-muted)">
            <p>
              El anticrético con crédito bancario no es alquiler ni compra: es un <strong>financiamiento de capital devuelto al 100%</strong>.
            </p>

            <div class="p-3 rounded-xl border space-y-1.5" style="background: var(--surface-2); border-color: var(--border)">
              <h4 class="font-bold text-[14.5px] text-[var(--text)]">Cierre al desocupar:</h4>
              <p><strong>1.</strong> El propietario te entrega el <strong>100%</strong> del monto acordado.</p>
              <p><strong>2.</strong> Cancelas el saldo remanente que le debes al banco.</p>
              <p><strong>3.</strong> El sobrante es tu <strong>Dinero Neto Recuperado</strong>.</p>
            </div>

            <div class="p-3 rounded-xl border" style="background: var(--warning-bg); border-color: var(--warning-border)">
              <h4 class="font-bold text-[14.5px] mb-1" style="color: var(--warning-text)">
                Tu costo real de vivienda:
              </h4>
              <p style="color: var(--text)">
                Son únicamente los <strong>intereses pagados al banco</strong>. Si los intereses mensuales son menores que el alquiler de mercado, <strong>estás ahorrando dinero cada mes</strong>.
              </p>
            </div>
          </div>

          <div class="mt-4 pt-3 border-t flex justify-end" style="border-color: var(--border)">
            <button
              type="button"
              id="boton-cerrar-guia-entendido"
              class="w-full sm:w-auto px-4 py-2 rounded-lg text-[14px] font-bold active:scale-95"
              style="background: var(--accent); color: var(--accent-contrast)"
            >
              Entendido
            </button>
          </div>
        </div>
      </div>
    `;

    raizModal = contenedor.querySelector('#capa-modal-guia');

    contenedor.querySelector('#boton-cerrar-guia-x').addEventListener('click', () => mostrarModalGuia(false));
    contenedor.querySelector('#boton-cerrar-guia-entendido').addEventListener('click', () => mostrarModalGuia(false));
    raizModal.addEventListener('click', (evento) => {
      if (evento.target === raizModal) {
        mostrarModalGuia(false);
      }
    });
    document.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape' && raizModal && raizModal.classList.contains('flex')) {
        mostrarModalGuia(false);
      }
    });
  }

  /**
   * Muestra u oculta el modal de guía financiera.
   */
  function mostrarModalGuia(abierto) {
    if (!raizModal) return;
    raizModal.classList.toggle('hidden', !abierto);
    raizModal.classList.toggle('flex', abierto);
  }

  espacio.modalGuia = {
    inicializarModalGuia,
    mostrarModalGuia,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
