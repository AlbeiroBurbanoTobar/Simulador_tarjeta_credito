import { registerRootComponent } from "expo";
import App from "./src/App";
import { iniciarAnalitica } from "./src/services/analitica";

iniciarAnalitica();
registerRootComponent(App);
