import { Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { FontAwesome } from "@react-native-vector-icons/fontawesome";
import { ANCHO_PAGINA, colores, tipografia } from "../tema";

// TODO: completar los enlaces que están vacíos; los que no tengan URL no se muestran
const REDES = [
  { nombre: "GitHub", icono: "github", url: "https://github.com/AlbeiroBurbanoTobar" },
  { nombre: "LinkedIn", icono: "linkedin", url: "" },
  { nombre: "Correo", icono: "envelope", url: "mailto:aburbano@alicosoft.dev" },
  { nombre: "Stack Overflow", icono: "stack-overflow", url: "" },
  { nombre: "Reddit", icono: "reddit", url: "" },
];

export const URL_PRIVACIDAD = "https://simuladortarjeta.web.app/privacidad.html";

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

const EnlaceTexto = ({ titulo, ...props }) => (
  <Pressable role="link" hitSlop={8} style={styles.enlace} {...props}>
    {({ pressed, hovered }) => (
      <Text
        style={[
          tipografia.nota,
          { color: pressed || hovered ? colores.acento : colores.texto },
        ]}
      >
        {titulo}
      </Text>
    )}
  </Pressable>
);

/**
 * Pie de página con el autor, sus redes y los enlaces legales.
 * @param {{onCookies?: () => void}} props - onCookies abre el aviso de cookies.
 */
const Footer = ({ onCookies }) => (
  <View role="contentinfo" style={styles.pie}>
    <View style={styles.contenido}>
      <View>
        <Text role="heading" aria-level={2} style={styles.rotulo}>
          Desarrollado por
        </Text>
        <Text style={tipografia.etiqueta}>Albeiro J. Burbano Tobar</Text>
      </View>
      <View>
        <Text style={styles.rotulo}>Encuéntrame en</Text>
        <View style={styles.redes}>
          {REDES.filter((red) => red.url).map(({ nombre, icono, url }) => (
            <Pressable
              key={nombre}
              role="link"
              aria-label={nombre}
              hitSlop={8}
              style={styles.enlace}
              {...propsEnlace(url)}
            >
              {({ pressed, hovered }) => {
                const color = pressed || hovered ? colores.acento : colores.texto;
                return (
                  <>
                    <FontAwesome name={icono} size={16} color={color} />
                    <Text style={[tipografia.nota, { color }]}>{nombre}</Text>
                  </>
                );
              }}
            </Pressable>
          ))}
        </View>
      </View>
      <View>
        <Text style={styles.rotulo}>Legal</Text>
        <View style={styles.legal}>
          <EnlaceTexto titulo="Política de privacidad" {...propsEnlace(URL_PRIVACIDAD)} />
          {onCookies && (
            <EnlaceTexto titulo="Preferencias de cookies" role="button" onPress={onCookies} />
          )}
        </View>
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  // Fondo liso: la cuadrícula no se muestra en el pie
  pie: { paddingVertical: 40, paddingHorizontal: 16, backgroundColor: colores.lienzo },
  contenido: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignSelf: "center",
    gap: 32,
    width: "100%",
    maxWidth: ANCHO_PAGINA,
  },
  rotulo: { ...tipografia.rotulo, marginBottom: 16, color: colores.texto },
  redes: { flexDirection: "row", gap: 24 },
  legal: { gap: 12 },
  enlace: { flexDirection: "row", alignItems: "center", gap: 8 },
});

export default Footer;
