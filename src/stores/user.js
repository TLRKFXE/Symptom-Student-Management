import { computed, ref } from "vue";
import { defineStore } from "pinia";

export const useUserStore = defineStore("user", () => {
  const user = ref({
    avatar:
      "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp",
  });

  const isStudent = computed(() => (user.value.isStudent ? true : false));

  function updateUser(newUserMetadata = {}) {
    user.value = newUserMetadata;
  }

  return { user, updateUser, isStudent };
});

/* pinia里存的是用户的状态？不是一个avatar吗
解答：user 状态确实主要存储了用户相关的信息，而 avatar 只是初始状态中包含的一个具体字段。
在Navbar里，已经将所有的用户元数据更新进去了。所以不止有avatar
*/
