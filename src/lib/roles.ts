export const accountRoles = ["patient", "doctor"] as const;

export type AccountRole = (typeof accountRoles)[number];

export function isAccountRole(value: unknown): value is AccountRole {
  return value === "patient" || value === "doctor";
}

export function getRoleLabel(role: string | null | undefined) {
  if (role === "doctor") return "Doctor";
  if (role === "patient") return "Patient";
  return "Account";
}
