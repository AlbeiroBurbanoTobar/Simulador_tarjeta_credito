/**
 * Calcula el plan de pagos para una compra con tarjeta de crédito.
 *
 * @param {number} montoTotal - Monto total de la compra.
 * @param {number} numCuotas - Número de cuotas.
 * @param {number} tasaInteres - Tasa de interés mensual en porcentaje.
 * @param {boolean} [desdeCompra] - Si la tarjeta cobra intereses desde la compra:
 *   cada cuota, incluida la primera, paga los del mes sobre el saldo. Por defecto
 *   los del primer mes se cobran en la segunda cuota, y a 1 cuota no se cobran.
 * @returns {Array} Lista de objetos con la información de cada cuota.
 */
export const calcularCuotas = (
  montoTotal,
  numCuotas,
  tasaInteres,
  desdeCompra = false
) => {
  const tasaDecimal = tasaInteres / 100;

  // Abono redondeado; la última cuota absorbe la diferencia para que el saldo cierre en 0
  const valorCapital = Math.round(montoTotal / numCuotas);
  const planPagos = [];
  let saldo = montoTotal;

  for (let i = 1; i <= numCuotas; i++) {
    const abonoCapital = i === numCuotas ? saldo : valorCapital;
    let intereses = 0;

    if (desdeCompra) {
      intereses = saldo * tasaDecimal;
    } else if (i === 1) {
      // Primera cuota: solo capital
      intereses = 0;
    } else if (i === 2) {
      // Segunda cuota: incluye intereses del primer y segundo mes
      const interesesPrimerMes = montoTotal * tasaDecimal;
      const interesesSegundoMes = saldo * tasaDecimal;
      intereses = interesesPrimerMes + interesesSegundoMes;
    } else {
      // Demás cuotas: incluye intereses del saldo
      intereses = saldo * tasaDecimal;
    }

    intereses = Math.round(intereses);
    saldo -= abonoCapital;

    planPagos.push({
      cuota: i,
      valorCuota: abonoCapital + intereses,
      abonoCapital,
      intereses,
      saldo,
    });
  }

  return planPagos;
};

/**
 * Formatea un número con puntos de miles mientras se escribe.
 * @param {string} value - Valor ingresado.
 * @returns {string} Valor formateado con puntos de miles.
 */
export const formatNumber = (value) =>
  value.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/**
 * Formatea un valor como moneda colombiana (puntos de miles, sin decimales).
 * No usa toLocaleString para que el resultado sea igual en iOS, Android y web.
 * @param {number} value - Valor a formatear.
 * @returns {string} Valor con signo de pesos.
 */
export const formatMoneda = (value) =>
  `${value < 0 ? "-" : ""}$${formatNumber(String(Math.abs(Math.round(value))))}`;

/**
 * Formatea una fecha ISO (AAAA-MM-DD) como DD/MM/AAAA.
 */
export const formatFecha = (iso) => iso.split("-").reverse().join("/");

/**
 * Convierte un texto a número. Acepta coma o punto decimal, porque el teclado
 * numérico del teléfono muestra uno u otro según el idioma.
 * @param {string} texto - Texto ingresado.
 * @returns {number} Número, o NaN si está vacío o no es válido.
 */
export const parseDecimal = (texto) =>
  texto.trim() === "" ? NaN : Number(texto.replace(",", "."));

/**
 * Valida los datos del formulario.
 * @returns {string|null} Mensaje de error o null si los datos son válidos.
 */
export const validar = (monto, cuotas, tasa) => {
  if (!(monto > 0)) return "El monto total debe ser mayor que 0.";
  if (!Number.isInteger(cuotas) || cuotas < 1)
    return "El número de cuotas debe ser un entero mayor o igual a 1.";
  if (Number.isNaN(tasa)) return "Ingresa una tasa de interés válida.";
  if (tasa < 0) return "La tasa de interés no puede ser negativa.";
  return null;
};

/**
 * Agrupa un monto en un rango, para las estadísticas de uso.
 * @param {number} monto - Monto en pesos.
 * @returns {string} Rango al que pertenece.
 */
export const rangoMonto = (monto) => {
  if (monto < 200_000) return "menos de 200 mil";
  if (monto < 1_000_000) return "200 mil a 1 millón";
  if (monto < 5_000_000) return "1 a 5 millones";
  if (monto < 20_000_000) return "5 a 20 millones";
  return "20 millones o más";
};
