<template>
  <Loading v-show="isLoading" />

  <fieldset
    class="fieldset bg-base-200 border-base-300 rounded-box w-xs border p-4 mt-40 mx-auto shadow-xl/30 shadow-blue-500/50"
    v-show="!isLoading"
  >
    <div class="avatar mx-auto">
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

    <legend class="fieldset-legend">Info</legend>

    <label class="label">Name</label>
    <label class="input validator">
      <svg
        class="h-[1em] opacity-50"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
      >
        <g
          stroke-linejoin="round"
          stroke-linecap="round"
          stroke-width="2.5"
          fill="none"
          stroke="currentColor"
        >
          <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </g>
      </svg>
      <input type="text" placeholder="TLRK" disabled />
    </label>

    <label class="label">Class</label>
    <ul
      class="menu bg-base-200 rounded-box w-auto"
      v-if="classInChargeArr.length > 0"
    >
      <li>
        <details open>
          <summary>Class In Charge</summary>
          <ul>
            <li v-for="(classItem, idx) in classInChargeArr" :key="idx">
              <a class="pointer-events-none"
                >Class {{ classItem.split("|")[0] }} | Year
                {{ classItem.split("|")[1] }}</a
              >
            </li>
          </ul>
        </details>
      </li>
    </ul>

    <button class="btn mt-4 btn-primary" @click="onClick" :disabled="isUpdatingAvatar">
      Update Avatar
    </button>
  </fieldset>
</template>

<script setup>
import { computed, watch } from "vue";
import { storeToRefs } from "pinia";
import { useMutation } from "@tanstack/vue-query";
import { useToast } from "vue-toastification";

import { uploadAvatar } from "@/services/apiStorage";
import { useUserStore } from "@/stores/user";
import { updateUser as updateUserApi } from "@/services/apiAuth";
import { updateStudent } from "@/services/apiStudent";
import { getConfig } from "@/utils/configHelper";
import { useTeacherClassInCharge } from "@/hooks/useTeacherClassInCharge";
import { useAvatarPreview } from "@/hooks/useAvatarPreview";
import { useAvatarFileName } from "@/hooks/useAvatarFileName";
import { useSessionUser } from "@/hooks/useSessionUser";
import { useQueryErrorToast } from "@/hooks/useQueryErrorToast";

import Loading from "@/ui/Loading.vue";

const userStore = useUserStore();
const { user, isStudent } = storeToRefs(userStore);
const { updateUser } = userStore;

const { getSessionUserId } = useSessionUser();
const userId = getSessionUserId();

const { createAvatarFileName } = useAvatarFileName();
const { currentAvatarUrl, avatarFile, handleAvatarChange, setCurrentAvatar } =
  useAvatarPreview();

const toast = useToast();

watch(
  () => user.value.avatar,
  (avatar) => {
    if (!avatarFile.value && avatar) {
      setCurrentAvatar(avatar);
    }
  },
  { immediate: true }
);

const {
  classInChargeArr,
  isPending: isTeacherPending,
  isFetching: isTeacherFetching,
  isError: isTeacherError,
  error: teacherError,
} = useTeacherClassInCharge({
  enabled: computed(() => !isStudent.value),
  queryName: "teacher-class-in-charge-info",
});

useQueryErrorToast(isTeacherError, teacherError, "Failed to load class info");

const { mutate: updateAvatar, isPending: isUpdatingAvatar } = useMutation({
  mutationFn: async () => {
    if (!avatarFile.value) {
      throw new Error("Please select an avatar file.");
    }

    const url = getConfig("SUPABASE_URL");
    const newAvatarFileName = createAvatarFileName();

    await uploadAvatar(avatarFile.value, newAvatarFileName);

    const newAvatar = `${url}/storage/v1/object/public/avatars/public/${newAvatarFileName}`;
    const updateUserData = await updateUserApi({ avatar: newAvatar });

    if (isStudent.value) {
      await updateStudent(userId, { avatar: newAvatar });
    }

    return updateUserData.user.user_metadata;
  },
  onSuccess: (newUserMetaData) => {
    updateUser(newUserMetaData);
    avatarFile.value = null;
    toast.clear();
    toast.success("Avatar updated!");
  },
  onError: (error) => {
    toast.clear();
    toast.error(error.message || "Failed to update avatar");
  },
});

const isLoading = computed(
  () => !isStudent.value && (isTeacherPending.value || isTeacherFetching.value)
);

function onClick() {
  if (!avatarFile.value) {
    toast.warning("Please select an avatar file.");
    return;
  }

  toast.info("Updating avatar...");
  updateAvatar();
}
</script>