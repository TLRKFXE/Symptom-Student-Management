/* import { faker } from "@faker-js/faker"; */
import { supabase } from "../utils/supabase";

/* const mockStudentList = [
  {
    id: "1",
    name: "John Doe",
    class: "Class 1 | Year 9",
    gender: "Male",
    teacher: "Mr. Smith",
  },
  {
    id: "2",
    name: "Emily Johnson",
    class: "Class 2 | Year 9",
    gender: "Female",
    teacher: "Ms. Williams",
  },
  {
    id: "3",
    name: "Michael Chen",
    class: "Class 1 | Year 8",
    gender: "Male",
    teacher: "Mr. Brown",
  },
  {
    id: "4",
    name: "Sarah Martinez",
    class: "Class 3 | Year 9",
    gender: "Female",
    teacher: "Mrs. Davis",
  },
  {
    id: "5",
    name: "David Wilson",
    class: "Class 2 | Year 8",
    gender: "Male",
    teacher: "Mr. Taylor",
  },
  {
    id: "6",
    name: "Sophie Anderson",
    class: "Class 1 | Year 9",
    gender: "Female",
    teacher: "Mr. Smith",
  },
  {
    id: "7",
    name: "James Lee",
    class: "Class 3 | Year 8",
    gender: "Male",
    teacher: "Ms. Moore",
  },
  {
    id: "8",
    name: "Olivia Garcia",
    class: "Class 2 | Year 9",
    gender: "Female",
    teacher: "Ms. Williams",
  },
  {
    id: "9",
    name: "Daniel Kim",
    class: "Class 1 | Year 8",
    gender: "Male",
    teacher: "Mr. Brown",
  },
  {
    id: "10",
    name: "Isabella Thompson",
    class: "Class 3 | Year 9",
    gender: "Female",
    teacher: "Mrs. Davis",
  },
  {
    id: "11",
    name: "Ethan Rodriguez",
    class: "Class 2 | Year 8",
    gender: "Male",
    teacher: "Mr. Taylor",
  },
  {
    id: "12",
    name: "Mia White",
    class: "Class 1 | Year 9",
    gender: "Female",
    teacher: "Mr. Smith",
  },
  {
    id: "13",
    name: "Alexander Brown",
    class: "Class 3 | Year 8",
    gender: "Male",
    teacher: "Ms. Moore",
  },
  {
    id: "14",
    name: "Charlotte Harris",
    class: "Class 2 | Year 9",
    gender: "Female",
    teacher: "Ms. Williams",
  },
  {
    id: "15",
    name: "William Clark",
    class: "Class 1 | Year 8",
    gender: "Male",
    teacher: "Mr. Brown",
  },
]; */

/* export function getStudentList() {
  return mockStudentList.map((student) => {
    return {
      ...student,
      avatar: faker.image.avatar(),
    };
  });
} */
export async function getStudentList(teacherId) {
  const { data: student, error } = await supabase
    .from("student")
    .select("*")
    .eq("teacher_id", teacherId);
  if (error) {
    throw new Error(error.message);
  }
  return student;
}

export async function insertStudent(newStudent) {
  const { data, error } = await supabase
    .from("student")
    .insert([newStudent])
    .select();

  if (error) {
    throw new Error(error.message);
  }
  return data;
}

export async function getStudentByStudentId(studentId) {
  const { data: students, error } = await supabase
    .from("student")
    .select("*")
    .eq("student_id", studentId);
  if (error) {
    throw new Error(error.message);
  }
  return students[0];
}

export async function updateStudent(studentId, newStudent) {
  const { data, error } = await supabase
    .from("student")
    .update(newStudent)
    .eq("student_id", studentId)
    .select();

  if (error) {
    throw new Error(error.message);
  }
  return data;
}
