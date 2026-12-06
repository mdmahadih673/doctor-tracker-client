const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  emailVerified: boolean;
  createdAt?: string;
  protected?: boolean;
};

export type AdminAppointment = {
  id: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  duration: number;
  status: "available" | "booked";
  approvalStatus?: "pending" | "approved" | "rejected";
  bookingStatus?: "pending" | "approved" | "rejected";
  patientName?: string;
  patientEmail?: string;
  patientPhone?: string;
  reason?: string;
  bookingCode?: string;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Admin request failed.");
  return result as T;
}

export async function getAdminData() {
  return request<{ users: AdminUser[]; appointments: AdminAppointment[] }>("/api/admin/overview");
}

export async function createAdminUser(input: { name: string; email: string; password: string; role: "doctor" | "patient" | "admin" }) {
  return request<{ user: AdminUser }>("/api/admin/users", { method: "POST", body: JSON.stringify(input) });
}

export async function changeAdminUserRole(id: string, role: "doctor" | "patient" | "admin") {
  return request<{ user: AdminUser }>(`/api/admin/users/${encodeURIComponent(id)}/role`, { method: "PATCH", body: JSON.stringify({ role }) });
}

export async function updateAdminUser(id: string, input: { name: string; email: string; role: "doctor" | "patient" | "admin" }) {
  return request<{ user: AdminUser }>(`/api/admin/users/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(input) });
}

export async function deleteAdminUser(id: string) {
  return request<{ success: boolean }>(`/api/admin/users/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function reviewAdminAppointment(id: string, decision: "approved" | "rejected") {
  return request<{ appointment: AdminAppointment }>(`/api/admin/appointments/${encodeURIComponent(id)}/decision`, { method: "PATCH", body: JSON.stringify({ decision }) });
}

export async function deleteAdminAppointment(id: string) {
  return request<{ success: boolean }>(`/api/admin/appointments/${encodeURIComponent(id)}`, { method: "DELETE" });
}
