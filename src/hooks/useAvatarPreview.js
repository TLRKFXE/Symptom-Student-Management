import { ref } from "vue";

const DEFAULT_AVATAR =
  "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp";

export function useAvatarPreview(defaultAvatar = DEFAULT_AVATAR) {
  const currentAvatarUrl = ref(defaultAvatar);
  const avatarFile = ref(null);

  function handleAvatarChange(event) {
    const file = event.target.files[0];
    if (!file) {
      return;
    }

    avatarFile.value = file;
    currentAvatarUrl.value = URL.createObjectURL(file);
  }

  function setCurrentAvatar(url) {
    if (url) {
      currentAvatarUrl.value = url;
    }
  }

  return {
    currentAvatarUrl,
    avatarFile,
    handleAvatarChange,
    setCurrentAvatar,
  };
}

