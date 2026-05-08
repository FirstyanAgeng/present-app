export type AuthRole = "user" | "admin" | "superadmin";

export type AuthState = {
  branchName: string;
  username: string;
  employeeId?: string | null;
  role: AuthRole;
  token: string;
};

export const AUTH_STORAGE_KEY = "presensi_auth";

export const getHomePathForRole = (role?: AuthRole | null) => {
  if (role === "superadmin") return "/admin";
  if (role === "admin") return "/dashboard";
  return "/";
};

export const canAccessDashboard = (role?: AuthRole | null) =>
  role === "admin" || role === "superadmin";

export const canAccessSuperAdmin = (role?: AuthRole | null) =>
  role === "superadmin";

export const getStoredAuth = (): AuthState | null => {
  if (typeof window === "undefined") return null;

  const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<AuthState>;
    if (!parsed.branchName || !parsed.username || !parsed.token) return null;

    return {
      branchName: parsed.branchName,
      username: parsed.username,
      employeeId: typeof parsed.employeeId === "string" ? parsed.employeeId : null,
      role:
        parsed.role === "admin" || parsed.role === "superadmin"
          ? parsed.role
          : "user",
      token: parsed.token || "",
    };
  } catch {
    return null;
  }
};

export const saveAuth = (auth: AuthState) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
};

export const clearAuth = () => {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
};
