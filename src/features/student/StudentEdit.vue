<template>
  <Loading v-show="isLoading" />

  <fieldset
    class="fieldset bg-base-200 border-base-300 rounded-box w-xs border p-4 mt-40 mx-auto shadow-xl/30 shadow-blue-500/50"
    v-show="!isLoading"
  >
    <div class="avatar mx-auto pb-4">
      <div
        class="ring-primary ring-offset-base-100 w-24 rounded-full ring-2 ring-offset-2"
      >
        <label for="avatar-input" class="cursor-pointer">
          <img :src="currentAvatarUrl" />
        </label>
      </div>
    </div>

    <input
      class="hidden"
      id="avatar-input"
      type="file"
      accept="image/*"
      @change="handleAvatarChange"
    />

    <legend class="fieldset-legend">Student-Edit</legend>
    <label class="input">
      Name
      <input type="text" class="grow" v-model="name" />
    </label>

    <select class="select" v-model="gender">
      <option disabled selected>Gender</option>
      <option>male</option>
      <option>female</option>
    </select>

    <button class="btn btn-primary mt-4" @click="onClick" :disabled="isLoading">
      Update Profile
    </button>
  </fieldset>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useMutation, useQuery } from "@tanstack/vue-query";
import { useToast } from "vue-toastification";

import { getStudentByStudentId, updateStudent } from "@/services/apiStudent";
import { uploadAvatar } from "@/services/apiStorage";
import { getConfig } from "@/utils/configHelper";
import { useAvatarPreview } from "@/hooks/useAvatarPreview";
import { useAvatarFileName } from "@/hooks/useAvatarFileName";
import { useQueryErrorToast } from "@/hooks/useQueryErrorToast";

import Loading from "@/ui/Loading.vue";

const route = useRoute();
const router = useRouter();

const name = ref("someone");
const gender = ref("male");

const { createAvatarFileName } = useAvatarFileName();
const { currentAvatarUrl, avatarFile, handleAvatarChange, setCurrentAvatar } =
  useAvatarPreview();

const toast = useToast();

const {
  data: studentData,
  isPending: isStudentPending,
  isFetching: isStudentFetching,
  isError: isStudentError,
  error: studentError,
} = useQuery({
  queryKey: ["student-detail", route.params.id],
  queryFn: () => getStudentByStudentId(route.params.id),
});

watch(
  () => studentData.value,
  (student) => {
    if (!student) {
      return;
    }

    name.value = student.name;
    gender.value = student.gender;
    setCurrentAvatar(student.avatar);
  },
  { immediate: true }
);

useQueryErrorToast(isStudentError, studentError, "Failed to load student");

const { mutate: editStudent, isPending: isUpdating } = useMutation({
  mutationFn: async () => {
    const newStudent = {
      name: name.value,
      gender: gender.value,
    };

    if (avatarFile.value) {
      const url = getConfig("SUPABASE_URL");
      const newAvatarFileName = createAvatarFileName();

      await uploadAvatar(avatarFile.value, newAvatarFileName);

      const avatar = `${url}/storage/v1/object/public/avatars/public/${newAvatarFileName}`;
      newStudent.avatar = avatar;
    }

    return updateStudent(route.params.id, newStudent);
  },
  onSuccess: () => {
    toast.clear();
    toast.success("Student updated!");
    router.push({ name: "student" });
  },
  onError: (error) => {
    toast.clear();
    toast.error(error.message || "Failed to update student");
  },
});

const isLoading = computed(
  () => isStudentPending.value || isStudentFetching.value || isUpdating.value
);

function onClick() {
  toast.info("Updating student...");
  editStudent();
}
</script>