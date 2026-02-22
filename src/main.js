import "./assets/main.css";
import Toast from "vue-toastification";

import "vue-toastification/dist/index.css";

import { createApp } from "vue";
import { createPinia } from "pinia";
import { VueQueryPlugin } from "@tanstack/vue-query";

import App from "./App.vue";
import router from "./router";

const app = createApp(App);

app.use(VueQueryPlugin);
app.use(Toast, {});
app.use(createPinia());
app.use(router);

app.mount("#app");
