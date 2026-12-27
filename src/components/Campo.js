import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { colores, RADIO, tipografia } from "../tema";

/**
 * Campo de texto con etiqueta. Las demás props se pasan al TextInput.
 * @param {{etiqueta: string}} props
 */
const Campo = ({ etiqueta, ...props }) => {
  const [enfocado, setEnfocado] = useState(false);

  return (
    <View>
      <Text style={estilosCampo.etiqueta}>{etiqueta}</Text>
      <TextInput
        aria-label={etiqueta}
        placeholderTextColor={colores.textoTenue}
        autoComplete="off"
        onFocus={() => setEnfocado(true)}
        onBlur={() => setEnfocado(false)}
        style={[
          estilosCampo.campo,
          estilosCampo.entrada,
          enfocado && { borderColor: colores.acento },
        ]}
        {...props}
      />
    </View>
  );
};

// Sin lineHeight, que en iOS descuadra el texto dentro del campo.
// 16 px evita que Safari en iOS haga zoom al enfocar.
const { lineHeight, ...textoEntrada } = tipografia.cuerpo;

// También los usa SelectorBanco, para que los campos se vean igual
export const estilosCampo = StyleSheet.create({
  etiqueta: { ...tipografia.etiqueta, marginBottom: 8 },
  campo: {
    minHeight: 44,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: RADIO,
    backgroundColor: colores.lienzo,
  },
  entrada: { ...textoEntrada, outlineStyle: "none" },
});

export default Campo;
