<template>
  <Loading v-show="isLoading" />

  <div class="overflow-x-auto" v-show="!isLoading">
    <table class="table table-lg">
      <thead>
        <tr>
          <th>Name</th>
          <th>Class</th>
          <th>Subject</th>
          <th>Semester</th>
          <th>Score</th>
        </tr>
      </thead>
      <tbody>
        <StudentScoreItem
          v-for="scoreItem in filteredScoreListByPage"
          :key="scoreItem.id"
          :scoreItem
          :currentStudent="
            isStudent
              ? students[0]
              : students.find(
                  (student) => student.student_id === scoreItem.student_id
                )
          "
          v-if="students.length > 0"
        />
      </tbody>
    </table>
  </div>

  <Pagination :currentPage :pageCount />
</template>

<script setup>
import { computed } from "vue";
import { storeToRefs } from "pinia";
import { useQuery } from "@tanstack/vue-query";

import { getScoreList } from "@/services/apiScore";
import { getStudentByStudentId, getStudentList } from "@/services/apiStudent";
import { useUserStore } from "@/stores/user";
import { useSearchStore } from "@/stores/search";
import { useSessionUser } from "@/hooks/useSessionUser";
import { useRoutePagination } from "@/hooks/useRoutePagination";
import { useQueryErrorToast } from "@/hooks/useQueryErrorToast";

import Loading from "@/ui/Loading.vue";
import StudentScoreItem from "./StudentScoreItem.vue";
import Pagination from "@/ui/Pagination.vue";

const userStore = useUserStore();
const { scoreSearchCondition } = storeToRefs(useSearchStore());
const { isStudent } = storeToRefs(userStore);

const { getSessionUserId } = useSessionUser();
const userId = computed(() => getSessionUserId());

const {
  data: scoreListData,
  isPending: isScorePending,
  isFetching: isScoreFetching,
  isError: isScoreError,
  error: scoreError,
} = useQuery({
  queryKey: ["score-list"],
  queryFn: getScoreList,
});

const studentQueryKey = computed(() => [
  "score-student-list",
  userId.value,
  isStudent.value,
]);

const {
  data: studentsData,
  isPending: isStudentsPending,
  isFetching: isStudentsFetching,
  isError: isStudentsError,
  error: studentsError,
} = useQuery({
  queryKey: studentQueryKey,
  enabled: computed(() => Boolean(userId.value)),
  queryFn: async () => {
    if (!isStudent.value) {
      return getStudentList(userId.value);
    }

    const student = await getStudentByStudentId(userId.value);
    return student ? [student] : [];
  },
});

const scoreList = computed(() => scoreListData.value || []);
const students = computed(() => studentsData.value || []);

const filteredScoreList = computed(() => {
  if (!isStudent.value) {
    return scoreList.value.filter((scoreItem) =>
      students.value
        .map((student) => student.student_id)
        .includes(scoreItem.student_id)
    );
  }

  return scoreList.value.filter((scoreItem) => scoreItem.student_id === userId.value);
});

const filteredScoreListBySearch = computed(() => {
  if (!scoreSearchCondition.value.length) {
    return filteredScoreList.value;
  }

  return filteredScoreList.value.filter((scoreItem) => {
    const scoreInfoJSON = JSON.stringify([
      String(scoreItem.subject || "").toLowerCase(),
      String(scoreItem.semesterYear || "").toLowerCase(),
      String(scoreItem.semesterSeason || "").toLowerCase(),
      String(scoreItem.score || "").toLowerCase(),
    ]);

    for (const condition of scoreSearchCondition.value) {
      if (!scoreInfoJSON.includes(condition)) {
        return false;
      }
    }

    return true;
  });
});

const {
  currentPage,
  pageCount,
  pagedItems: filteredScoreListByPage,
} = useRoutePagination(filteredScoreListBySearch);

useQueryErrorToast(isScoreError, scoreError, "Failed to load scores");
useQueryErrorToast(isStudentsError, studentsError, "Failed to load students");

const isLoading = computed(
  () =>
    isScorePending.value ||
    isScoreFetching.value ||
    isStudentsPending.value ||
    isStudentsFetching.value
);
</script>