import { supabase } from "../utils/supabase";

const mockScoreList = [
  {
    id: 1,
    name: "Cy Ganderton",
    class: "Class 1 | Year 6",
    subject: "Math",
    semester: "2025 Autumn",
    score: 93.5,
  },
  {
    id: 2,
    name: "Emma Wilson",
    class: "Class 2 | Year 6",
    subject: "English",
    semester: "2025 Autumn",
    score: 88.0,
  },
  {
    id: 3,
    name: "Liam Chen",
    class: "Class 1 | Year 5",
    subject: "Science",
    semester: "2025 Spring",
    score: 91.2,
  },
  {
    id: 4,
    name: "Sophia Martinez",
    class: "Class 3 | Year 6",
    subject: "History",
    semester: "2025 Autumn",
    score: 85.7,
  },
  {
    id: 5,
    name: "Noah Anderson",
    class: "Class 2 | Year 5",
    subject: "Math",
    semester: "2025 Spring",
    score: 79.8,
  },
  {
    id: 6,
    name: "Olivia Brown",
    class: "Class 1 | Year 6",
    subject: "Physics",
    semester: "2025 Autumn",
    score: 92.3,
  },
  {
    id: 7,
    name: "James Taylor",
    class: "Class 3 | Year 5",
    subject: "Chemistry",
    semester: "2025 Spring",
    score: 87.6,
  },
  {
    id: 8,
    name: "Ava Johnson",
    class: "Class 2 | Year 6",
    subject: "Biology",
    semester: "2025 Autumn",
    score: 90.1,
  },
  {
    id: 9,
    name: "William Lee",
    class: "Class 1 | Year 5",
    subject: "Geography",
    semester: "2025 Spring",
    score: 83.4,
  },
  {
    id: 10,
    name: "Isabella Garcia",
    class: "Class 3 | Year 6",
    subject: "Math",
    semester: "2025 Autumn",
    score: 95.2,
  },
];

export async function getScoreList() {
  const { data: score, error } = await supabase.from("score").select("*");

  if (error) {
    throw new Error(error.message);
  }

  return score;
}

export async function insertScore(newScore) {
  const { data, error } = await supabase
    .from("score")
    .insert([newScore])
    .select();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getScoreByScoreId(scoreId) {
  const { data: score, error } = await supabase
    .from("score")
    .select("*")
    .eq("id", scoreId);

  if (error) {
    throw new Error(error.message);
  }

  return score;
}

export async function updateScore(scoreId, newScore) {
  const { data, error } = await supabase
    .from("score")
    .update(newScore)
    .eq("id", scoreId)
    .select();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
