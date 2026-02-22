import { computed, unref } from "vue";
import { useQuery } from "@tanstack/vue-query";

import { getTeacherByTeacherId } from "@/services/apiTeacher";
import { useSessionUser } from "@/hooks/useSessionUser";

export function useTeacherClassInCharge(options = {}) {
  const { enabled = true, queryName = "teacher-class-in-charge" } = options;
  const { getSessionUserId } = useSessionUser();

  const teacherId = computed(() => getSessionUserId());

  const queryResult = useQuery({
    queryKey: computed(() => [queryName, teacherId.value]),
    enabled: computed(() => Boolean(teacherId.value) && unref(enabled)),
    queryFn: async () => {
      if (!teacherId.value) {
        throw new Error("Teacher id not found");
      }

      const teachers = await getTeacherByTeacherId(teacherId.value);
      return JSON.parse(teachers[0]?.class_in_charge || "[]");
    },
  });

  const classInChargeArr = computed(() => queryResult.data.value || []);

  return {
    ...queryResult,
    teacherId,
    classInChargeArr,
  };
}

