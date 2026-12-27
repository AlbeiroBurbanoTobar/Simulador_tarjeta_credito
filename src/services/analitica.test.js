const idOriginal = process.env.EXPO_PUBLIC_GA_ID;
const { __DEV__: devOriginal, window: ventanaOriginal, document: documentoOriginal } = global;
let escuchas;
let agregarScript;
let guardado;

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
  guardado = {};
  global.window = {
    addEventListener: (tipo, fn) => (escuchas[tipo] = fn),
    location: { hostname: 'ejemplo.com' },
    localStorage: {
      getItem: (clave) => guardado[clave] ?? null,
      setItem: (clave, valor) => (guardado[clave] = valor),
    },
  };
  global.document = {
    cookie: '',
    createElement: () => ({}),
    head: { appendChild: agregarScript },
  };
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
  analitica.guardarPermiso(true);
  analitica.iniciarAnalitica();
  analitica.registrarEvento('evento');
  analitica.registrarError(new Error('falla'), 'prueba');

  expect(analitica.hayAnalitica).toBe(false);
  expect(agregarScript).not.toHaveBeenCalled();
  expect(enviados()).toEqual([]);
});

test('con permiso carga Google Analytics y envía eventos y errores', () => {
  const analitica = cargar({ id: 'G-PRUEBA', dev: false });
  analitica.guardarPermiso(true);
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

test('no carga ni envía nada antes de decidir ni al rechazar', () => {
  const analitica = cargar({ id: 'G-PRUEBA', dev: false });
  analitica.iniciarAnalitica();
  analitica.registrarEvento('evento');
  expect(analitica.leerPermiso()).toBeNull();

  analitica.guardarPermiso(false);
  analitica.registrarEvento('evento');
  expect(analitica.leerPermiso()).toBe(false);
  expect(agregarScript).not.toHaveBeenCalled();
  expect(enviados()).toEqual([]);
});

test('recuerda el permiso en la siguiente visita', () => {
  cargar({ id: 'G-PRUEBA', dev: false }).guardarPermiso(true);
  agregarScript.mockClear();

  cargar({ id: 'G-PRUEBA', dev: false }).iniciarAnalitica();
  expect(agregarScript).toHaveBeenCalledTimes(1);
});

test('al retirar el permiso deja de enviar, y al volver a aceptar no carga dos veces', () => {
  const analitica = cargar({ id: 'G-PRUEBA', dev: false });
  analitica.guardarPermiso(true);
  analitica.guardarPermiso(false);
  analitica.registrarEvento('perdido');
  expect(global.window['ga-disable-G-PRUEBA']).toBe(true);

  analitica.guardarPermiso(true);
  analitica.registrarEvento('enviado');
  expect(global.window['ga-disable-G-PRUEBA']).toBe(false);
  expect(agregarScript).toHaveBeenCalledTimes(1);
  expect(enviados().filter(([tipo]) => tipo === 'event')).toEqual([['event', 'enviado', {}]]);
});
