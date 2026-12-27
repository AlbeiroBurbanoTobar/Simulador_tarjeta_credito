// Palabras que la gente escribe aunque no estén en el nombre registrado
// ("Banco BBVA" aparece como "BBVA Colombia")
const PALABRAS_COMUNES = ["banco", "bank", "de", "del", "la", "el"];

// Nombres conocidos que no aparecen en los datos de la Superintendencia
const OTROS_NOMBRES = { "Nu Colombia C.F.": "nubank" };

/**
 * Quita tildes y mayúsculas para comparar textos ("Bogotá" → "bogota").
 */
const normalizar = (texto) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const separar = (texto) => normalizar(texto).split(/\s+/).filter(Boolean);

/**
 * Qué tan buena es una coincidencia: 0 si el nombre empieza por lo escrito,
 * 1 si empieza así otra de sus palabras y 2 si está en medio de una palabra.
 */
const puntuar = (nombre, palabra) => {
  const texto = normalizar(nombre);
  if (texto.startsWith(palabra)) return 0;
  return separar(nombre).some((parte) => parte.startsWith(palabra)) ? 1 : 2;
};

/**
 * Busca bancos por nombre, sin importar tildes, mayúsculas ni el orden de las
 * palabras. Las mejores coincidencias van primero.
 * @param {Array<{nombre: string}>} bancos
 * @param {string} busqueda
 * @returns {Array<{nombre: string}>} Bancos que coinciden; todos si no hay búsqueda.
 */
export const buscarBancos = (bancos, busqueda) => {
  const palabras = separar(busqueda);
  if (palabras.length === 0) return bancos;

  const filtrar = (buscadas) =>
    bancos.filter(({ nombre }) => {
      const texto = normalizar(`${nombre} ${OTROS_NOMBRES[nombre] ?? ""}`);
      return buscadas.every((palabra) => texto.includes(palabra));
    });

  let buscadas = palabras;
  let resultados = filtrar(buscadas);
  if (resultados.length === 0) {
    // Segundo intento sin las palabras comunes
    buscadas = palabras.filter((palabra) => !PALABRAS_COMUNES.includes(palabra));
    if (buscadas.length === 0) return [];
    resultados = filtrar(buscadas);
  }

  return [...resultados].sort(
    (a, b) => puntuar(a.nombre, buscadas[0]) - puntuar(b.nombre, buscadas[0])
  );
};
