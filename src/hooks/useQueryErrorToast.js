import { watch } from "vue";
import { useToast } from "vue-toastification";

export function useQueryErrorToast(isErrorRef, errorRef, fallbackMessage) {
  const toast = useToast();

  watch(
    () => isErrorRef.value,
    (hasError) => {
      if (hasError) {
        toast.error(errorRef.value?.message || fallbackMessage);
      }
    }
  );
}

