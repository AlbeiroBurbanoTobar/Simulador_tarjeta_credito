import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { colores, fuente } from "../tema";

/**
 * Campo de texto con etiqueta. Las demás props se pasan al TextInput.
 * @param {{etiqueta: string}} props
 */
const Campo = ({ etiqueta, ...props }) => {
  const [enfocado, setEnfocado] = useState(false);

  return (
    <View>
      <Text style={estilosCampo.etiqueta}>{etiqueta}:</Text>
      <TextInput
        aria-label={etiqueta}
        placeholderTextColor={colores.textoInactivo}
        autoComplete="off"
        onFocus={() => setEnfocado(true)}
        onBlur={() => setEnfocado(false)}
        style={[
          estilosCampo.campo,
          styles.entrada,
          enfocado && { borderColor: colores.acento },
        ]}
        {...props}
      />
    </View>
  );
};

// También los usa SelectorBanco, para que ambos campos se vean igual
export const estilosCampo = StyleSheet.create({
  etiqueta: {
    marginBottom: 5,
    fontFamily: fuente,
    fontSize: 16,
    color: colores.textoSuave,
  },
  campo: {
    minHeight: 44,
    padding: 10,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 5,
    backgroundColor: colores.campo,
  },
});

const styles = StyleSheet.create({
  // 16 px evita que Safari en iOS haga zoom al enfocar
  entrada: {
    fontFamily: fuente,
    fontSize: 16,
    color: colores.texto,
    outlineStyle: "none",
  },
});

export default Campo;
