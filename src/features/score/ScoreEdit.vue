<template>
  <Loading v-show="isLoading" />

  <fieldset
    class="fieldset bg-base-200 border-base-300 rounded-box w-xs border p-4 mt-40 mx-auto shadow-xl/30 shadow-blue-500/50"
    v-show="!isLoading"
  >
    <h1 class="text-4xl text-center">{{ currentStudent.name }}</h1>
    <legend class="fieldset-legend">Score-Edit</legend>
    <label class="input">
      Class
      <input
        type="text"
        class="grow"
        :value="`Class ${currentStudent.class} | Year ${currentStudent.grade}`"
        disabled
      />
    </label>

    <div class="flex gap-2">
      <select class="select" v-model="semesterYear">
        <option disabled>Year</option>
        <option v-for="year in yearList" :key="year">{{ year }}</option>
      </select>
      <select class="select" v-model="semesterSeason">
        <option disabled>Season</option>
        <option>Spring</option>
        <option>Fall</option>
      </select>
    </div>

    <select class="select" v-model="subject">
      <option disabled selected>Subject</option>
      <option>Math</option>
      <option>English</option>
      <option>Science</option>
      <option>Art</option>
      <option>Social</option>
      <option>History</option>
      <option>Geography</option>
      <option>Physics</option>
      <option>Chemistry</option>
      <option>Biology</option>
      <option>Computer</option>
      <option>Music</option>
    </select>

    <label class="input">
      Score
      <input type="number" class="grow" v-model="score" min="0" max="100" />
    </label>

    <button class="btn btn-primary mt-4" @click="onClick" :disabled="isLoading">
      Update Score
    </button>
  </fieldset>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useMutation, useQuery } from "@tanstack/vue-query";

import { getScoreByScoreId, updateScore } from "@/services/apiScore";
import { getStudentByStudentId } from "@/services/apiStudent";
import { useToast } from "vue-toastification";
import { useQueryErrorToast } from "@/hooks/useQueryErrorToast";

import Loading from "@/ui/Loading.vue";

const route = useRoute();
const router = useRouter();

const currentStudent = ref({
  name: "someone",
  class: "x",
  grade: "x",
});
const score = ref(0);
const subject = ref("Math");
const semesterSeason = ref("Spring");
const semesterYear = ref(new Date().getFullYear());

const yearList = Array.from(
  { length: new Date().getFullYear() - 2000 + 1 },
  (_, i) => 2000 + i
);

const toast = useToast();

const {
  data: scoreFormData,
  isPending: isScorePending,
  isFetching: isScoreFetching,
  isError: isScoreError,
  error: scoreError,
} = useQuery({
  queryKey: ["score-edit", route.params.id],
  queryFn: async () => {
    const scores = await getScoreByScoreId(route.params.id);
    const scoreData = scores?.[0];

    if (!scoreData) {
      throw new Error("Score record not found");
    }

    const student = await getStudentByStudentId(scoreData.student_id);
    return { scoreData, student };
  },
});

watch(
  () => scoreFormData.value,
  (formData) => {
    if (!formData) {
      return;
    }

    score.value = formData.scoreData.score;
    subject.value = formData.scoreData.subject;
    semesterSeason.value = formData.scoreData.semesterSeason;
    semesterYear.value = formData.scoreData.semesterYear;
    currentStudent.value = formData.student;
  },
  { immediate: true }
);

useQueryErrorToast(isScoreError, scoreError, "Failed to load score");

const { mutate: editScore, isPending: isUpdating } = useMutation({
  mutationFn: () =>
    updateScore(route.params.id, {
      score: score.value,
      subject: subject.value,
      semesterSeason: semesterSeason.value,
      semesterYear: semesterYear.value,
    }),
  onSuccess: () => {
    toast.clear();
    toast.success("Score updated!");
    router.push({ name: "score" });
  },
  onError: (error) => {
    toast.clear();
    toast.error(error.message || "Failed to update score");
  },
});

const isLoading = computed(
  () => isScorePending.value || isScoreFetching.value || isUpdating.value
);

function onClick() {
  toast.info("Updating score...");
  editScore();
}
</script>
