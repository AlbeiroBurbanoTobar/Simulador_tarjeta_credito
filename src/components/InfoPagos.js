import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { Lucide } from "@react-native-vector-icons/lucide";
import { ANCHO_ESCRITORIO, colores, estiloTarjeta, fuente } from "../tema";

const ITEMS = [
  {
    icono: "credit-card",
    titulo: "Primera Cuota",
    texto: "Pagas solo el valor a capital.",
  },
  {
    icono: "calendar",
    titulo: "Segunda Cuota",
    texto: "Pagas el valor a capital + los intereses del mes uno y del mes dos.",
  },
  {
    icono: "trending-down",
    titulo: "A partir de la Tercera Cuota",
    texto:
      "La cuota disminuye mes a mes si no realizas nuevas compras, debido a que los intereses se liquidan sobre el saldo de la obligación.",
  },
  {
    icono: "dollar-sign",
    titulo: "Tercer Mes en Adelante",
    texto: "El valor de las cuotas corresponde al capital + los intereses de cada mes.",
  },
];

/**
 * Explica cómo se calcula cada cuota del plan de pagos.
 */
const InfoPagos = () => {
  const { width } = useWindowDimensions();
  const grande = width > ANCHO_ESCRITORIO;

  return (
    <View style={styles.tarjeta}>
      <View style={styles.encabezado}>
        <Lucide name="info" size={22} color={colores.texto} />
        <Text
          role="heading"
          aria-level={2}
          style={[styles.titulo, { fontSize: grande ? 24 : 19 }]}
        >
          Información de Pagos
        </Text>
      </View>
      <View style={styles.lista}>
        {ITEMS.map(({ icono, titulo, texto }) => (
          <View key={titulo} style={[styles.item, { flexBasis: grande ? "45%" : "100%" }]}>
            <View style={styles.icono}>
              <Lucide name={icono} size={21} color={colores.texto} />
            </View>
            <View style={styles.cuerpo}>
              <Text role="heading" aria-level={3} style={styles.itemTitulo}>
                {titulo}
              </Text>
              <Text style={styles.itemTexto}>{texto}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  tarjeta: { ...estiloTarjeta, maxWidth: 840 },
  encabezado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    backgroundColor: "#000",
  },
  titulo: { flexShrink: 1, fontFamily: fuente, fontWeight: "bold", color: colores.texto },
  lista: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 20,
    columnGap: 30,
    paddingHorizontal: 10,
  },
  item: { flexGrow: 1, flexShrink: 1, flexDirection: "row", gap: 15 },
  icono: {
    alignItems: "center",
    justifyContent: "center",
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#3a3a3a",
  },
  cuerpo: { flex: 1 },
  itemTitulo: {
    marginBottom: 4,
    fontFamily: fuente,
    fontSize: 16,
    fontWeight: "bold",
    color: colores.texto,
  },
  itemTexto: { fontFamily: fuente, fontSize: 14.4, color: colores.textoSuave },
});

export default InfoPagos;
