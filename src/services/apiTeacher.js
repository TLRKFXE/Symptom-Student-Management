import { supabase } from "@/utils/supabase";

export async function createTeacher(teacher) {
  const { error } = await supabase.from("teacher").insert([teacher]);
  /* 这里用数组是因为可以插入多个对象，但是这里只插入一个 */

  if (error) {
    throw new Error(error.message);
  }
}

export async function getTeacherByTeacherId(teacherId) {
  const { data: teacher, error } = await supabase
    .from("teacher")
    .select("class_in_charge")
    .eq("teacher_id", teacherId);

  if (error) {
    throw new Error(error.message);
  }

  return teacher;
}
