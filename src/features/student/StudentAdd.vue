<template>
  <Loading v-show="isLoading" />

  <fieldset
    class="fieldset bg-base-200 border-base-300 rounded-box w-xs border p-4 mt-40 mx-auto shadow-xl/30 shadow-blue-500/50"
    v-show="!isLoading"
  >
    <legend class="fieldset-legend">Student-Add</legend>

    <label class="input">
      Email
      <input type="email" class="grow" v-model="email" />
    </label>
    <label class="input">
      Name
      <input type="text" class="grow" v-model="name" />
    </label>

    <select class="select" v-model="classInfo">
      <option disabled selected>Class</option>
      <option
        v-for="classItem in classInChargeArr"
        :key="classItem"
        :value="classItem"
      >
        Class {{ classItem.split("|")[0] }} | Year
        {{ classItem.split("|")[1] }}
      </option>
    </select>

    <select class="select" v-model="gender">
      <option disabled selected>Gender</option>
      <option>male</option>
      <option>female</option>
    </select>

    <button class="btn btn-primary mt-4" @click="onClick" :disabled="isLoading">
      Add Student
    </button>
  </fieldset>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useToast } from "vue-toastification";
import { useMutation } from "@tanstack/vue-query";

import { register } from "@/services/apiAuth";
import { insertStudent } from "@/services/apiStudent";
import { useTeacherClassInCharge } from "@/hooks/useTeacherClassInCharge";
import { useQueryErrorToast } from "@/hooks/useQueryErrorToast";

import Loading from "@/ui/Loading.vue";

const router = useRouter();
const toast = useToast();

const email = ref("someone@example.com");
const name = ref("Someone");
const classInfo = ref("");
const gender = ref("male");

const {
  teacherId,
  classInChargeArr,
  isPending: isTeacherPending,
  isFetching: isTeacherFetching,
  isError: isTeacherError,
  error: teacherError,
} = useTeacherClassInCharge();

watch(
  () => classInChargeArr.value,
  (classList) => {
    if (classList.length && !classInfo.value) {
      classInfo.value = classList[0];
    }
  },
  { immediate: true }
);

useQueryErrorToast(isTeacherError, teacherError, "Failed to load class list");

const { mutate: addStudent, isPending: isAdding } = useMutation({
  mutationFn: async () => {
    if (!teacherId.value) {
      throw new Error("Teacher id not found");
    }
    if (!classInfo.value) {
      throw new Error("Please select class");
    }

    const [studentClass, studentGrade] = classInfo.value
      .split("|")
      .map((item) => item.trim());

    const userData = await register(email.value.trim(), "123456", {
      isStudent: true,
    });
    const studentId = userData?.user?.id;

    if (!studentId) {
      throw new Error("Failed to create student account");
    }

    return insertStudent({
      name: name.value,
      class: studentClass,
      grade: studentGrade,
      teacher_id: teacherId.value,
      gender: gender.value,
      avatar:
        "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp",
      student_id: studentId,
    });
  },
  onSuccess: () => {
    toast.clear();
    toast.success("Student added!");
    router.push({ name: "student" });
  },
  onError: (error) => {
    toast.clear();
    toast.error(error.message || "Failed to add student");
  },
});

const isLoading = computed(
  () => isTeacherPending.value || isTeacherFetching.value || isAdding.value
);

function onClick() {
  toast.info("Adding student...");
  addStudent();
}
</script>