<template>
  <div class="min-h-screen flex items-center justify-center px-4">
    <Form
      class="fieldset bg-base-200 border-base-300 rounded-box w-full max-w-md border p-6 shadow-xl/30 shadow-blue-500/50"
      @submit="onSubmit"
      :validation-schema="validationSchema"
    >
      <h1 class="text-4xl text-center">Sinthome</h1>
      <legend class="fieldset-legend">Login</legend>

      <label class="label">Email</label>
      <Field
        name="email"
        type="email"
        class="input w-full"
        placeholder="Email"
        v-model="email"
      />
      <ErrorMessage name="email" class="text-error mt-1" />

      <label class="label mt-2">Password</label>
      <Field
        name="password"
        type="password"
        class="input w-full"
        placeholder="Password"
        v-model="password"
      />
      <ErrorMessage name="password" class="text-error mt-1" />

      <button
        type="submit"
        class="btn btn-neutral mt-4 w-full"
        :disabled="isLogging"
      >
        Login
      </button>

      <div class="mt-3 flex items-center justify-between gap-3">
        <label class="label cursor-pointer gap-2 p-0">
          <input type="checkbox" checked="checked" class="checkbox" />
          <span>Remember me</span>
        </label>
        <button type="button" class="btn btn-link p-0 h-auto min-h-0">
          Forgotten password?
        </button>
      </div>

      <button
        type="button"
        class="btn btn-neutral mt-4 w-full"
        @click="router.push({ name: 'register' })"
        :disabled="isLogging"
      >
        Create an account
      </button>
    </Form>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import * as yup from "yup";

import { Form, Field, ErrorMessage } from "vee-validate";

import { login as loginApi } from "@/services/apiAuth";
import { useMutation } from "@tanstack/vue-query";
import { useToast } from "vue-toastification";

const router = useRouter();
const toast = useToast();

const email = ref("");
const password = ref("");

const validationSchema = yup.object({
  email: yup.string().required().email(),
  password: yup.string().required().min(6),
});

const { mutate: login, isPending: isLogging } = useMutation({
  mutationFn: ({ email, password }) => loginApi(email.trim(), password),
  onSuccess: () => {
    toast.success("Login successful");
    router.push("/");
  },
  onError: (error) => {
    toast.error(error.message || "Login failed");
  },
});

function onSubmit() {
  login({ email: email.value, password: password.value });
}
</script>
