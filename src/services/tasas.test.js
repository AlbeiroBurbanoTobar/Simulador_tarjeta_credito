import { actualizarTasas, eaAMensual, obtenerTasasBancos } from './tasas';

const fetchOriginal = global.fetch;
afterEach(() => {
  global.fetch = fetchOriginal;
});

const responder = (datos) => ({ ok: true, json: async () => datos });
const guardadas = { fechaCorte: '2026-10-09', bancos: [{ nombre: 'Guardado' }] };

test('convierte efectiva anual a mensual vencida', () => {
  expect(eaAMensual(12.68250301)).toBeCloseTo(1, 6);
});

test('si el corte no ha cambiado no repite la consulta lenta', async () => {
  global.fetch = jest.fn(async () => responder([{ corte: '2026-10-09T00:00:00.000' }]));

  expect(await obtenerTasasBancos(guardadas)).toBe(guardadas);
  expect(global.fetch).toHaveBeenCalledTimes(1);
});

// Simula la copia publicada en GitHub (null: no disponible) y el último corte de la API
const simularFuentes = (cortePublicado, corteApi) => {
  global.fetch = jest.fn(async (url) => {
    if (url.includes('raw.githubusercontent.com')) {
      return cortePublicado
        ? responder({ fechaCorte: cortePublicado, bancos: [{ nombre: 'Publicado' }] })
        : { ok: false, status: 404 };
    }
    if (!corteApi) throw new Error('sin red');
    if (url.includes('max%28fecha_corte%29')) {
      return responder([{ corte: `${corteApi}T00:00:00.000` }]);
    }
    return responder([{ nombre_entidad: 'API', tasa_ea: '28.56' }]);
  });
};

// Las tasas que se van mostrando, en orden
const mostradas = async () => {
  const lista = [];
  await actualizarTasas(guardadas, (t) => lista.push(`${t.bancos[0].nombre} ${t.fechaCorte}`));
  return lista;
};

test('si la copia publicada está al día no hace la consulta lenta', async () => {
  simularFuentes('2026-10-16', '2026-10-16');

  expect(await mostradas()).toEqual(['Publicado 2026-10-16']);
  expect(global.fetch).toHaveBeenCalledTimes(2);
});

test('si la copia publicada está atrasada la muestra y luego usa la API', async () => {
  simularFuentes('2026-10-16', '2026-10-23');

  expect(await mostradas()).toEqual(['Publicado 2026-10-16', 'API 2026-10-23']);
});

test('no reemplaza las tasas incluidas por una copia más antigua', async () => {
  simularFuentes('2026-10-02', '2026-10-09');

  expect(await mostradas()).toEqual([]);
});

test('si la copia publicada no está disponible usa la API', async () => {
  simularFuentes(null, '2026-10-16');

  expect(await mostradas()).toEqual(['API 2026-10-16']);
});

test('si la API falla conserva la copia publicada', async () => {
  simularFuentes('2026-10-16', null);
  const alActualizar = jest.fn();

  await expect(actualizarTasas(guardadas, alActualizar)).rejects.toThrow('sin red');
  expect(alActualizar).toHaveBeenCalledTimes(1);
});
