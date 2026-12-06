"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, CalendarDays, ChevronRight, LogOut, ShieldCheck, Users } from "lucide-react";
import { authClient } from "@/features/auth/lib/auth-client";
import { Button } from "@/components/ui/button";
import AdminAnalytics from "@/features/admin/components/admin-analytics";
import AdminAppointments from "@/features/admin/components/admin-appointments";
import AdminDoctors from "@/features/admin/components/admin-doctors";
import AdminPatients from "@/features/admin/components/admin-patients";
import AdminUsers from "@/features/admin/components/admin-users";
import { getAdminData, type AdminSummary } from "@/features/admin/api/admin-api";

type AdminDashboardUser = { name: string; email: string; image?: string | null };
type Section = "analytics" | "users" | "doctors" | "patients" | "appointments";
const navItems: { id: Section; label: string; icon: typeof Users }[] = [
  { id: "analytics", label: "Dashboard", icon: Activity },
  { id: "users", label: "Users", icon: Users },
  { id: "doctors", label: "Doctors", icon: Users },
  { id: "patients", label: "Patients", icon: Users },
  { id: "appointments", label: "Appointments", icon: CalendarDays },
];

export default function AdminDashboard({ user }: { user: AdminDashboardUser }) {
  const router = useRouter();
  const [section, setSection] = useState<Section>("analytics");
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true); setError("");
    try { const result = await getAdminData(); setSummary(result.summary); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load admin summary."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => { if (active) void refresh(); });
    return () => { active = false; };
  }, [refresh]);

  async function handleSignOut() { await authClient.signOut(); router.replace("/"); router.refresh(); }
  const title: Record<Section, string> = { analytics: "Care overview", users: "People and access", doctors: "Doctor management", patients: "Patient management", appointments: "Appointment review" };
  const description: Record<Section, string> = {
    analytics: "A current view of accounts, appointments and doctor patient lists.",
    users: "Manage patient and doctor accounts from one place.",
    doctors: "Manage doctor profiles and the patients assigned to them.",
    patients: "Manage patient information, care notes and doctor assignments.",
    appointments: "Review doctor listings and patient booking requests.",
  };

  return <main className="min-h-screen bg-[#f5f8f6] text-[#193c34]">
    <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-7 lg:px-10">
      <header className="flex items-center justify-between border-b border-[#dce8e1] pb-5"><Link href="/" className="flex items-center gap-3 font-semibold tracking-tight"><span className="grid size-10 place-items-center rounded-xl bg-[#dff0e8] text-[#117960]"><Activity size={20}/></span>Doctor<span className="-ml-3 text-[#117960]">Tracker</span><span className="ml-1 rounded-full border border-[#cfe0d7] px-2.5 py-1 text-[11px] font-medium tracking-wide text-[#55746a]">ADMIN</span></Link><div className="flex items-center gap-3"><div className="hidden text-right sm:block"><p className="text-sm font-semibold">{user.name}</p><p className="text-xs text-[#71877d]">{user.email}</p></div><Button variant="outline" onClick={handleSignOut} className="h-9 rounded-full border-[#d7e4dc] bg-white px-3 text-[#45645a]"><LogOut size={15} className="mr-2"/>Sign out</Button></div></header>
      <div className="grid gap-8 pt-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:pt-10">
        <aside className="lg:sticky lg:top-8 lg:h-fit"><p className="mb-3 px-3 text-xs font-semibold tracking-[.14em] text-[#82978d]">WORKSPACE</p><nav className="flex gap-2 overflow-x-auto lg:flex-col" aria-label="Admin sections">{navItems.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setSection(id)} aria-current={section === id ? "page" : undefined} className={`flex flex-1 items-center gap-3 whitespace-nowrap rounded-xl px-3.5 py-3 text-left text-sm transition lg:flex-none ${section === id ? "bg-[#167d67] font-medium text-white shadow-sm" : "text-[#527066] hover:bg-white"}`}><Icon size={17}/>{label}<ChevronRight className="ml-auto hidden size-4 lg:block"/></button>)}</nav><div className="mt-9 hidden border-t border-[#dce8e1] pt-5 lg:block"><p className="flex items-center gap-2 text-sm font-medium"><ShieldCheck size={16} className="text-[#16846d]"/>Administrator access</p><p className="mt-2 text-xs leading-5 text-[#80948a]">Records load in small, filtered pages to keep administration responsive.</p></div></aside>
        <section className="min-w-0"><div className="mb-7"><p className="text-sm text-[#71877d]">Administration</p><h1 className="mt-1 text-3xl font-semibold tracking-[-.035em] sm:text-[2.15rem]">{title[section]}</h1><p className="mt-2 max-w-xl text-sm leading-6 text-[#72867d]">{description[section]}</p></div>
          {error && <p role="alert" className="mb-4 rounded-xl border border-[#efd4ce] bg-[#fff7f5] px-4 py-3 text-sm text-[#9d5148]">{error}</p>}
          <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4"><Summary label="All users" value={summary?.totalUsers ?? 0} loading={loading}/><Summary label="Doctors" value={summary?.totalDoctors ?? 0} loading={loading}/><Summary label="Patients" value={summary?.totalPatients ?? 0} loading={loading}/><Summary label="Pending review" value={(summary?.pendingListings ?? 0) + (summary?.pendingBookings ?? 0)} loading={loading}/></div>
          {section === "analytics" && <AdminAnalytics/>}
          {section === "users" && <AdminUsers onChanged={refresh}/>}
          {section === "doctors" && <AdminDoctors onChanged={refresh}/>}
          {section === "patients" && <AdminPatients onChanged={refresh}/>}
          {section === "appointments" && <AdminAppointments onChanged={refresh}/>}
        </section>
      </div>
    </div>
  </main>;
}

function Summary({ label, value, loading }: { label: string; value: number; loading: boolean }) { return <div className="rounded-2xl border border-[#dce7e0] bg-white px-4 py-4 sm:px-5"><p className="text-xs text-[#7c9187]">{label}</p><p className="mt-2 text-2xl font-semibold tracking-tight">{loading ? "—" : value.toLocaleString()}</p></div>; }
