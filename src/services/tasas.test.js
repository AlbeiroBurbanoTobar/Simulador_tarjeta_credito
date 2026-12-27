import { eaAMensual } from './tasas';

test('convierte efectiva anual a mensual vencida', () => {
  expect(eaAMensual(12.68250301)).toBeCloseTo(1, 6);
});
