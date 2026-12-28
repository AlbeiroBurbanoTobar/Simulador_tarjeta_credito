/**
 * Actualiza la copia de las tasas que se incluye en la app. Se ejecuta antes de
 * generar la web y a diario en GitHub Actions. Si datos.gov.co falla o tarda, se
 * conserva la copia anterior; con --estricto, además termina con error.
 */
import { writeFile } from "node:fs/promises";
import { obtenerTasasBancos } from "../src/services/tasas.js";

const ARCHIVO = new URL("../src/services/tasasGuardadas.json", import.meta.url);
const estricto = process.argv.includes("--estricto");
// La tarea diaria puede esperar más: nadie está pendiente de ella
const ESPERA_MAXIMA = estricto ? 180_000 : 60_000;

let codigo = 0;

try {
  const datos = await Promise.race([
    obtenerTasasBancos(),
    new Promise((_, rechazar) =>
      setTimeout(() => rechazar(new Error("datos.gov.co tardó demasiado")), ESPERA_MAXIMA)
    ),
  ]);
  if (!datos.bancos.length || datos.bancos.some((b) => !Number.isFinite(b.tasaEA))) {
    throw new Error("datos.gov.co devolvió tasas incompletas");
  }
  await writeFile(ARCHIVO, `${JSON.stringify(datos, null, 2)}\n`);
  console.log(`Tasas actualizadas: ${datos.bancos.length} bancos, corte ${datos.fechaCorte}`);
} catch (e) {
  console.warn(`Se conserva la copia anterior de las tasas: ${e.message}`);
  if (estricto) codigo = 1;
}
// Sin esto, el temporizador o una consulta pendiente dejarían el proceso abierto
process.exit(codigo);
