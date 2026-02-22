import { useSessionUser } from "@/hooks/useSessionUser";

export function useAvatarFileName() {
  const { getSessionUserEmail } = useSessionUser();

  function createAvatarFileName() {
    const email = getSessionUserEmail() || "user";
    const safeEmail = email.replace(/[^a-zA-Z0-9._-]/g, "_");

    return `${safeEmail}-${Date.now()}.png`;
  }

  return { createAvatarFileName };
}

