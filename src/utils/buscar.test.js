import { buscarBancos } from './buscar';

// Nombres tal como los publica datos.gov.co
const BANCOS = [
  'AV Villas',
  'Banagrario',
  'Banco Caja Social S.A.',
  'Banco de Bogotá',
  'Bancolombia',
  'BBVA Colombia',
  'Coltefinanciera',
  'Itaú',
  'Nu Colombia C.F.',
].map((nombre) => ({ nombre }));
const nombres = (busqueda) => buscarBancos(BANCOS, busqueda).map((b) => b.nombre);

test('busca sin importar tildes, mayúsculas ni orden', () => {
  expect(nombres('BOGOTA')).toEqual(['Banco de Bogotá']);
  expect(nombres('bogotá banco')).toEqual(['Banco de Bogotá']);
  expect(nombres('itau')).toEqual(['Itaú']);
});

test.each([
  ['banco bbva', 'BBVA Colombia'],
  ['banco agrario', 'Banagrario'],
  ['Banco AV Villas', 'AV Villas'],
  ['nubank', 'Nu Colombia C.F.'],
  ['nu bank', 'Nu Colombia C.F.'],
])('encuentra "%s" aunque el nombre registrado sea otro', (busqueda, nombre) => {
  expect(nombres(busqueda)).toEqual([nombre]);
});

test('pone primero los nombres que empiezan por lo escrito', () => {
  expect(nombres('co').slice(0, 3)).toEqual([
    'Coltefinanciera',
    'BBVA Colombia',
    'Nu Colombia C.F.',
  ]);
});

test('sin búsqueda devuelve todos y sin coincidencias, ninguno', () => {
  expect(nombres('  ')).toHaveLength(BANCOS.length);
  expect(nombres('xyz')).toEqual([]);
  expect(nombres('banco xyz')).toEqual([]);
});
