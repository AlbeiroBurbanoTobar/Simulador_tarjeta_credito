import { act, render, screen, userEvent, waitFor, within } from '@testing-library/react-native';
import App from './App';

// Sin el mock, SafeAreaProvider espera medidas nativas y no muestra nada
jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default
);

// Copia de un corte anterior al que responde la API
jest.mock('./services/tasasGuardadas.json', () => ({
  fechaCorte: '2026-10-02',
  bancos: [{ nombre: 'Banco Guardado', tasaEA: 12.6825, tasaMV: 1 }],
}));

// Respuestas simuladas de datos.gov.co para no depender de la red
const respuestaApi = (url) => {
  // Copia que se publica a diario
  if (url.includes('raw.githubusercontent.com')) {
    return {
      fechaCorte: '2026-10-09',
      bancos: [
        { nombre: 'Banco Uno', tasaEA: 18, tasaMV: 1.3888 },
        { nombre: 'Banco Dos', tasaEA: 28.56, tasaMV: 2.1156 },
      ],
    };
  }
  if (url.includes('pare-7x5i')) {
    return [{
      vigencia_desde: '2026-10-01T00:00:00.000',
      vigencia_hasta: '2026-10-31T00:00:00.000',
      interes_bancario_corriente: '19.06%',
      modalidad: 'CONSUMO Y ORDINARIO',
    }];
  }
  if (url.includes('max%28fecha_corte%29')) {
    return [{ corte: '2026-10-09T00:00:00.000' }];
  }
  throw new Error(`Consulta inesperada: ${url}`);
};

const fetchOriginal = global.fetch;
let user;

beforeEach(() => {
  jest.useFakeTimers();
  user = userEvent.setup();
  global.fetch = jest.fn((url) =>
    Promise.resolve({ ok: true, json: () => Promise.resolve(respuestaApi(url)) })
  );
});

afterEach(() => {
  global.fetch = fetchOriginal;
  jest.useRealTimers();
});

// Renderiza la app y espera a que carguen las tasas de referencia
const renderApp = async () => {
  await render(<App />);
  await screen.findByText(/corte 09\/10\/2026/i);
  await screen.findByText(/tasa de usura vigente/i);
};

const calcular = () => user.press(screen.getByRole('button', { name: /calcular/i }));

const llenarFormulario = async (monto, cuotas, tasa) => {
  await user.type(screen.getByLabelText(/monto total/i), monto);
  await user.type(screen.getByLabelText(/número de cuotas/i), cuotas);
  await user.type(screen.getByLabelText(/tasa de interés/i), tasa);
  await calcular();
};

test('muestra el nombre de la app en el encabezado', async () => {
  await renderApp();

  expect(screen.getByText('Simulador de Crédito')).toBeOnTheScreen();
});

test('acepta montos de un millón o más y formatea con puntos', async () => {
  await renderApp();
  await llenarFormulario('1200000', '6', '2');

  expect(screen.getByLabelText(/monto total/i)).toHaveDisplayValue('1.200.000');
  expect(screen.getByText('Plan de Pagos')).toBeOnTheScreen();
  const filas = screen.getAllByTestId('fila-cuota');
  expect(filas).toHaveLength(6);
  expect(within(filas[0]).getAllByText('$200.000')).toHaveLength(2);
});

test('muestra el resumen del ejemplo del README', async () => {
  await renderApp();
  await llenarFormulario('1200000', '6', '2.06');

  expect(screen.getByText('$1.286.520')).toBeOnTheScreen();
  expect(screen.getByText('$86.520')).toBeOnTheScreen();
});

test('cobra intereses a 1 cuota si la tarjeta los cobra desde la compra', async () => {
  await renderApp();
  await llenarFormulario('1000000', '1', '2');
  expect(screen.queryByText('$20.000')).toBeNull();

  const casilla = screen.getByRole('checkbox', { name: /desde la compra/i });
  await user.press(casilla);
  // El plan anterior ya no corresponde a los datos
  expect(screen.queryByText('Plan de Pagos')).toBeNull();
  await calcular();
  expect(screen.getAllByText('$20.000').length).toBeGreaterThan(0);

  await user.press(screen.getByRole('button', { name: /limpiar/i }));
  expect(casilla).not.toBeChecked();
});

test('acepta la tasa con coma decimal', async () => {
  await renderApp();
  await llenarFormulario('1200000', '6', '2,06');

  expect(screen.getByText('$1.286.520')).toBeOnTheScreen();
});

