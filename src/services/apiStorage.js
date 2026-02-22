import { supabase } from "../utils/supabase.js";

export async function uploadAvatar(avatarFile, newAvatarFileName) {
  const { error } = await supabase.storage
    .from("avatars")
    .upload(`public/${newAvatarFileName}`, avatarFile, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error(error.message);
  }
}
