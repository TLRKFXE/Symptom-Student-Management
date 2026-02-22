<template>
  <Loading v-show="isLoading" />

  <fieldset
    class="fieldset bg-base-200 border-base-300 rounded-box w-xs border p-4 mt-40 mx-auto shadow-xl/30 shadow-blue-500/50"
    v-show="!isLoading"
  >
    <legend class="fieldset-legend">Score-Upload</legend>

    <select class="select" v-model="currentStudent">
      <option disabled selected>Student</option>
      <option v-for="(student, idx) in students" :key="idx" :value="student">
        {{ student.name }}
      </option>
    </select>

    <label class="input">
      Student ID
      <input
        type="text"
        class="grow"
        :value="currentStudent.student_id"
        disabled
      />
    </label>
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
      Upload Score
    </button>
  </fieldset>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useToast } from "vue-toastification";
import { useMutation, useQuery } from "@tanstack/vue-query";

import { insertScore } from "@/services/apiScore";
import { getStudentList } from "@/services/apiStudent";
import { useSessionUser } from "@/hooks/useSessionUser";
import { useQueryErrorToast } from "@/hooks/useQueryErrorToast";

import Loading from "@/ui/Loading.vue";

const currentStudent = ref({
  name: "",
  student_id: "",
  class: "",
  grade: "",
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
const router = useRouter();
const { getSessionUserId } = useSessionUser();
const teacherId = computed(() => getSessionUserId());

const {
  data: studentsData,
  isPending: isStudentsPending,
  isFetching: isStudentsFetching,
  isError: isStudentsError,
  error: studentsError,
} = useQuery({
  queryKey: computed(() => ["score-upload-students", teacherId.value]),
  queryFn: async () => {
    if (!teacherId.value) {
      throw new Error("Teacher id not found");
    }

    return getStudentList(teacherId.value);
  },
});

const students = computed(() => studentsData.value || []);

watch(
  () => students.value,
  (list) => {
    if (!list.length) {
      return;
    }

    const stillExists = list.some(
      (student) => student.student_id === currentStudent.value.student_id
    );

    if (!stillExists) {
      currentStudent.value = list[0];
    }
  },
  { immediate: true }
);

useQueryErrorToast(isStudentsError, studentsError, "Failed to load students");

const { mutate: uploadScore, isPending: isUploading } = useMutation({
  mutationFn: async () => {
    if (!currentStudent.value?.student_id) {
      throw new Error("Please select a student");
    }

    const newScore = {
      student_id: currentStudent.value.student_id,
      score: score.value,
      subject: subject.value,
      semesterSeason: semesterSeason.value,
      semesterYear: semesterYear.value,
    };
    return insertScore(newScore);
  },
  onSuccess: () => {
    toast.clear();
    toast.success("Score added!");
    router.push({ name: "score" });
  },
  onError: (error) => {
    toast.clear();
    toast.error(error.message || "Failed to upload score");
  },
});

const isLoading = computed(
  () => isStudentsPending.value || isStudentsFetching.value || isUploading.value
);

function onClick() {
  toast.info("Adding score...");
  uploadScore();
}
</script>
