export type PatientBooking = {
  id: string;
  doctorName: string;
  date: string;
  time: string;
  duration: number;
  status: "booked";
  bookingStatus?: "pending" | "approved" | "rejected";
  bookingCode?: string;
  reason: string;
  patientPhone?: string;
  notes?: string;
};

export type UpdatePatientBookingInput = {
  reason: string;
  phone: string;
  notes: string;
};

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export async function getPatientBookings() {
  const response = await fetch(`${API_BASE_URL}/api/patient/appointments/mine`, {
    credentials: "include",
    cache: "no-store",
  });
  const result = (await response.json()) as { appointments?: PatientBooking[]; error?: string };
  if (!response.ok) throw new Error(result.error || "Could not load your bookings.");
  return result.appointments || [];
}

export async function updatePatientBooking(id: string, input: UpdatePatientBookingInput) {
  const response = await fetch(`${API_BASE_URL}/api/patient/appointments/${encodeURIComponent(id)}`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const result = (await response.json()) as { appointment?: PatientBooking; error?: string };
  if (!response.ok || !result.appointment) throw new Error(result.error || "Could not update this booking.");
  return result.appointment;
}

export async function cancelPatientBooking(id: string) {
  const response = await fetch(`${API_BASE_URL}/api/patient/appointments/${encodeURIComponent(id)}`, {
    method: "DELETE",
    credentials: "include",
  });
  const result = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(result.error || "Could not cancel this booking.");
}