test('muestra un error con 0 cuotas', async () => {
  await renderApp();
  await llenarFormulario('600000', '0', '2');

  expect(screen.getByText(/el número de cuotas debe ser/i)).toBeOnTheScreen();
  expect(screen.queryByText('Plan de Pagos')).toBeNull();
});

test('limpiar borra el formulario y el plan', async () => {
  await renderApp();
  await llenarFormulario('600000', '6', '2');
  expect(screen.getByText('Plan de Pagos')).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: /limpiar/i }));

  expect(screen.getByLabelText(/monto total/i)).toHaveDisplayValue('');
  expect(screen.queryByText('Plan de Pagos')).toBeNull();
});

test('elegir un banco llena la tasa mensual con su tasa plena', async () => {
  await renderApp();
  await user.press(screen.getByRole('button', { name: /^banco:/i }));
  await user.press(screen.getByRole('button', { name: /banco dos/i }));

  expect(screen.getByLabelText(/tasa de interés/i)).toHaveDisplayValue('2.1156');
  expect(screen.getByText(/corte 09\/10\/2026/i)).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: /^banco: banco dos/i })).toBeOnTheScreen();
});

test('el buscador filtra los bancos en vivo y permite elegir uno', async () => {
  await renderApp();
  await user.press(screen.getByRole('button', { name: /^banco:/i }));
  const buscador = screen.getByLabelText('Buscar banco');
  expect(screen.getByTestId('panel-bancos')).toHaveStyle({ height: '80%' });

  await user.type(buscador, 'xyz');
  expect(screen.getByText(/no hay bancos que coincidan con "xyz"/i)).toBeOnTheScreen();
  // Ocupa la pantalla desde arriba, para que el teclado no tape los resultados
  expect(screen.getByTestId('panel-bancos')).toHaveStyle({ flex: 1, height: 'auto' });

  await user.press(screen.getByRole('button', { name: /borrar búsqueda/i }));
  expect(screen.getByRole('button', { name: /^banco uno/i })).toBeOnTheScreen();

  await user.type(buscador, 'DÓS');
  expect(screen.queryByRole('button', { name: /^banco uno/i })).toBeNull();
  await user.press(screen.getByRole('button', { name: /^banco dos/i }));
  expect(screen.getByLabelText(/tasa de interés/i)).toHaveDisplayValue('2.1156');
});

test('avisa cuando la tasa supera la usura', async () => {
  await renderApp();
  expect(screen.getByText(/2\.12/)).toBeOnTheScreen();

  await user.type(screen.getByLabelText(/tasa de interés/i), '3');
  expect(screen.getByText(/supera la tasa de usura/i)).toBeOnTheScreen();
});

test('la lista de bancos está disponible sin esperar a la API', async () => {
  global.fetch = jest.fn(() => new Promise(() => {}));
  await render(<App />);

  // Solo la nota de usura espera la respuesta
  expect(screen.queryAllByTestId('skeleton', { includeHiddenElements: true })).toHaveLength(1);
  expect(screen.getByText(/corte 02\/10\/2026/i)).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: /^banco:/i }));
  await user.press(screen.getByRole('button', { name: /^banco guardado/i }));
  expect(screen.getByLabelText(/tasa de interés/i)).toHaveDisplayValue('1.0000');
});

test('un corte nuevo no cambia la lista si ya se eligió un banco', async () => {
  const pendientes = [];
  const responder = global.fetch;
  global.fetch = jest.fn(
    (url) => new Promise((resolve) => pendientes.push(() => resolve(responder(url))))
  );
  await render(<App />);
  await user.press(screen.getByRole('button', { name: /^banco:/i }));
  await user.press(screen.getByRole('button', { name: /^banco guardado/i }));

  pendientes.forEach((continuar) => continuar());
  await screen.findByText(/tasa de usura vigente/i);
  await act(async () => {});

  expect(screen.getByRole('button', { name: /^banco: banco guardado/i })).toBeOnTheScreen();
  expect(screen.getByText(/corte 02\/10\/2026/i)).toBeOnTheScreen();
});

test('si la API falla se usan las tasas guardadas', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('sin red')));
  await render(<App />);
  await waitFor(() =>
    expect(screen.queryByTestId('skeleton', { includeHiddenElements: true })).toBeNull()
  );

  await user.press(screen.getByRole('button', { name: /^banco:/i }));
  expect(screen.getByRole('button', { name: /^banco guardado/i })).toBeOnTheScreen();
});

test('el pie enlaza la política de privacidad', async () => {
  await renderApp();

  expect(screen.getByRole('link', { name: /política de privacidad/i })).toBeOnTheScreen();
});
