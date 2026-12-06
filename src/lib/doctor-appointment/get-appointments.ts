export type AvailableAppointment = {
  id: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  duration: number;
  status: "available";
};

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export async function getAvailableAppointments() {
  const response = await fetch(`${API_BASE_URL}/api/patient/appointments/available`, {
    credentials: "include",
    cache: "no-store",
  });
  const result = (await response.json()) as { appointments?: AvailableAppointment[]; error?: string };
  if (!response.ok) throw new Error(result.error || "Could not load available appointment times.");
  return result.appointments || [];
}

export async function bookAvailableAppointment(appointmentId: string) {
  const response = await fetch(
    `${API_BASE_URL}/api/patient/appointments/${encodeURIComponent(appointmentId)}/book`,
    {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    },
  );
  const result = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(result.error || "Could not book this appointment.");
}
