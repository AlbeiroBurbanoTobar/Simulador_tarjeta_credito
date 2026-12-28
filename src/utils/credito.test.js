import { calcularCuotas, formatMoneda, parseDecimal, rangoMonto, validar } from './credito';

test('el saldo cierra en 0 y los abonos suman el monto aunque no divida exacto', () => {
  const plan = calcularCuotas(1000000, 3, 2);

  expect(plan[plan.length - 1].saldo).toBe(0);
  expect(plan.reduce((acc, c) => acc + c.abonoCapital, 0)).toBe(1000000);
  plan.forEach((c) => expect(c.valorCuota).toBe(c.abonoCapital + c.intereses));
});

test('a 1 cuota no cobra intereses, salvo que la tarjeta los cobre desde la compra', () => {
  expect(calcularCuotas(1000000, 1, 2)).toEqual([
    { cuota: 1, valorCuota: 1000000, abonoCapital: 1000000, intereses: 0, saldo: 0 },
  ]);
  expect(calcularCuotas(1000000, 1, 2, true)).toEqual([
    { cuota: 1, valorCuota: 1020000, abonoCapital: 1000000, intereses: 20000, saldo: 0 },
  ]);
});

test('desde la compra cambia cuándo se cobra el primer mes, no el total', () => {
  const intereses = (plan) => plan.map((c) => c.intereses);

  expect(intereses(calcularCuotas(1200000, 3, 2))).toEqual([0, 40000, 8000]);
  expect(intereses(calcularCuotas(1200000, 3, 2, true))).toEqual([24000, 16000, 8000]);
});

test('interpreta números con coma o punto y rechaza textos no válidos', () => {
  expect(parseDecimal('2,06')).toBe(2.06);
  expect(parseDecimal('2.06')).toBe(2.06);
  expect(parseDecimal('')).toBeNaN();
  expect(parseDecimal('1.2.3')).toBeNaN();
});

test('valida la tasa', () => {
  expect(validar(1000, 2, 0)).toBeNull();
  expect(validar(1000, 2, NaN)).toMatch(/tasa de interés válida/i);
  expect(validar(1000, 2, -1)).toMatch(/no puede ser negativa/i);
});

test('formatea moneda sin decimales', () => {
  expect(formatMoneda(1000)).toBe('$1.000');
  expect(formatMoneda(214420.4)).toBe('$214.420');
  expect(formatMoneda(0)).toBe('$0');
});

test.each([
  [199_999, 'menos de 200 mil'],
  [200_000, '200 mil a 1 millón'],
  [1_000_000, '1 a 5 millones'],
  [5_000_000, '5 a 20 millones'],
  [20_000_000, '20 millones o más'],
])('agrupa el monto %i en un rango', (monto, rango) => {
  expect(rangoMonto(monto)).toBe(rango);
});
