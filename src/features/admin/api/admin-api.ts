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

export type AdminDoctor = {
  id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  hospital: string;
  createdAt?: string;
  emailVerified?: boolean;
};

export type AdminPatient = AdminUser & { phone?: string; condition?: string };
export type AdminAnalytics = {
  summary: { totalDoctors: number; totalPatients: number; pendingListings: number; pendingBookings: number };
  monthly: { month: string; doctors: number; patients: number; appointments: number }[];
  patientsByDoctor: { doctorId: string; doctorName: string; totalPatients: number }[];
};
export type AdminSummary = { totalUsers: number; totalDoctors: number; totalPatients: number; pendingListings: number; pendingBookings: number };
export type AdminUserFilters = { page: number; limit: number; search?: string; role?: string };
export type AdminAppointmentFilters = { page: number; limit: number; search?: string; review?: string; from?: string; to?: string };

export type AdminDoctorFilters = { page: number; limit: number; search?: string; specialization?: string; condition?: string; from?: string; to?: string };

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
  return request<{ summary: AdminSummary }>("/api/admin/overview");
}

export async function getAdminUsers(filters: AdminUserFilters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, String(value)); });
  return request<{ users: AdminUser[]; page: number; limit: number; total: number; totalPages: number }>(`/api/admin/users?${params}`);
}

export async function getAdminAppointments(filters: AdminAppointmentFilters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, String(value)); });
  return request<{ appointments: AdminAppointment[]; page: number; limit: number; total: number; totalPages: number }>(`/api/admin/appointments?${params}`);
}

export async function getAdminAnalytics() {
  return request<AdminAnalytics>("/api/admin/analytics");
}

export async function getAdminDoctors(filters: AdminDoctorFilters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, String(value)); });
  return request<{ doctors: AdminDoctor[]; page: number; limit: number; total: number; totalPages: number }>(`/api/admin/doctors?${params}`);
}

export async function createAdminDoctor(input: { name: string; email: string; password: string; phone: string; specialization: string; hospital: string }) {
  return request<{ doctor: AdminDoctor }>("/api/admin/doctors", { method: "POST", body: JSON.stringify(input) });
}

export async function updateAdminDoctor(id: string, input: Omit<AdminDoctor, "id" | "createdAt" | "emailVerified">) {
  return request<{ doctor: AdminDoctor }>(`/api/admin/doctors/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(input) });
}

export async function getAdminDoctorPatients(id: string) {
  return request<{ patients: AdminUser[]; total: number }>(`/api/admin/doctors/${encodeURIComponent(id)}/patients`);
}

export async function addPatientToDoctor(doctorId: string, patientId: string) {
  return request<{ success: boolean }>(`/api/admin/doctors/${encodeURIComponent(doctorId)}/patients`, { method: "POST", body: JSON.stringify({ patientId }) });
}

export async function removePatientFromDoctor(doctorId: string, patientId: string) {
  return request<{ success: boolean }>(`/api/admin/doctors/${encodeURIComponent(doctorId)}/patients/${encodeURIComponent(patientId)}`, { method: "DELETE" });
}

export async function getAdminPatients(filters: AdminDoctorFilters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, String(value)); });
  return request<{ patients: AdminPatient[]; page: number; limit: number; total: number; totalPages: number }>(`/api/admin/patients?${params}`);
}

export async function createAdminPatient(input: { name: string; email: string; password: string; phone: string; condition: string; doctorId?: string }) {
  return request<{ patient: AdminPatient }>("/api/admin/patients", { method: "POST", body: JSON.stringify(input) });
}

export async function updateAdminPatient(id: string, input: { name: string; email: string; phone: string; condition: string }) {
  return request<{ patient: AdminPatient }>(`/api/admin/patients/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(input) });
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
