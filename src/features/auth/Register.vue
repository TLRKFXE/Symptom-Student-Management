<template>
  <div class="min-h-screen flex items-center justify-center px-4">
    <Form
      class="fieldset bg-base-200 border-base-300 rounded-box w-full max-w-md border p-6 shadow-xl/30 shadow-blue-500/50"
      @submit="onSubmit"
      :validation-schema="validationSchema"
    >
      <h1 class="text-4xl text-center">Sinthome</h1>
      <legend class="fieldset-legend">Register</legend>

      <label class="label">Email</label>
      <Field
        name="email"
        type="email"
        class="input w-full"
        placeholder="Email"
        v-model="email"
      />
      <ErrorMessage name="email" class="text-error mt-1" />

      <label class="label">Password</label>
      <Field
        name="password"
        type="password"
        class="input w-full"
        placeholder="Password"
        v-model="password"
      />
      <ErrorMessage name="password" class="text-error mt-1" />

      <label class="label">Confirm Password</label>
      <Field
        name="confirmPassword"
        type="password"
        class="input w-full"
        placeholder="Confirm Password"
        v-model="confirmPassword"
      />
      <ErrorMessage name="confirmPassword" class="text-error mt-1" />

      <button type="submit" class="btn btn-neutral mt-4 w-full" :disabled="isLoading">
        Register
      </button>

      <!-- <label class="label">
      <input type="checkbox" checked="checked" class="checkbox" />
      Remember me
      <button class="btn btn-link mx-auto">Forgotten password?</button>
    </label>
 -->
      <button
        type="button"
        class="btn btn-neutral mt-4 w-full"
        @click="router.push({ name: 'login' })"
        :disabled="isLoading"
      >
        Login
      </button>
    </Form>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import * as yup from "yup";
import { useMutation } from "@tanstack/vue-query";

import { Form, Field, ErrorMessage } from "vee-validate";

import { register as signupApi } from "@/services/apiAuth";
import { createTeacher as createTeacherApi } from "@/services/apiTeacher";
import { useToast } from "vue-toastification";

const router = useRouter();
const toast = useToast();

const email = ref("");
const password = ref("");
const confirmPassword = ref("");

const validationSchema = yup.object({
  email: yup.string().required().email(),
  password: yup.string().required().min(6),
  confirmPassword: yup
    .string()
    .required()
    .min(6)
    .oneOf([yup.ref("password")], "Passwords must match"),
});

const { mutate: createTeacher, isPending: isCreating } = useMutation({
  mutationFn: createTeacherApi,
  onSuccess: () => {
    toast.success("Register successful, please confirm your email");
    router.push({ name: "login" });
  },
  onError: (error) => {
    toast.error(error.message || "Create teacher failed");
  },
});

const { mutate: signup, isPending: isSigning } = useMutation({
  mutationFn: ({ email, password }) => signupApi(email.trim(), password),
  onSuccess: (userData) => {
    createTeacher({ teacher_id: userData.user.id });
  },
  onError: (error) => {
    toast.error(error.message || "Register failed");
  },
});

const isLoading = computed(() => isCreating.value || isSigning.value);

function onSubmit() {
  signup({ email: email.value, password: password.value });
}
</script>
