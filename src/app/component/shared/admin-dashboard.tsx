"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, CalendarDays, Check, ChevronRight, LogOut, Pencil, Plus, Search, ShieldCheck, Trash2, Users, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AdminDoctors from "@/app/component/shared/admin-doctors";
import AdminPatients from "@/app/component/shared/admin-patients";
import AdminAnalytics from "@/app/component/shared/admin-analytics";
import { createAdminUser, changeAdminUserRole, updateAdminUser, deleteAdminUser, deleteAdminAppointment, getAdminData, reviewAdminAppointment, type AdminAppointment, type AdminUser } from "@/lib/admin-api";

type AdminDashboardUser = { name: string; email: string; image?: string | null };
type Section = "analytics" | "users" | "doctors" | "patients" | "appointments";

export default function AdminDashboard({ user }: { user: AdminDashboardUser }) {
  const router = useRouter();
  const [section, setSection] = useState<Section>("analytics");
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [appointments, setAppointments] = useState<AdminAppointment[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<AdminUser | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAdminData();
      setUsers(data.users);
      setAppointments(data.appointments);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load admin data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => { if (active) void refresh(); });
    return () => { active = false; };
  }, [refresh]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((item) => !query || `${item.name} ${item.email} ${item.role}`.toLowerCase().includes(query));
  }, [users, search]);
  const pendingAppointments = appointments.filter((item) => (item.status === "booked" && (!item.bookingStatus || item.bookingStatus === "pending")) || (item.status === "available" && item.approvalStatus === "pending")).length;
  const doctors = users.filter((item) => item.role === "doctor").length;
  const patients = users.filter((item) => item.role === "patient").length;

  async function runAction(action: () => Promise<unknown>, message: string): Promise<boolean> {
    setWorking(true); setError(""); setNotice("");
    try { await action(); await refresh(); setNotice(message); return true; }
    catch (cause) { setError(cause instanceof Error ? cause.message : "The action could not be completed."); return false; }
    finally { setWorking(false); }
  }

  async function handleSignOut() {
    await authClient.signOut(); router.replace("/"); router.refresh();
  }

  return (
    <main className="min-h-screen bg-[#f5f8f6] text-[#193c34]">
      <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-7 lg:px-10">
        <header className="flex items-center justify-between border-b border-[#dce8e1] pb-5">
          <Link href="/" className="flex items-center gap-3 font-semibold tracking-tight"><span className="grid size-10 place-items-center rounded-xl bg-[#dff0e8] text-[#117960]"><Activity size={20}/></span>Doctor<span className="-ml-3 text-[#117960]">Tracker</span><span className="ml-1 rounded-full border border-[#cfe0d7] px-2.5 py-1 text-[11px] font-medium tracking-wide text-[#55746a]">ADMIN</span></Link>
          <div className="flex items-center gap-3"><div className="hidden text-right sm:block"><p className="text-sm font-semibold">{user.name}</p><p className="text-xs text-[#71877d]">{user.email}</p></div><Button variant="outline" onClick={handleSignOut} className="h-9 rounded-full border-[#d7e4dc] bg-white px-3 text-[#45645a]"><LogOut size={15} className="mr-2"/>Sign out</Button></div>
        </header>

        <div className="grid gap-8 pt-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:pt-10">
          <aside className="lg:sticky lg:top-8 lg:h-fit">
            <p className="mb-3 px-3 text-xs font-semibold tracking-[.14em] text-[#82978d]">WORKSPACE</p>
            <nav className="flex gap-2 lg:flex-col" aria-label="Admin sections">
              <button onClick={() => setSection("analytics")} className={`flex flex-1 items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm transition lg:flex-none ${section === "analytics" ? "bg-[#167d67] font-medium text-white shadow-sm" : "text-[#527066] hover:bg-white"}`}><Activity size={17}/>Dashboard <ChevronRight className="ml-auto hidden size-4 lg:block"/></button>
              <button onClick={() => setSection("users")} className={`flex flex-1 items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm transition lg:flex-none ${section === "users" ? "bg-[#167d67] font-medium text-white shadow-sm" : "text-[#527066] hover:bg-white"}`}><Users size={17}/>Users <ChevronRight className="ml-auto hidden size-4 lg:block"/></button>
              <button onClick={() => setSection("doctors")} className={`flex flex-1 items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm transition lg:flex-none ${section === "doctors" ? "bg-[#167d67] font-medium text-white shadow-sm" : "text-[#527066] hover:bg-white"}`}><Users size={17}/>Doctors <ChevronRight className="ml-auto hidden size-4 lg:block"/></button>
              <button onClick={() => setSection("patients")} className={`flex flex-1 items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm transition lg:flex-none ${section === "patients" ? "bg-[#167d67] font-medium text-white shadow-sm" : "text-[#527066] hover:bg-white"}`}><Users size={17}/>Patients <ChevronRight className="ml-auto hidden size-4 lg:block"/></button>
              <button onClick={() => setSection("appointments")} className={`flex flex-1 items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm transition lg:flex-none ${section === "appointments" ? "bg-[#167d67] font-medium text-white shadow-sm" : "text-[#527066] hover:bg-white"}`}><CalendarDays size={17}/>Appointments <ChevronRight className="ml-auto hidden size-4 lg:block"/></button>
            </nav>
            <div className="mt-9 hidden border-t border-[#dce8e1] pt-5 lg:block"><p className="flex items-center gap-2 text-sm font-medium"><ShieldCheck size={16} className="text-[#16846d]"/>Administrator access</p><p className="mt-2 text-xs leading-5 text-[#80948a]">User roles and appointment decisions are saved to the connected database.</p></div>
          </aside>

          <section className="min-w-0">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm text-[#71877d]">Administration</p><h1 className="mt-1 text-3xl font-semibold tracking-[-.035em] sm:text-[2.15rem]">{section === "analytics" ? "Care overview" : section === "users" ? "People and access" : section === "doctors" ? "Doctor management" : section === "patients" ? "Patient management" : "Appointment review"}</h1><p className="mt-2 max-w-xl text-sm leading-6 text-[#72867d]">{section === "analytics" ? "A current view of accounts, appointments and doctor patient lists." : section === "users" ? "Manage patient and doctor accounts from one place." : section === "doctors" ? "Manage doctor profiles and the patients assigned to them." : section === "patients" ? "Manage patient information, care notes and doctor assignments." : "Review appointment requests and remove listings when needed."}</p></div>{section === "users" && <Button onClick={() => setCreateOpen((open) => !open)} className="h-10 rounded-full bg-[#167d67] px-4 text-white hover:bg-[#106651]"><Plus size={16} className="mr-2"/>{createOpen ? "Close form" : "Create user"}</Button>}</div>

            <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4"><Summary label="All users" value={users.length} /><Summary label="Doctors" value={doctors}/><Summary label="Patients" value={patients}/><Summary label="Pending review" value={pendingAppointments}/></div>

            {error && <div role="alert" className="mb-4 flex items-center justify-between rounded-xl border border-[#efd4ce] bg-[#fff7f5] px-4 py-3 text-sm text-[#9d5148]">{error}<button onClick={() => setError("")} aria-label="Dismiss error"><X size={16}/></button></div>}
            {notice && <div role="status" className="mb-4 rounded-xl border border-[#cfe5d8] bg-[#f0f8f3] px-4 py-3 text-sm text-[#27765d]">{notice}</div>}

            {editTarget && section === "users" && <EditUserForm user={editTarget} disabled={working} onCancel={() => setEditTarget(null)} onSave={async (data) => { if (await runAction(() => updateAdminUser(editTarget.id, data), "User details updated.")) setEditTarget(null); }}/ >}
            {createOpen && section === "users" && <CreateUserForm disabled={working} onCancel={() => setCreateOpen(false)} onCreate={async (data) => { if (await runAction(() => createAdminUser(data), "User account created.")) setCreateOpen(false); }}/ >}

            {section === "analytics" ? <AdminAnalytics/> : section === "doctors" ? <AdminDoctors patients={users.filter((person) => person.role === "patient")}/> : section === "patients" ? <AdminPatients doctors={users.filter((person) => person.role === "doctor")}/> : section === "users" ? <div className="overflow-hidden rounded-2xl border border-[#dce7e0] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e6eee9] px-5 py-4"><div><h2 className="font-semibold">User directory</h2><p className="mt-1 text-xs text-[#82958c]">{filteredUsers.length} accounts shown</p></div><div className="relative w-full sm:w-72"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#83958d]"/><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search people" className="h-9 rounded-full border-[#dce7e0] pl-9 text-sm"/></div></div>
              {loading ? <Loading/> : filteredUsers.length ? <div className="divide-y divide-[#edf2ef]">{filteredUsers.map((person) => <div key={person.id} className="grid gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_150px_auto_auto] sm:items-center"><div className="flex min-w-0 items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#e8f3ed] text-sm font-semibold text-[#38715e]">{initials(person.name)}</span><div className="min-w-0"><p className="truncate text-sm font-semibold">{person.name}</p><p className="truncate text-xs text-[#82948b]">{person.email}</p></div></div><select aria-label={`Role for ${person.name}`} disabled={working || person.protected} value={person.role} onChange={(event) => void runAction(() => changeAdminUserRole(person.id, event.target.value as "doctor" | "patient" | "admin"), "User role updated.")} className="h-9 rounded-lg border border-[#dce7e0] bg-white px-3 text-sm text-[#35564b] disabled:opacity-60"><option value="patient">Patient</option><option value="doctor">Doctor</option><option value="admin">Admin</option></select><Button variant="outline" aria-label={`Edit ${person.name}`} disabled={working || person.protected} onClick={() => { setCreateOpen(false); setEditTarget(person); }} className="h-9 rounded-lg border-[#dce7e0] px-3 text-[#456b5c]"><Pencil size={15}/><span className="ml-2 sm:hidden">Edit</span></Button><Button variant="outline" aria-label={`Delete ${person.name}`} disabled={working || person.protected} onClick={() => { if (window.confirm(`Delete ${person.name}'s account?`)) void runAction(() => deleteAdminUser(person.id), "User account deleted."); }} className="h-9 rounded-lg border-[#ecd8d4] px-3 text-[#a25147] hover:bg-[#fff7f5]"><Trash2 size={15}/><span className="ml-2 sm:hidden">Delete</span></Button></div>)}</div> : <Empty title="No users found" detail="Try another name or email."/>}
            </div> : <div className="overflow-hidden rounded-2xl border border-[#dce7e0] bg-white"><div className="border-b border-[#e6eee9] px-5 py-4"><h2 className="font-semibold">Doctor appointments</h2><p className="mt-1 text-xs text-[#82958c]">Approve or reject bookings, or remove a posted time.</p></div>{loading ? <Loading/> : appointments.length ? <div className="divide-y divide-[#edf2ef]">{appointments.map((appointment) => <AppointmentRow key={appointment.id} appointment={appointment} disabled={working} onDecision={(decision) => void runAction(() => reviewAdminAppointment(appointment.id, decision), `Booking ${decision}.`)} onDelete={() => { if (window.confirm("Delete this doctor appointment?")) void runAction(() => deleteAdminAppointment(appointment.id), "Appointment deleted."); }}/>)}</div> : <Empty title="No appointments yet" detail="Doctor posted appointment times will appear here."/>}</div>}
          </section>
        </div>
      </div>
    </main>
  );
}

