"use client";

import { useCallback, useEffect, useState } from "react";

export type PreviewAppointment = {
  id: string;
  doctorName: string;
  date: string;
  time: string;
  duration: number;
  status: "available" | "booked";
  patientName?: string;
  patientEmail?: string;
};

const STORAGE_KEY = "doctor-tracker.preview-appointments.v1";
const UPDATE_EVENT = "doctor-tracker-preview-appointments-updated";

function dateAfter(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function demoAppointments(): PreviewAppointment[] {
  return [
    { id: "preview-slot-1", doctorName: "Dr. Sample Doctor", date: dateAfter(1), time: "10:00", duration: 30, status: "available" },
    { id: "preview-slot-2", doctorName: "Dr. Sample Doctor", date: dateAfter(1), time: "11:30", duration: 30, status: "available" },
    { id: "preview-slot-3", doctorName: "Dr. Sample Doctor", date: dateAfter(2), time: "16:00", duration: 45, status: "available" },
  ];
}

function readAppointments() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed: unknown = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed as PreviewAppointment[];
    }
  } catch {
    // Keep the preview usable when browser storage is unavailable.
  }
  return demoAppointments();
}

export function usePreviewAppointments() {
  const [appointments, setAppointments] = useState<PreviewAppointment[]>([]);

  useEffect(() => {
    const syncAppointments = () => setAppointments(readAppointments());
    syncAppointments();
    window.addEventListener("storage", syncAppointments);
    window.addEventListener(UPDATE_EVENT, syncAppointments);
    return () => {
      window.removeEventListener("storage", syncAppointments);
      window.removeEventListener(UPDATE_EVENT, syncAppointments);
    };
  }, []);

  const updateAppointments = useCallback((update: (current: PreviewAppointment[]) => PreviewAppointment[]) => {
    const current = readAppointments();
    const next = update(current);
    setAppointments(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(UPDATE_EVENT));
    } catch {
      // State still updates for this page when storage is unavailable.
    }
  }, []);

  const addAppointment = useCallback((appointment: Omit<PreviewAppointment, "id" | "status">) => {
    updateAppointments((current) => [
      { ...appointment, id: `preview-slot-${Date.now()}`, status: "available" },
      ...current,
    ]);
  }, [updateAppointments]);

  const bookAppointment = useCallback((id: string, patient: { name: string; email: string }) => {
    updateAppointments((current) => current.map((appointment) =>
      appointment.id === id && appointment.status === "available"
        ? { ...appointment, status: "booked", patientName: patient.name, patientEmail: patient.email }
        : appointment,
    ));
  }, [updateAppointments]);

  return { appointments, addAppointment, bookAppointment };
}
