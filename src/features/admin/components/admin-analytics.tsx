"use client";

import { useEffect, useState } from "react";
import { Activity, CalendarDays, Stethoscope, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getAdminAnalytics, type AdminAnalytics } from "@/features/admin/api/admin-api";

export default function AdminAnalytics() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      void getAdminAnalytics().then((result) => { if (active) setData(result); })
        .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "Could not load analytics."); });
    });
    return () => { active = false; };
  }, []);

  if (error) return <p role="alert" className="rounded-xl border border-[#efd4ce] bg-[#fff7f5] px-4 py-3 text-sm text-[#9d5148]">{error}</p>;
  if (!data) return <div className="grid gap-4 md:grid-cols-2"><div className="h-28 animate-pulse rounded-2xl bg-[#e8efeb]"/><div className="h-28 animate-pulse rounded-2xl bg-[#e8efeb]"/><div className="h-80 animate-pulse rounded-2xl bg-[#e8efeb] md:col-span-2"/></div>;

  const topDoctors = data.patientsByDoctor.slice(0, 10);
  const monthlyLabel = (value: string) => new Date(`${value}-01T00:00:00.000Z`).toLocaleDateString(undefined, { month: "short", year: "2-digit", timeZone: "UTC" });

  return <div className="space-y-5">
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4"><Metric icon={Stethoscope} label="Doctors" value={data.summary.totalDoctors}/><Metric icon={Users} label="Patients" value={data.summary.totalPatients}/><Metric icon={CalendarDays} label="Pending listings" value={data.summary.pendingListings}/><Metric icon={Activity} label="Pending bookings" value={data.summary.pendingBookings}/></div>
    <div className="grid gap-5 xl:grid-cols-2">
      <ChartPanel title="New accounts" detail="Doctor and patient registrations by month"><div className="h-72 w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.monthly} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}><CartesianGrid vertical={false} stroke="#e8efeb" strokeDasharray="3 3"/><XAxis dataKey="month" tickFormatter={monthlyLabel} tickLine={false} axisLine={false} tick={{ fill: "#80938a", fontSize: 11 }}/><YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#80938a", fontSize: 11 }}/><Tooltip labelFormatter={(label) => monthlyLabel(String(label))} contentStyle={{ border: "1px solid #dce7e0", borderRadius: 12, fontSize: 12 }}/><Legend wrapperStyle={{ fontSize: 12, color: "#627a6f" }}/><Bar dataKey="doctors" name="Doctors" fill="#347a67" radius={[4, 4, 0, 0]}/><Bar dataKey="patients" name="Patients" fill="#9bbfb0" radius={[4, 4, 0, 0]}/></BarChart></ResponsiveContainer></div></ChartPanel>
      <ChartPanel title="Appointments" detail="Booked appointments by scheduled month"><div className="h-72 w-full"><ResponsiveContainer width="100%" height="100%"><LineChart data={data.monthly} margin={{ top: 12, right: 12, left: -20, bottom: 0 }}><CartesianGrid vertical={false} stroke="#e8efeb" strokeDasharray="3 3"/><XAxis dataKey="month" tickFormatter={monthlyLabel} tickLine={false} axisLine={false} tick={{ fill: "#80938a", fontSize: 11 }}/><YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#80938a", fontSize: 11 }}/><Tooltip labelFormatter={(label) => monthlyLabel(String(label))} contentStyle={{ border: "1px solid #dce7e0", borderRadius: 12, fontSize: 12 }}/><Line type="monotone" dataKey="appointments" name="Appointments" stroke="#16816a" strokeWidth={2.5} dot={{ r: 3, fill: "#16816a" }} activeDot={{ r: 5 }}/></LineChart></ResponsiveContainer></div></ChartPanel>
    </div>
    <ChartPanel title="Patients per doctor" detail="Active assignments and booked patients, showing the ten largest care teams"><div className="w-full" style={{ height: Math.max(240, topDoctors.length * 42) }}>{topDoctors.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={topDoctors} layout="vertical" margin={{ top: 4, right: 20, left: 4, bottom: 0 }}><CartesianGrid horizontal={false} stroke="#e8efeb" strokeDasharray="3 3"/><XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#80938a", fontSize: 11 }}/><YAxis type="category" dataKey="doctorName" width={132} tickLine={false} axisLine={false} tick={{ fill: "#526e63", fontSize: 11 }} tickFormatter={(name) => `Dr. ${name}`}/><Tooltip contentStyle={{ border: "1px solid #dce7e0", borderRadius: 12, fontSize: 12 }}/><Bar dataKey="totalPatients" name="Patients" fill="#347a67" radius={[0, 5, 5, 0]} barSize={18}/></BarChart></ResponsiveContainer> : <div className="grid h-full place-items-center text-sm text-[#82958c]">Patient assignments will appear here as care relationships are added.</div>}</div></ChartPanel>
  </div>;
}

function Metric({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: number }) { return <div className="rounded-2xl border border-[#dce7e0] bg-white p-4 sm:p-5"><div className="flex items-center justify-between gap-3"><p className="text-xs text-[#7c9187]">{label}</p><Icon size={16} className="text-[#16816a]"/></div><p className="mt-3 text-2xl font-semibold tracking-tight text-[#193c34]">{value.toLocaleString()}</p></div>; }
function ChartPanel({ title, detail, children }: { title: string; detail: string; children: React.ReactNode }) { return <section className="min-w-0 rounded-2xl border border-[#dce7e0] bg-white p-4 sm:p-5"><div className="mb-4"><h2 className="font-semibold text-[#193c34]">{title}</h2><p className="mt-1 text-xs leading-5 text-[#82958c]">{detail}</p></div>{children}</section>; }
