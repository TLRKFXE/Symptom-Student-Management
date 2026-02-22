<template>
  <Navbar />
  <Toolbar v-show="Route.name === 'student' || Route.name === 'score'" />

  <RouterView />
</template>

<script setup>
import { RouterView, useRoute } from "vue-router";

import Navbar from "@/ui/Navbar.vue";
import Toolbar from "@/ui/Toolbar.vue";

const Route = useRoute();
</script>
