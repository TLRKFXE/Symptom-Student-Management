import { getConfig } from "@/utils/configHelper";

function parseSessionUser() {
  const tokenKey = getConfig("SUPABASE_TOKEN");
  if (!tokenKey) {
    return null;
  }

  const rawToken = localStorage.getItem(tokenKey);
  if (!rawToken) {
    return null;
  }

  try {
    const token = JSON.parse(rawToken);
    return token?.user || null;
  } catch {
    return null;
  }
}

export function useSessionUser() {
  function getSessionUser() {
    return parseSessionUser();
  }

  function getSessionUserId() {
    return getSessionUser()?.id || "";
  }

  function getSessionUserEmail() {
    return getSessionUser()?.email || "";
  }

  function getSessionUserMetadata() {
    return getSessionUser()?.user_metadata || {};
  }

  return {
    getSessionUser,
    getSessionUserId,
    getSessionUserEmail,
    getSessionUserMetadata,
  };
}

