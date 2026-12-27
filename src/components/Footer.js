import { Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { FontAwesome } from "@react-native-vector-icons/fontawesome";
import { colores, estiloTarjeta, fuente } from "../tema";

// TODO: completar los enlaces que están vacíos; los que no tengan URL no se muestran
const REDES = [
  { nombre: "GitHub", icono: "github", url: "https://github.com/AlbeiroBurbanoTobar" },
  { nombre: "LinkedIn", icono: "linkedin", url: "" },
  { nombre: "Correo", icono: "envelope", url: "mailto:albeirojbt@gmail.com" },
  { nombre: "Stack Overflow", icono: "stack-overflow", url: "" },
  { nombre: "Reddit", icono: "reddit", url: "" },
];

// En web se genera un <a> real; en móvil se abre con la app que corresponda
const propsEnlace = (url) =>
  Platform.OS === "web"
    ? {
        href: url,
        ...(url.startsWith("http") && {
          hrefAttrs: { target: "_blank", rel: "noopener noreferrer" },
        }),
      }
    : { onPress: () => Linking.openURL(url).catch(() => {}) };

/**
 * Pie de página con el autor y sus redes.
 */
const Footer = () => (
  <View style={styles.tarjeta}>
    <Text role="heading" aria-level={2} style={styles.titulo}>
      Desarrollado por:
    </Text>
    <Text style={styles.autor}>Albeiro J. Burbano Tobar</Text>
    <Text style={styles.redesTitulo}>Encuéntrame en:</Text>
    <View style={styles.redes}>
      {REDES.filter((red) => red.url).map(({ nombre, icono, url }) => (
        <Pressable
          key={nombre}
          role="link"
          aria-label={nombre}
          hitSlop={8}
          {...propsEnlace(url)}
        >
          {({ pressed, hovered }) => (
            <FontAwesome
              name={icono}
              size={26}
              color={pressed || hovered ? colores.acento : colores.texto}
            />
          )}
        </Pressable>
      ))}
    </View>
  </View>
);

const styles = StyleSheet.create({
  tarjeta: { ...estiloTarjeta, maxWidth: 440, marginTop: 30, alignItems: "center" },
  titulo: {
    marginVertical: 10,
    fontFamily: fuente,
    fontSize: 19,
    fontWeight: "bold",
    color: colores.texto,
  },
  autor: { marginVertical: 12, fontFamily: fuente, fontSize: 16, color: "#aaa" },
  redesTitulo: {
    marginVertical: 12,
    fontFamily: fuente,
    fontSize: 14.4,
    color: colores.texto,
  },
  redes: { flexDirection: "row", gap: 16 },
});

export default Footer;
