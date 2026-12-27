import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { Lucide } from "@react-native-vector-icons/lucide";
import { formatMoneda } from "../utils/credito";
import {
  ANCHO_PAGINA,
  ANCHO_TABLETA,
  colores,
  estiloTarjeta,
  RADIO_ETIQUETA,
  tipografia,
} from "../tema";

const COLUMNAS = [
  { titulo: "Cuota", valor: (c) => String(c.cuota) },
  { titulo: "Valor Cuota", valor: (c) => formatMoneda(c.valorCuota) },
  { titulo: "Abono a Capital", valor: (c) => formatMoneda(c.abonoCapital) },
  { titulo: "Intereses", valor: (c) => formatMoneda(c.intereses) },
  { titulo: "Saldo", valor: (c) => formatMoneda(c.saldo) },
];

// Columna que se resalta: lo que se paga cada mes
const COLUMNA_VALOR = 1;

// Ancho aproximado de un carácter respecto al tamaño de la letra
const ANCHO_CARACTER = 0.64;

/**
 * Reparte el ancho entre las columnas según su texto más largo y reduce la
 * letra si hace falta, para que los montos grandes no se corten en el teléfono.
 */
const medirTabla = (plan, ancho) => {
  const relleno = ancho > ANCHO_TABLETA ? 16 : 4;
  const largos = COLUMNAS.map(({ titulo, valor }) =>
    Math.max(
      ...titulo.split(" ").map((palabra) => palabra.length),
      ...plan.map((c) => valor(c).length)
    )
  );
  const total = largos.reduce((acc, n) => acc + n, 0);
  const maximo =
    (ancho - COLUMNAS.length * relleno * 2) / (total * ANCHO_CARACTER);

  return {
    relleno,
    fontSize: Math.min(14, maximo),
    anchos: largos.map((n) => n * maximo * ANCHO_CARACTER + relleno * 2),
  };
};

const sumar = (plan, campo) => plan.reduce((acc, c) => acc + c[campo], 0);

/**
 * Dato principal del resumen: icono, valor grande, nombre y explicación.
 */
const Dato = ({ icono, titulo, detalle, valor, ancho }) => {
  const texto = formatMoneda(valor);
  // Reduce el valor si no cabe en una línea
  const fontSize = Math.min(40, ancho / (texto.length * ANCHO_CARACTER));

  return (
    <View style={{ width: ancho }}>
      <Lucide name={icono} size={24} color={colores.acento} />
      <Text style={[styles.valor, { fontSize }]}>{texto}</Text>
      <Text style={tipografia.destacado}>{titulo}</Text>
      <Text style={tipografia.nota}>{detalle}</Text>
    </View>
  );
};

/**
 * Resumen y tabla del plan de pagos.
 * @param {{plan: Array}} props - Resultado de calcularCuotas.
 */
const PlanPagos = ({ plan }) => {
  const { width } = useWindowDimensions();
  const tableta = width > ANCHO_TABLETA;
  const contenido = Math.min(width - 32, ANCHO_PAGINA);
  const padding = tableta ? 24 : 12;
  // Ancho interior de la tarjeta: sin relleno ni bordes
  const { relleno, fontSize, anchos } = medirTabla(plan, contenido - padding * 2 - 2);
  const celda = (columna) => ({ flex: anchos[columna], paddingHorizontal: relleno });
  const anchoDato = tableta ? (contenido - 64) / 3 : contenido;
  const totalPagado = sumar(plan, "valorCuota");

  return (
    <View>
      <Text style={styles.rotulo}>Resultado</Text>
      <Text
        role="heading"
        aria-level={2}
        style={tableta ? tipografia.titulo : tipografia.subtitulo}
      >
        Plan de Pagos
      </Text>

      <View style={[styles.resumen, tableta && styles.resumenFila]}>
        <Dato
          icono="wallet"
          titulo="Total pagado"
          detalle="Capital más intereses"
          valor={totalPagado}
          ancho={anchoDato}
        />
        <Dato
          icono="percent"
          titulo="Total intereses"
          detalle="Lo que cuesta pagar a cuotas"
          valor={sumar(plan, "intereses")}
          ancho={anchoDato}
        />
        <Dato
          icono="calendar"
          titulo="Cuota promedio"
          detalle="Total pagado entre el número de cuotas"
          valor={totalPagado / plan.length}
          ancho={anchoDato}
        />
      </View>

      <View style={[styles.tarjeta, { padding }]}>
        <View role="table" aria-label="Plan de pagos">
          <View role="row" style={[styles.fila, styles.encabezado]}>
            {COLUMNAS.map(({ titulo }, columna) => (
              <View key={titulo} role="columnheader" style={celda(columna)}>
                <Text
                  style={[
                    tipografia.rotulo,
                    columna > 0 && styles.derecha,
                    !tableta && {
                      fontSize: Math.min(9, fontSize * 0.9),
                      lineHeight: 13,
                      letterSpacing: 0.2,
                    },
                  ]}
                >
                  {titulo}
                </Text>
              </View>
            ))}
          </View>
          {plan.map((cuota, i) => (
            <View
              key={cuota.cuota}
              role="row"
              testID="fila-cuota"
              style={[styles.fila, i > 0 && styles.separador]}
            >
              {COLUMNAS.map(({ titulo, valor }, columna) => (
                <View key={titulo} role="cell" style={celda(columna)}>
                  <Text
                    numberOfLines={1}
                    // Solo iOS y Android: por si el sistema usa letra más grande
                    adjustsFontSizeToFit
                    style={[
                      styles.texto,
                      columna > 0 && styles.derecha,
                      columna === COLUMNA_VALOR && styles.textoValor,
                      { fontSize },
                    ]}
                  >
                    {valor(cuota)}
                  </Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  rotulo: { ...tipografia.rotulo, marginBottom: 24 },
  resumen: { gap: 32, marginVertical: 32 },
  resumenFila: { flexDirection: "row", marginVertical: 40 },
  valor: { ...tipografia.titulo, marginTop: 8, marginBottom: 8 },
  tarjeta: estiloTarjeta,
  fila: { flexDirection: "row", alignItems: "center", paddingVertical: 10 },
  encabezado: { borderRadius: RADIO_ETIQUETA, backgroundColor: colores.elevado },
  separador: { borderTopWidth: 1, borderColor: colores.elevado },
  texto: { ...tipografia.nota, letterSpacing: 0, fontVariant: ["tabular-nums"] },
  textoValor: { fontFamily: tipografia.etiqueta.fontFamily, color: colores.texto },
  derecha: { textAlign: "right" },
});

export default PlanPagos;
