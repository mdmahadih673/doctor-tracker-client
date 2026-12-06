export type AddDoctorAppointmentInput = {
  date: string;
  time: string;
  duration: number;
};

export type DoctorAppointment = AddDoctorAppointmentInput & {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorEmail?: string;
  status: "available" | "booked";
  bookingStatus?: "pending" | "approved" | "rejected";
  createdAt: string;
  updatedAt: string;
  patientName?: string;
  patientEmail?: string;
  patientPhone?: string;
  reason?: string;
  notes?: string;
  bookingCode?: string;
};

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export async function addDoctorAppointment(input: AddDoctorAppointmentInput) {
  const response = await fetch(`${API_BASE_URL}/api/doctor/appointments`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const result = (await response.json()) as { appointment?: DoctorAppointment; error?: string };
  if (!response.ok || !result.appointment) {
    throw new Error(result.error || "Could not add the appointment time.");
  }

  return result.appointment;
}

async function readAppointmentResponse(response: Response) {
  const result = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(result.error || "Could not update appointments.");
  return result;
}

export async function getDoctorAppointments() {
  const response = await fetch(`${API_BASE_URL}/api/doctor/appointments`, {
    credentials: "include",
    cache: "no-store",
  });
  const result = (await response.json()) as { appointments?: DoctorAppointment[]; error?: string };
  if (!response.ok) throw new Error(result.error || "Could not load your appointments.");
  return result.appointments || [];
}

export async function updateDoctorAppointment(id: string, input: AddDoctorAppointmentInput) {
  const response = await fetch(`${API_BASE_URL}/api/doctor/appointments/${encodeURIComponent(id)}`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const result = (await response.json()) as { appointment?: DoctorAppointment; error?: string };
  if (!response.ok || !result.appointment) {
    throw new Error(result.error || "Could not update this appointment.");
  }
  return result.appointment;
}

export async function deleteDoctorAppointment(id: string) {
  const response = await fetch(`${API_BASE_URL}/api/doctor/appointments/${encodeURIComponent(id)}`, {
    method: "DELETE",
    credentials: "include",
  });
  await readAppointmentResponse(response);
}

export async function decideDoctorAppointment(id: string, decision: "approved" | "rejected") {
  const response = await fetch(`${API_BASE_URL}/api/doctor/appointments/${encodeURIComponent(id)}/decision`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ decision }),
  });
  const result = (await response.json()) as { appointment?: DoctorAppointment; error?: string };
  if (!response.ok || !result.appointment) {
    throw new Error(result.error || "Could not update this appointment request.");
  }
  return result.appointment;
}