function Summary({ label, value }: { label: string; value: number }) { return <div className="rounded-2xl border border-[#dce7e0] bg-white px-4 py-4 sm:px-5"><p className="text-xs text-[#7c9187]">{label}</p><p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p></div>; }
function initials(name: string) { return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "U"; }
function Loading() { return <div className="px-5 py-12 text-center text-sm text-[#83968d]">Loading account data…</div>; }
function Empty({ title, detail }: { title: string; detail: string }) { return <div className="px-5 py-14 text-center"><p className="font-medium">{title}</p><p className="mt-1 text-sm text-[#82958c]">{detail}</p></div>; }

function CreateUserForm({ disabled, onCancel, onCreate }: { disabled: boolean; onCancel: () => void; onCreate: (data: { name: string; email: string; password: string; role: "doctor" | "patient" | "admin" }) => Promise<void> }) {
  const [role, setRole] = useState<"doctor" | "patient" | "admin">("patient");
  const [formError, setFormError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setFormError("");
    const data = new FormData(event.currentTarget);
    try { await onCreate({ name: String(data.get("name")).trim(), email: String(data.get("email")).trim(), password: String(data.get("password")), role }); }
    catch (cause) { setFormError(cause instanceof Error ? cause.message : "Could not create account."); }
  }
  return <form onSubmit={submit} className="mb-5 rounded-2xl border border-[#dce7e0] bg-white p-5 sm:p-6"><div className="mb-5"><h2 className="font-semibold">Create an account</h2><p className="mt-1 text-sm text-[#82958c]">Choose a patient, doctor, or admin role.</p></div><div className="grid gap-4 sm:grid-cols-2"><Field label="Full name"><Input name="name" required maxLength={100} placeholder="Name" className="h-10"/></Field><Field label="Email"><Input name="email" required type="email" placeholder="name@example.com" className="h-10"/></Field><Field label="Temporary password"><Input name="password" required type="password" minLength={8} placeholder="At least 8 characters" className="h-10"/></Field><Field label="Role"><select value={role} onChange={(event) => setRole(event.target.value as "doctor" | "patient" | "admin")} className="h-10 rounded-lg border border-[#dce7e0] bg-white px-3 text-sm"><option value="patient">Patient</option><option value="doctor">Doctor</option><option value="admin">Admin</option></select></Field></div>{formError && <p role="alert" className="mt-4 text-sm text-[#a25147]">{formError}</p>}<div className="mt-5 flex justify-end gap-2"><Button type="button" variant="outline" onClick={onCancel} className="h-9 rounded-full px-4">Cancel</Button><Button disabled={disabled} className="h-9 rounded-full bg-[#167d67] px-4 text-white hover:bg-[#106651]">Create user</Button></div></form>;
}

