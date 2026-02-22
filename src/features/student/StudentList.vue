<template>
  <Loading v-show="isLoading" />

  <div class="overflow-x-auto" v-show="!isLoading">
    <table class="table table-lg">
      <thead>
        <tr>
          <th>
            <label>
              <input type="checkbox" class="checkbox" />
            </label>
          </th>
          <th>Name</th>
          <th>Class</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <StudentListItem
          v-for="studentItem in filteredStudentListByPage"
          :key="studentItem.id"
          :studentItem
        />
      </tbody>
    </table>
  </div>

  <Pagination :currentPage :pageCount />
</template>

<script setup>
import { computed } from "vue";
import { useQuery } from "@tanstack/vue-query";
import { storeToRefs } from "pinia";

import { getStudentList } from "@/services/apiStudent";
import { useSearchStore } from "@/stores/search";
import { useSessionUser } from "@/hooks/useSessionUser";
import { useRoutePagination } from "@/hooks/useRoutePagination";
import { useQueryErrorToast } from "@/hooks/useQueryErrorToast";

import StudentListItem from "./StudentListItem.vue";
import Loading from "@/ui/Loading.vue";
import Pagination from "@/ui/Pagination.vue";

const { studentSearchCondition } = storeToRefs(useSearchStore());
const { getSessionUserId } = useSessionUser();
const teacherId = computed(() => getSessionUserId());

const {
  data: studentListData,
  isPending,
  isFetching,
  isError,
  error,
} = useQuery({
  queryKey: computed(() => ["student-list", teacherId.value]),
  queryFn: async () => {
    if (!teacherId.value) {
      throw new Error("Teacher id not found");
    }

    return getStudentList(teacherId.value);
  },
});

const studentList = computed(() => studentListData.value || []);

const filteredStudentList = computed(() => {
  return studentList.value.filter((student) => {
    const studentInfoJSON = JSON.stringify([
      String(student.name || "").toLowerCase(),
      String(student.gender || "").toLowerCase(),
      String(student.class || "").toLowerCase(),
      String(student.grade || "").toLowerCase(),
    ]);

    for (const condition of studentSearchCondition.value) {
      if (!studentInfoJSON.includes(condition)) {
        return false;
      }
    }

    return true;
  });
});

const {
  currentPage,
  pageCount,
  pagedItems: filteredStudentListByPage,
} = useRoutePagination(filteredStudentList);

useQueryErrorToast(isError, error, "Failed to load student list");

const isLoading = computed(() => isPending.value || isFetching.value);
</script>
