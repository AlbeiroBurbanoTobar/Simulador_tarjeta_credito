import { ScrollView, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import CreditSimulator from "./components/CreditSimulator";
import InfoPagos from "./components/InfoPagos";
import Footer from "./components/Footer";
import ParticlesBackground from "./components/ParticlesBackground";
import { colores } from "./tema";

const App = () => (
  <SafeAreaProvider>
    <View style={styles.app}>
      <StatusBar style="light" />
      <ParticlesBackground />
      <SafeAreaView style={styles.segura}>
        <ScrollView
          contentContainerStyle={styles.contenido}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
        >
          <CreditSimulator />
          <InfoPagos />
          <Footer />
        </ScrollView>
      </SafeAreaView>
    </View>
  </SafeAreaProvider>
);

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colores.fondo },
  segura: { flex: 1 },
  contenido: {
    alignItems: "center",
    gap: 30,
    paddingTop: 30,
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
});

export default App;