function EditUserForm({ user, disabled, onCancel, onSave }: { user: AdminUser; disabled: boolean; onCancel: () => void; onSave: (data: { name: string; email: string; role: "doctor" | "patient" | "admin" }) => Promise<void> }) {
  const [role, setRole] = useState<"doctor" | "patient" | "admin">(user.role === "admin" || user.role === "doctor" ? user.role : "patient");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    await onSave({ name: String(data.get("name")).trim(), email: String(data.get("email")).trim(), role });
  }
  return <form onSubmit={submit} className="mb-5 rounded-2xl border border-[#dce7e0] bg-white p-5 sm:p-6"><div className="mb-5"><h2 className="font-semibold">Edit user</h2><p className="mt-1 text-sm text-[#82958c]">Update account details and access role.</p></div><div className="grid gap-4 sm:grid-cols-3"><Field label="Full name"><Input name="name" required maxLength={100} defaultValue={user.name} className="h-10"/></Field><Field label="Email"><Input name="email" required type="email" defaultValue={user.email} className="h-10"/></Field><Field label="Role"><select value={role} onChange={(event) => setRole(event.target.value as "doctor" | "patient" | "admin")} className="h-10 rounded-lg border border-[#dce7e0] bg-white px-3 text-sm"><option value="patient">Patient</option><option value="doctor">Doctor</option><option value="admin">Admin</option></select></Field></div><div className="mt-5 flex justify-end gap-2"><Button type="button" variant="outline" onClick={onCancel} className="h-9 rounded-full px-4">Cancel</Button><Button disabled={disabled} className="h-9 rounded-full bg-[#167d67] px-4 text-white hover:bg-[#106651]">Save changes</Button></div></form>;
}
function Field({ label, children }: { label: string; children: import("react").ReactNode }) { return <div className="grid gap-1.5"><Label className="text-xs text-[#627a6f]">{label}</Label>{children}</div>; }

