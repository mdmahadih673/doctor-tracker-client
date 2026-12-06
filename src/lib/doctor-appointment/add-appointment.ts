export type AddDoctorAppointmentInput = {
  date: string;
  time: string;
  duration: number;
};

export type DoctorAppointment = AddDoctorAppointmentInput & {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorEmail: string;
  status: "available";
  createdAt: string;
  updatedAt: string;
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
