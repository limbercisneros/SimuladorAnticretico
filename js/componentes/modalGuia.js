(function (espacio) {
  'use strict';

  let raizModal = null;

  /**
   * Construye el modal de guía financiera en el DOM y enlaza el cierre.
   */
  function inicializarModalGuia(contenedor) {
    contenedor.innerHTML = `
      <div id="capa-modal-guia" class="fixed inset-0 z-50 hidden items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm">
        <div class="panel-tarjeta max-w-[500px] w-full p-4 sm:p-5 max-h-[90dvh] overflow-y-auto barra-desplazamiento shadow-2xl">
          <div class="flex items-center justify-between pb-2.5 border-b" style="border-color: var(--border)">
            <div class="flex items-center gap-2">
              <span class="w-6 h-6 rounded-lg grid place-items-center text-[11px]" style="background: var(--info-bg); color: var(--info-text)">
                <i class="fa-solid fa-circle-question"></i>
              </span>
              <h3 class="text-[12.5px] sm:text-[13px] font-extrabold">Lógica Financiera del Anticrético</h3>
            </div>
            <button
              type="button"
              id="boton-cerrar-guia-x"
              class="w-8 h-8 rounded-full grid place-items-center text-[13px] hover:bg-[var(--surface-hover)] active:scale-95"
              aria-label="Cerrar"
            >
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>

          <div class="mt-3 space-y-2.5 text-[11px] sm:text-[11.5px] leading-relaxed" style="color: var(--text-muted)">
            <p>
              El anticrético con crédito bancario no es alquiler ni compra: es un <strong>financiamiento de capital devuelto al 100%</strong>.
            </p>

            <div class="p-2.5 rounded-xl border space-y-1" style="background: var(--surface-2); border-color: var(--border)">
              <h4 class="font-bold text-[11.5px] sm:text-[12px] text-[var(--text)]">Cierre al desocupar:</h4>
              <p>1. El propietario te entrega el 100% del monto acordado.</p>
              <p>2. Cancelas el saldo remanente que le debes al banco.</p>
              <p>3. El sobrante es tu <strong>Dinero Neto Recuperado</strong>.</p>
            </div>

            <div class="p-2.5 rounded-xl border" style="background: var(--warning-bg); border-color: var(--warning-border)">
              <h4 class="font-bold text-[11.5px] sm:text-[12px] mb-0.5" style="color: var(--warning-text)">
                Tu costo real de vivienda:
              </h4>
              <p style="color: var(--text)">
                Son únicamente los <strong>intereses pagados al banco</strong>. Si los intereses mensuales son menores que el alquiler de mercado, estás ahorrando dinero cada mes.
              </p>
            </div>
          </div>

          <div class="mt-3 pt-2.5 border-t flex justify-end" style="border-color: var(--border)">
            <button
              type="button"
              id="boton-cerrar-guia-entendido"
              class="w-full sm:w-auto px-4 py-2 sm:py-1.5 rounded-lg text-[11.5px] sm:text-[11px] font-bold active:scale-95"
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
