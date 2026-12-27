import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { formatMoneda } from "../utils/credito";
import { ANCHO_ESCRITORIO, colores, fuente } from "../tema";

const COLUMNAS = [
  { titulo: "Cuota", valor: (c) => String(c.cuota) },
  { titulo: "Valor Cuota", valor: (c) => formatMoneda(c.valorCuota) },
  { titulo: "Abono a Capital", valor: (c) => formatMoneda(c.abonoCapital) },
  { titulo: "Intereses", valor: (c) => formatMoneda(c.intereses) },
  { titulo: "Saldo", valor: (c) => formatMoneda(c.saldo) },
];

// Ancho aproximado de un carácter respecto al tamaño de la letra
const ANCHO_CARACTER = 0.62;
// Espacio a los lados de la tabla: márgenes de la página y de la tarjeta
const MARGENES = 72;

/**
 * Reparte el ancho entre las columnas según su texto más largo y reduce la
 * letra si hace falta, para que los montos grandes no se corten en el teléfono.
 */
const medirTabla = (plan, ancho) => {
  const grande = ancho > ANCHO_ESCRITORIO;
  const relleno = grande ? 10 : 3;
  const largos = COLUMNAS.map(({ titulo, valor }) =>
    Math.max(
      ...titulo.split(" ").map((palabra) => palabra.length),
      ...plan.map((c) => valor(c).length)
    )
  );
  const total = largos.reduce((acc, n) => acc + n, 0);
  const disponible =
    Math.min(ancho - MARGENES, 1040) - COLUMNAS.length * (relleno * 2 + 1);
  const maximo = disponible / (total * ANCHO_CARACTER);

  return {
    relleno,
    fontSize: Math.min(grande ? 14.4 : 11, maximo),
    anchos: largos.map((n) => n * maximo * ANCHO_CARACTER + relleno * 2 + 1),
  };
};

const sumar = (plan, campo) => plan.reduce((acc, c) => acc + c[campo], 0);

/**
 * Tabla con el plan de pagos y su resumen.
 * @param {{plan: Array}} props - Resultado de calcularCuotas.
 */
const PlanPagos = ({ plan }) => {
  const { width } = useWindowDimensions();
  const { relleno, fontSize, anchos } = medirTabla(plan, width);
  const tamano = {
    fontSize,
    paddingHorizontal: relleno,
    paddingVertical: width > ANCHO_ESCRITORIO ? 10 : 4,
  };
  const totalPagado = sumar(plan, "valorCuota");

  const resumen = [
    { titulo: "Total pagado", valor: totalPagado },
    { titulo: "Total intereses", valor: sumar(plan, "intereses") },
    { titulo: "Cuota promedio", valor: totalPagado / plan.length },
  ];

  return (
    <View>
      <Text role="heading" aria-level={2} style={styles.titulo}>
        Plan de Pagos
      </Text>

      <View role="table" aria-label="Plan de pagos" style={styles.tabla}>
        <View role="row" style={styles.fila}>
          {COLUMNAS.map(({ titulo }, columna) => (
            <View
              key={titulo}
              role="columnheader"
              style={[styles.celda, styles.th, { flex: anchos[columna] }]}
            >
              <Text style={[styles.texto, styles.textoTh, tamano]}>{titulo}</Text>
            </View>
          ))}
        </View>
        {plan.map((cuota, i) => (
          <View key={cuota.cuota} role="row" testID="fila-cuota" style={styles.fila}>
            {COLUMNAS.map(({ titulo, valor }, columna) => (
              <View
                key={titulo}
                role="cell"
                style={[
                  styles.celda,
                  i % 2 === 1 && styles.celdaPar,
                  { flex: anchos[columna] },
                ]}
              >
                <Text
                  numberOfLines={1}
                  // Solo iOS y Android: por si el sistema usa letra más grande
                  adjustsFontSizeToFit
                  style={[
                    styles.texto,
                    columna === COLUMNAS.length - 1 && styles.saldo,
                    tamano,
                  ]}
                >
                  {valor(cuota)}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>

      <View style={styles.resumen}>
        {resumen.map(({ titulo, valor }) => (
          <View key={titulo} style={styles.dato}>
            <Text style={styles.datoTitulo}>{titulo}</Text>
            <Text style={styles.datoValor}>{formatMoneda(valor)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  titulo: {
    marginTop: 24,
    fontFamily: fuente,
    fontSize: 24,
    fontWeight: "bold",
    color: colores.texto,
    textAlign: "center",
  },
  tabla: { marginTop: 20, borderTopWidth: 1, borderLeftWidth: 1, borderColor: colores.borde },
  fila: { flexDirection: "row" },
  celda: {
    justifyContent: "center",
    minWidth: 0,
    paddingVertical: 4,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: colores.borde,
    backgroundColor: colores.campo,
  },
  celdaPar: { backgroundColor: colores.tarjeta },
  th: { backgroundColor: colores.borde },
  texto: { fontFamily: fuente, color: colores.textoSuave, textAlign: "center" },
  textoTh: { fontWeight: "bold", color: colores.texto },
  saldo: { fontWeight: "bold", color: colores.acento },
  resumen: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 20 },
  dato: {
    flexGrow: 1,
    flexBasis: 150,
    alignItems: "center",
    padding: 10,
    borderRadius: 5,
    backgroundColor: colores.campo,
  },
  datoTitulo: { fontFamily: fuente, fontSize: 14.4, color: colores.textoSuave },
  datoValor: {
    marginTop: 5,
    fontFamily: fuente,
    fontSize: 19,
    fontWeight: "bold",
    color: colores.acento,
  },
});

export default PlanPagos;
