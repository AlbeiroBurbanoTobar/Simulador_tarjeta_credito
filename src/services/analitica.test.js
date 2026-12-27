const idOriginal = process.env.EXPO_PUBLIC_GA_ID;
const { __DEV__: devOriginal, window: ventanaOriginal, document: documentoOriginal } = global;
let escuchas;
let agregarScript;

// El ID se lee al cargar el módulo
const cargar = ({ id, dev }) => {
  process.env.EXPO_PUBLIC_GA_ID = id;
  global.__DEV__ = dev;
  let modulo;
  jest.isolateModules(() => {
    modulo = require('./analitica.web.js');
  });
  return modulo;
};

const enviados = () => (global.window.dataLayer ?? []).map((args) => Array.from(args));

beforeEach(() => {
  escuchas = {};
  agregarScript = jest.fn();
  global.window = { addEventListener: (tipo, fn) => (escuchas[tipo] = fn) };
  global.document = { createElement: () => ({}), head: { appendChild: agregarScript } };
});

afterEach(() => {
  global.window = ventanaOriginal;
  global.document = documentoOriginal;
  global.__DEV__ = devOriginal;
  if (idOriginal === undefined) delete process.env.EXPO_PUBLIC_GA_ID;
  else process.env.EXPO_PUBLIC_GA_ID = idOriginal;
});

test.each([
  ['sin ID', { id: '', dev: false }],
  ['en desarrollo', { id: 'G-PRUEBA', dev: true }],
])('no carga ni envía nada %s', (_, opciones) => {
  const analitica = cargar(opciones);
  analitica.iniciarAnalitica();
  analitica.registrarEvento('evento');
  analitica.registrarError(new Error('falla'), 'prueba');

  expect(agregarScript).not.toHaveBeenCalled();
  expect(enviados()).toEqual([]);
});

test('en producción carga Google Analytics y envía eventos y errores', () => {
  const analitica = cargar({ id: 'G-PRUEBA', dev: false });
  analitica.iniciarAnalitica();
  analitica.registrarEvento('evento', { a: 1 });
  analitica.registrarError(new Error('x'.repeat(200)), 'prueba');
  escuchas.error({ error: new Error('falla') });

  expect(agregarScript).toHaveBeenCalledWith(
    expect.objectContaining({ src: 'https://www.googletagmanager.com/gtag/js?id=G-PRUEBA' })
  );
  const eventos = enviados().filter(([tipo]) => tipo === 'event');
  expect(eventos[0]).toEqual(['event', 'evento', { a: 1 }]);
  expect(eventos[1][2].description).toHaveLength(100);
  expect(eventos[2]).toEqual(['event', 'exception', { description: 'web: falla', fatal: true }]);
});
