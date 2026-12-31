# Simulador de Crédito

Simulador de cuotas para compras con tarjeta de crédito, para iOS, Android y web desde un solo código con Expo. Ingresas el monto de la compra, el número de cuotas y la tasa de interés mensual, y obtienes el plan de pagos mes a mes con el total pagado y el total de intereses.

## Funcionalidades

- Plan de pagos con valor de cada cuota, abono a capital, intereses y saldo.
- Resumen con el total pagado, el total de intereses y la cuota promedio.
- Montos con puntos de miles mientras escribes (por ejemplo, `1.200.000`).
- Validación de datos: el monto debe ser mayor que 0, las cuotas un entero de 1 a 999 y la tasa no puede ser negativa.
- La tasa se puede escribir con coma o con punto decimal.
- Botón para limpiar el formulario.
- Opción para tarjetas que cobran intereses desde la compra, incluso a 1 cuota.
- Cuadro informativo que explica cómo se calcula cada cuota.
- Selector de banco con buscador, que llena la tasa con la tasa plena de tarjetas de crédito de esa entidad.
- Tasa de usura vigente como referencia, con aviso si la tasa ingresada la supera.

## Datos de tasas

Las tasas vienen del portal de datos abiertos [datos.gov.co](https://www.datos.gov.co), con información de la Superintendencia Financiera. No requieren clave.

La consulta de las tasas por banco puede tardar más de 20 segundos, así que la app incluye una copia (`src/services/tasasGuardadas.json`) y la lista aparece de inmediato. Después busca en segundo plano las más recientes:

1. GitHub Actions (`actualizar-tasas.yml`) consulta datos.gov.co todos los días y guarda el resultado en `tasas.json`, en la rama `datos`. No despliega nada ni necesita secretos.
2. La app lee ese archivo al abrir y muestra sus tasas.
3. Luego le pregunta a datos.gov.co la fecha del último corte, que responde rápido. Solo si es más nuevo que el del archivo, o si el archivo no está disponible, descarga las tasas de ahí.

Así las tasas se actualizan sin volver a desplegar. `pnpm build:web` también renueva la copia incluida; si datos.gov.co no responde, usa la anterior.

| Dato | Dataset | Actualización |
|---|---|---|
| Tasa plena por banco | [`qzsc-9esp`](https://www.datos.gov.co/resource/qzsc-9esp.json) – Tasas de interés activas por tipo de crédito | Semanal |
| Tasa de usura | [`pare-7x5i`](https://www.datos.gov.co/resource/pare-7x5i.json) – Tasa de interés bancario corriente | Mensual |

- La tasa por banco es la más alta que la entidad reportó para tarjetas de crédito de personas naturales en el último corte. No se usa el promedio porque los bancos reportan muchas compras con tasas promocionales (0 % a 0,5 % E.A.) que lo bajan muy por debajo de la tasa que aparece en el extracto. Por ejemplo, Bancolombia: promedio 1,39 % M.V., tasa plena 2,1156 % M.V.
- La tasa de usura es 1,5 veces el interés bancario corriente de consumo y ordinario.
- Las tasas vienen en efectiva anual (E.A.) y se convierten a mensual vencida (M.V.) con `(1 + EA)^(1/12) − 1`.
- Si la consulta falla, se usa la copia incluida en la app. La tasa también se puede ingresar a mano.

## Cómo se calculan las cuotas

El capital se divide en partes iguales entre las cuotas. Los intereses se calculan así:

| Cuota | Qué pagas |
|---|---|
| 1 | Solo el abono a capital. |
| 2 | Abono a capital + intereses del mes 1 (sobre el monto total) + intereses del mes 2 (sobre el saldo). |
| 3 en adelante | Abono a capital + intereses del mes sobre el saldo pendiente. Como el saldo baja, la cuota también. |

Si la compra es a 1 cuota, no se cobran intereses. Los valores se redondean a pesos y la última cuota ajusta la diferencia para que el saldo termine en $0.

Este esquema no aplica a todas las tarjetas. Con la opción "Mi tarjeta cobra intereses desde la compra", cada cuota paga los intereses del mes sobre el saldo, incluida la primera y las compras a 1 cuota. A partir de 2 cuotas el total es prácticamente igual; cambia en qué cuota se paga el primer mes. Depende de la tarjeta y no del banco, por eso no se marca sola al elegir uno.

En ambos casos se calcula por meses completos, sin contar los días entre la compra y el corte, y no se incluyen cuota de manejo ni seguros.

**Ejemplo:** $1.200.000 en 6 cuotas al 2,06 % mensual da un total pagado de $1.286.520, de los cuales $86.520 son intereses.

## Estadísticas

La versión web envía estadísticas de uso y errores a [Google Analytics](https://analytics.google.com). Se configura en `.env` con el ID de medición (`G-...`). Solo se carga si la persona acepta el aviso de cookies, y se puede cambiar la decisión en el pie de página. Sin ID, o en desarrollo, no se envía nada ni se muestra el aviso. En iOS y Android no se envían estadísticas.

| Evento | Cuándo | Parámetros |
|---|---|---|
| `simulacion_calculada` | Se calcula un plan de pagos | `rango_monto`, `cuotas`, `banco`, `supera_usura` |
| `simulacion_invalida` | Los datos no pasan la validación | `motivo` |
| `banco_seleccionado` | Se elige un banco | `banco` |
| `exception` | Falla la página o la consulta a datos.gov.co | `description`, `fatal` |

Para ver los parámetros en los informes hay que crearlos como dimensiones personalizadas en Google Analytics. El monto exacto no se envía.

La política de privacidad está en `public/privacidad.html`. Si cambian los eventos o los servicios que usa la app, hay que actualizarla.

## Requisitos

- [Node.js](https://nodejs.org/) (probado con la versión 24)
- [pnpm](https://pnpm.io/) 12 (el proyecto fija la versión en `packageManager`; con Corepack se usa automáticamente: `corepack enable`)
- Para verla en el teléfono: [Expo Go](https://expo.dev/go) con soporte para el SDK 58, o un simulador de iOS (Xcode) o emulador de Android (Android Studio)

## Instalación y uso

```bash
pnpm install
pnpm start
```

En la terminal, presiona `w` para abrir la web, `i` para el simulador de iOS o `a` para el emulador de Android. Para usar tu teléfono, conéctalo a la misma red Wi-Fi y escanea el código QR.

## Scripts

| Comando | Descripción |
|---|---|
| `pnpm start` | Inicia el servidor de desarrollo para todas las plataformas. |
| `pnpm web` | Inicia el servidor y abre la versión web en [http://localhost:8081](http://localhost:8081). |
| `pnpm ios` / `pnpm android` | Inicia el servidor y abre la app en el simulador o emulador. |
| `pnpm test` | Ejecuta los tests en modo interactivo. |
| `pnpm test:ci` | Ejecuta los tests una sola vez. |
| `pnpm update:rates` | Actualiza la copia de las tasas por banco incluida en la app. |
| `pnpm build:web` | Genera la versión web de producción en la carpeta `dist/`. |
| `pnpm deploy:web` | Genera la versión web y la publica en Firebase Hosting (requiere haber iniciado sesión en Firebase). |

## Estructura

```
index.js                           # Punto de entrada
.env                               # ID público de Google Analytics
DESIGN.md                          # Guía de estilo visual
app.json                           # Configuración de Expo (nombre, iconos, splash)
assets/                            # Iconos de la app móvil
scripts/                           # Actualización diaria de las tasas
public/                            # HTML, manifest e iconos de la web
src/
├── App.js                         # Composición de la pantalla
├── tema.js                        # Colores, fuentes y estilos compartidos
├── components/
│   ├── CreditSimulator.js         # Formulario y estado
│   ├── Campo.js                   # Campo de texto con etiqueta
│   ├── SelectorBanco.js           # Lista de bancos con buscador y su tasa
│   ├── Boton.js                   # Botón del formulario
│   ├── PlanPagos.js               # Tabla y resumen
│   ├── Aparecer.js                # Animación de entrada del resultado
│   ├── TituloAnimado.js           # Título con efecto de escritura
│   ├── InfoPagos.js               # Cuadro "Información de Pagos"
│   ├── Aviso.js                   # Mensajes de error y advertencias
│   ├── AvisoCookies.js            # Permiso para las estadísticas (web)
│   ├── Skeleton.js                # Barras animadas mientras cargan las tasas
│   ├── FondoCuadricula.js         # Cuadrícula de fondo
│   └── Footer.js                  # Autor y enlaces de contacto
├── hooks/
│   └── useReducirMovimiento.js    # Preferencia de reducir animaciones
├── services/
│   ├── analitica.js               # Estadísticas en iOS y Android (sin envío)
│   ├── analitica.web.js           # Google Analytics en la web
│   ├── tasas.js                   # Consultas a datos.gov.co
│   └── tasasGuardadas.json        # Copia de las tasas por banco (generada)
└── utils/
    ├── buscar.js                  # Búsqueda de bancos por nombre
    └── credito.js                 # Cálculo, formato y validación
```

Los tests están junto a cada archivo, con el sufijo `.test.js`.

## Tecnologías

- [Expo](https://expo.dev/) SDK 58 y [React Native](https://reactnative.dev/) 0.88
- [React Native for Web](https://necolas.github.io/react-native-web/) y [React 19](https://react.dev/)
- [React Native Vector Icons](https://github.com/oblador/react-native-vector-icons) (Lucide y FontAwesome)
- [Inter](https://rsms.me/inter/) y [JetBrains Mono](https://www.jetbrains.com/lp/mono/), incluidas en la app
- [Jest](https://jestjs.io/) y [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)

## Autor

**Albeiro J. Burbano Tobar**

- GitHub: [@AlbeiroBurbanoTobar](https://github.com/AlbeiroBurbanoTobar)
- Correo: [aburbano@alicosoft.dev](mailto:aburbano@alicosoft.dev)
