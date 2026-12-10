
import { createApp } from "vue";
import "./style.css";
import "./style-events.css";
import App from "./App.vue";
import router from "./router";
import { initTheme } from "./services/themeService";

initTheme();

const app = createApp(App);

app.use(router);

app.mount("#app");
