# Simulador Anticrético

Calculadora financiera en HTML, CSS y JavaScript modular para evaluar si conviene financiar un anticrético con crédito bancario frente a alquilar.

## Qué incluye

- Cálculo de amortización con sistema francés (cuota fija mensual, intereses, capital amortizado y saldo deudor).
- Comparación de costo acumulado y ahorro mensual/total frente a un alquiler de referencia, considerando costos adicionales.
- Liquidación contable al mes de salida elegido.
- Cronograma de pagos en vista anual y mensual, con búsqueda por mes y exportación a CSV.
- Vista de análisis de capacidad de pago según ingreso mensual y comparación de hasta tres escenarios guardados.
- Cambio entre tema oscuro y claro.

## Estructura

- `index.html`: punto de entrada.
- `css/entrada.css`: estilos base y directivas de Tailwind.
- `css/estilos.css`: hoja de estilos compilada.
- `js/motorFinanciero.js`: fórmulas financieras, formateo y exportación CSV.
- `js/gestorTema.js`: persistencia y cambio de tema.
- `js/principal.js`: estado general y coordinación de vistas.
- `js/componentes/`: módulos de interfaz (`barraLateral.js`, `barraSuperior.js`, `tarjetaDecision.js`, `comparativaCostos.js`, `tarjetaIndicador.js`, `liquidacionContable.js`, `tablaAmortizacion.js`, `paginaAnalisis.js`, `modalGuia.js`).

## Uso

Para usar la aplicación basta abrir `index.html` en el navegador.

Si modificas clases de Tailwind en `index.html` o en `js/` y necesitas regenerar `css/estilos.css`:

```bash
npm install
npm run compilar-css
```

Para recompilar automáticamente mientras editas:

```bash
npm run observar-css
```
