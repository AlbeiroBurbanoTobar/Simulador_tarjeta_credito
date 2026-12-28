import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { Lucide } from "@react-native-vector-icons/lucide";
import { ANCHO_TABLETA, colores, estiloTarjeta, tipografia } from "../tema";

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
  {
    icono: "circle-check",
    titulo: "Compras a 1 Cuota",
    texto: "Pagas solo el valor de la compra, sin intereses.",
  },
  {
    icono: "clock",
    titulo: "Si tu Tarjeta Cobra desde la Compra",
    texto:
      "Todas las cuotas incluyen los intereses del mes sobre el saldo, también la primera y las compras a 1 cuota. Marca esa opción en el formulario.",
  },
];

/**
 * Explica cómo se calcula cada cuota del plan de pagos.
 */
const InfoPagos = () => {
  const { width } = useWindowDimensions();
  const tableta = width > ANCHO_TABLETA;

  return (
    <View>
      <Text style={styles.rotulo}>Cómo funciona</Text>
      <Text
        role="heading"
        aria-level={2}
        style={tableta ? tipografia.titulo : tipografia.subtitulo}
      >
        Información de Pagos
      </Text>
      <View style={styles.lista}>
        {ITEMS.map(({ icono, titulo, texto }) => (
          <View key={titulo} style={[styles.item, { flexBasis: tableta ? "40%" : "100%" }]}>
            <Lucide name={icono} size={24} color={colores.acento} />
            <Text role="heading" aria-level={3} style={styles.itemTitulo}>
              {titulo}
            </Text>
            <Text style={tipografia.nota}>{texto}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  rotulo: { ...tipografia.rotulo, marginBottom: 24 },
  lista: { flexDirection: "row", flexWrap: "wrap", gap: 16, marginTop: 32 },
  item: { ...estiloTarjeta, width: "auto", flexGrow: 1, padding: 24 },
  itemTitulo: { ...tipografia.destacado, marginTop: 16, marginBottom: 4 },
});

export default InfoPagos;
