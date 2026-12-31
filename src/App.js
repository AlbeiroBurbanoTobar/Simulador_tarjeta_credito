import { useRef, useState } from "react";
import { Platform, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import AvisoCookies from "./components/AvisoCookies";
import CreditSimulator from "./components/CreditSimulator";
import Encabezado from "./components/Encabezado";
import FondoCuadricula from "./components/FondoCuadricula";
import InfoPagos from "./components/InfoPagos";
import Footer from "./components/Footer";
import { guardarPermiso, hayAnalitica, leerPermiso } from "./services/analitica";
import { ANCHO_PAGINA, ANCHO_TABLETA, archivosFuentes, colores } from "./tema";

// Espacio que queda sobre el resultado al desplazarse hasta él
const MARGEN_RESULTADO = 24;

const App = () => {
  const { width } = useWindowDimensions();
  const [fuentesListas, errorFuentes] = useFonts(archivosFuentes);
  // En web se muestra de una vez con las fuentes de respaldo
  const mostrar = fuentesListas || errorFuentes || Platform.OS === "web";
  const [pedirPermiso, setPedirPermiso] = useState(
    () => hayAnalitica && leerPermiso() === null
  );
  const decidirCookies = (acepta) => {
    guardarPermiso(acepta);
    setPedirPermiso(false);
  };
  const scroll = useRef(null);
  /**
   * Desplaza la página hasta una vista de su contenido.
   */
  const desplazarA = (vista, animated) => {
    vista.measureLayout(scroll.current.getInnerViewRef(), (_x, y) =>
      scroll.current?.scrollTo({ y: Math.max(0, y - MARGEN_RESULTADO), animated })
    );
  };
  const separacion = width > ANCHO_TABLETA ? 80 : 40;

  return (
    <SafeAreaProvider>
      <View style={styles.app}>
        <StatusBar style="light" />
        <FondoCuadricula />
        {mostrar && (
          <SafeAreaView style={styles.segura}>
            <ScrollView
              ref={scroll}
              contentContainerStyle={styles.scroll}
              keyboardShouldPersistTaps="handled"
              automaticallyAdjustKeyboardInsets
            >
              <Encabezado />
              <View
                style={[styles.pagina, { gap: separacion, paddingVertical: separacion }]}
              >
                <CreditSimulator desplazarA={desplazarA} />
                <InfoPagos />
              </View>
              <Footer onCookies={hayAnalitica ? () => setPedirPermiso(true) : undefined} />
            </ScrollView>
          </SafeAreaView>
        )}
        {pedirPermiso && <AvisoCookies onDecidir={decidirCookies} />}
      </View>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colores.lienzo },
  segura: { flex: 1 },
  scroll: { flexGrow: 1 },
  pagina: {
    flexGrow: 1,
    alignSelf: "center",
    width: "100%",
    maxWidth: ANCHO_PAGINA + 32,
    paddingHorizontal: 16,
  },
});

export default App;
