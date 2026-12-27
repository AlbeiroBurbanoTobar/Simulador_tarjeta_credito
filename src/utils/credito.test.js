import { calcularCuotas, formatMoneda, parseDecimal, validar } from './credito';

test('el saldo cierra en 0 y los abonos suman el monto aunque no divida exacto', () => {
  const plan = calcularCuotas(1000000, 3, 2);

  expect(plan[plan.length - 1].saldo).toBe(0);
  expect(plan.reduce((acc, c) => acc + c.abonoCapital, 0)).toBe(1000000);
  plan.forEach((c) => expect(c.valorCuota).toBe(c.abonoCapital + c.intereses));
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