function AppointmentRow({ appointment, disabled, onDecision, onDelete }: { appointment: AdminAppointment; disabled: boolean; onDecision: (decision: "approved" | "rejected") => void; onDelete: () => void }) {
  const bookingPending = appointment.status === "booked" && (!appointment.bookingStatus || appointment.bookingStatus === "pending");
  const listingPending = appointment.status === "available" && appointment.approvalStatus !== "approved";
  const reviewPending = bookingPending || listingPending;
  const status = appointment.status === "booked" ? (appointment.bookingStatus || "pending") : (appointment.approvalStatus || "pending");
  return <div className="grid gap-4 px-5 py-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-center"><div><p className="font-semibold">Dr. {appointment.doctorName}</p><p className="mt-1 text-xs text-[#82958c]">{appointment.date} at {appointment.time} · {appointment.duration} min</p></div><div className="text-sm">{appointment.status === "booked" ? <><p className="font-medium">{appointment.patientName || "Patient"}<span className="ml-2 rounded-full bg-[#f2f6f3] px-2 py-1 text-[11px] text-[#648074]">Booking {status}</span></p><p className="mt-1 text-xs text-[#82958c]">{appointment.patientEmail}{appointment.reason ? ` · ${appointment.reason}` : ""}</p>{appointment.bookingCode && <p className="mt-1 text-xs text-[#578073]">Code {appointment.bookingCode}</p>}</> : <p className="text-[#82958c]">Doctor listing · <span className="font-medium capitalize text-[#557368]">{status === "pending" ? "awaiting approval" : status}</span></p>}</div><div className="flex flex-wrap gap-2 lg:justify-end">{reviewPending && <><Button disabled={disabled} onClick={() => onDecision("approved")} className="h-8 rounded-full bg-[#167d67] px-3 text-xs text-white hover:bg-[#106651]"><Check size={14} className="mr-1"/>{listingPending ? "Approve listing" : "Approve"}</Button><Button disabled={disabled} onClick={() => onDecision("rejected")} variant="outline" className="h-8 rounded-full border-[#ead8d4] px-3 text-xs text-[#a25147]"><X size={14} className="mr-1"/>{listingPending ? "Reject listing" : "Reject"}</Button></>}<Button disabled={disabled} onClick={onDelete} variant="outline" aria-label="Delete appointment" className="h-8 rounded-full border-[#ead8d4] px-3 text-[#a25147]"><Trash2 size={14}/><span className="ml-1 text-xs">Delete</span></Button></div></div>;
}
