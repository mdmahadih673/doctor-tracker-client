"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Pencil, Plus, Search, Trash2, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addPatientToDoctor, createAdminDoctor, getAdminDoctorPatients, getAdminDoctors, getAdminUsers, removePatientFromDoctor, updateAdminDoctor, type AdminDoctor, type AdminUser } from "@/features/admin/api/admin-api";

type DoctorFields = { name: string; email: string; phone: string; specialization: string; hospital: string };
const emptyFields: DoctorFields = { name: "", email: "", phone: "", specialization: "", hospital: "" };

export default function AdminDoctors({ onChanged }: { onChanged: () => Promise<void> }) {
  const [patients, setPatients] = useState<AdminUser[]>([]);
  const [doctors, setDoctors] = useState<AdminDoctor[]>([]);
  const [filters, setFilters] = useState({ page: 1, limit: 10, search: "", specialization: "", from: "", to: "" });
  const [draftFilters, setDraftFilters] = useState({ search: "", specialization: "", from: "", to: "" });
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<AdminDoctor | null>(null);
  const [patientDoctor, setPatientDoctor] = useState<AdminDoctor | null>(null);
  const [doctorPatients, setDoctorPatients] = useState<AdminUser[]>([]);
  const [patientChoice, setPatientChoice] = useState("");
  const [patientsLoading, setPatientsLoading] = useState(false);

  const loadDoctors = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const result = await getAdminDoctors(filters);
      setDoctors(result.doctors); setTotal(result.total); setTotalPages(result.totalPages);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load doctors."); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => { if (active) void loadDoctors(); });
    return () => { active = false; };
  }, [loadDoctors]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => { void getAdminUsers({ page: 1, limit: 50, role: "patient" }).then((result) => { if (active) setPatients(result.users); }).catch(() => {}); });
    return () => { active = false; };
  }, []);

  const assignedIds = useMemo(() => new Set(doctorPatients.map((patient) => patient.id)), [doctorPatients]);

  async function runAction(action: () => Promise<unknown>, message: string) {
    setWorking(true); setError(""); setNotice("");
    try { await action(); setNotice(message); return true; }
    catch (cause) { setError(cause instanceof Error ? cause.message : "The action could not be completed."); return false; }
    finally { setWorking(false); }
  }

  async function openPatientList(doctor: AdminDoctor) {
    setPatientDoctor(doctor); setPatientsLoading(true); setDoctorPatients([]); setError(""); setNotice("");
    try { const result = await getAdminDoctorPatients(doctor.id); setDoctorPatients(result.patients); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load this doctor's patients."); }
    finally { setPatientsLoading(false); }
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    const input = { ...Object.fromEntries(Object.keys(emptyFields).map((key) => [key, String(data.get(key) || "").trim()])), password: String(data.get("password") || "") } as DoctorFields & { password: string };
    if (await runAction(() => createAdminDoctor(input), "Doctor account created.")) {
      setCreateOpen(false); await loadDoctors(); await onChanged();
    }
  }

  async function handleEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!editTarget) return;
    const data = new FormData(event.currentTarget);
    const input = Object.fromEntries(Object.keys(emptyFields).map((key) => [key, String(data.get(key) || "").trim()])) as DoctorFields;
    if (await runAction(() => updateAdminDoctor(editTarget.id, input), "Doctor details updated.")) {
      setEditTarget(null); await loadDoctors();
      if (patientDoctor?.id === editTarget.id) setPatientDoctor({ ...editTarget, ...input });
    }
  }

  async function assignPatient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!patientDoctor || !patientChoice) return;
    if (await runAction(() => addPatientToDoctor(patientDoctor.id, patientChoice), "Patient added to the doctor.")) {
      setPatientChoice(""); await openPatientList(patientDoctor);
    }
  }

  async function removePatient(patient: AdminUser) {
    if (!patientDoctor || !window.confirm(`Remove ${patient.name} from Dr. ${patientDoctor.name}'s patient list?`)) return;
    if (await runAction(() => removePatientFromDoctor(patientDoctor.id, patient.id), "Patient removed from the doctor.")) await openPatientList(patientDoctor);
  }

  return <section className="overflow-hidden rounded-2xl border border-[#dce7e0] bg-white">
    {patientDoctor ? <>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6eee9] px-5 py-4"><div className="flex items-center gap-3"><Button variant="outline" size="icon" aria-label="Back to doctors" onClick={() => setPatientDoctor(null)} className="size-9 rounded-full border-[#dce7e0]"><ArrowLeft size={16}/></Button><div><h2 className="font-semibold">Dr. {patientDoctor.name}&apos;s patients</h2><p className="mt-1 text-xs text-[#82958c]">Patients assigned to this doctor and patients with bookings.</p></div></div><span className="text-xs text-[#82958c]">{doctorPatients.length} patients</span></div>
      <div className="p-5">
        <form onSubmit={assignPatient} className="mb-5 flex flex-col gap-2 sm:flex-row"><select required value={patientChoice} onChange={(event) => setPatientChoice(event.target.value)} className="h-10 min-w-0 flex-1 rounded-lg border border-[#dce7e0] bg-white px-3 text-sm text-[#35564b]"><option value="">Choose a patient to add</option>{patients.filter((patient) => !assignedIds.has(patient.id)).map((patient) => <option value={patient.id} key={patient.id}>{patient.name} · {patient.email}</option>)}</select><Button disabled={working || !patientChoice} className="h-10 rounded-full bg-[#167d67] px-4 text-white hover:bg-[#106651]"><Plus size={15} className="mr-2"/>Add patient</Button></form>
        {patientsLoading ? <EmptyState>Loading patient list…</EmptyState> : doctorPatients.length ? <div className="divide-y divide-[#edf2ef] rounded-xl border border-[#e7eee9]">{doctorPatients.map((patient) => <div key={patient.id} className="flex items-center justify-between gap-3 px-4 py-3"><div className="min-w-0"><p className="truncate text-sm font-semibold">{patient.name}</p><p className="truncate text-xs text-[#82948b]">{patient.email}</p></div><Button variant="outline" disabled={working} onClick={() => void removePatient(patient)} className="h-8 rounded-full border-[#ecd8d4] px-3 text-xs text-[#a25147]"><Trash2 size={14} className="mr-1.5"/>Remove</Button></div>)}</div> : <EmptyState>This doctor has no patients assigned yet.</EmptyState>}
      </div>
    </> : <>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e6eee9] px-5 py-4"><div><h2 className="font-semibold">Doctor directory</h2><p className="mt-1 text-xs text-[#82958c]">{total} doctors · search, filter and manage their patient lists.</p></div><Button onClick={() => { setEditTarget(null); setCreateOpen((open) => !open); }} className="h-9 rounded-full bg-[#167d67] px-4 text-white hover:bg-[#106651]"><Plus size={15} className="mr-2"/>{createOpen ? "Close" : "Add doctor"}</Button></div>
      {error && <InlineMessage tone="error" onClose={() => setError("")}>{error}</InlineMessage>}{notice && <InlineMessage onClose={() => setNotice("")}>{notice}</InlineMessage>}
      {createOpen && <DoctorForm title="Add a doctor" submitLabel="Create doctor" disabled={working} onCancel={() => setCreateOpen(false)} onSubmit={handleCreate}/>}
      {editTarget && <DoctorForm key={editTarget.id} title="Edit doctor" submitLabel="Save changes" doctor={editTarget} disabled={working} onCancel={() => setEditTarget(null)} onSubmit={handleEdit}/>}
      <form onSubmit={(event) => { event.preventDefault(); setFilters({ ...draftFilters, page: 1, limit: 10 }); }} className="grid gap-3 border-b border-[#edf2ef] p-4 sm:grid-cols-2 xl:grid-cols-[minmax(190px,1fr)_minmax(150px,.8fr)_150px_150px_auto]"><div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#83958d]"/><Input value={draftFilters.search} onChange={(event) => setDraftFilters({ ...draftFilters, search: event.target.value })} placeholder="Search name, email, hospital" className="h-9 rounded-lg border-[#dce7e0] pl-9 text-sm"/></div><Input value={draftFilters.specialization} onChange={(event) => setDraftFilters({ ...draftFilters, specialization: event.target.value })} placeholder="Specialization" aria-label="Filter by specialization" className="h-9 rounded-lg border-[#dce7e0] text-sm"/><Input type="date" aria-label="Joined from" value={draftFilters.from} onChange={(event) => setDraftFilters({ ...draftFilters, from: event.target.value })} className="h-9 rounded-lg border-[#dce7e0] text-sm"/><Input type="date" aria-label="Joined until" value={draftFilters.to} onChange={(event) => setDraftFilters({ ...draftFilters, to: event.target.value })} className="h-9 rounded-lg border-[#dce7e0] text-sm"/><Button type="submit" variant="outline" className="h-9 rounded-lg border-[#dce7e0] px-4">Apply filters</Button></form>
      {error && !patientDoctor && !createOpen && <div className="sr-only" role="alert">{error}</div>}
      {loading ? <EmptyState>Loading doctors…</EmptyState> : doctors.length ? <div className="divide-y divide-[#edf2ef]">{doctors.map((doctor) => <DoctorRow key={doctor.id} doctor={doctor} onEdit={() => { setCreateOpen(false); setEditTarget(doctor); }} onPatients={() => void openPatientList(doctor)}/>)}</div> : <EmptyState>No doctors match these filters.</EmptyState>}
      <div className="flex items-center justify-between border-t border-[#edf2ef] px-5 py-3 text-xs text-[#82958c]"><span>Page {Math.min(filters.page, Math.max(totalPages, 1))} of {Math.max(totalPages, 1)} · {total} doctors</span><div className="flex gap-2"><Button variant="outline" size="icon" aria-label="Previous page" disabled={filters.page <= 1 || loading} onClick={() => setFilters({ ...filters, page: filters.page - 1 })} className="size-8 rounded-lg border-[#dce7e0]"><ChevronLeft size={15}/></Button><Button variant="outline" size="icon" aria-label="Next page" disabled={filters.page >= totalPages || loading} onClick={() => setFilters({ ...filters, page: filters.page + 1 })} className="size-8 rounded-lg border-[#dce7e0]"><ChevronRight size={15}/></Button></div></div>
    </>}
  </section>;
}

function DoctorRow({ doctor, onEdit, onPatients }: { doctor: AdminDoctor; onEdit: () => void; onPatients: () => void }) {
  return <div className="grid gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-center"><div className="min-w-0"><p className="truncate text-sm font-semibold">Dr. {doctor.name}</p><p className="truncate text-xs text-[#82948b]">{doctor.email} · {doctor.phone}</p></div><div className="min-w-0"><p className="truncate text-sm text-[#35564b]">{doctor.specialization}</p><p className="truncate text-xs text-[#82948b]">{doctor.hospital}</p></div><div className="flex gap-2"><Button variant="outline" onClick={onPatients} className="h-8 rounded-full border-[#dce7e0] px-3 text-xs text-[#456b5c]"><Users size={14} className="mr-1.5"/>Patients</Button><Button variant="outline" onClick={onEdit} aria-label={`Edit Dr. ${doctor.name}`} className="h-8 rounded-full border-[#dce7e0] px-3 text-[#456b5c]"><Pencil size={14}/></Button></div></div>;
}

function DoctorForm({ title, submitLabel, doctor, disabled, onCancel, onSubmit }: { title: string; submitLabel: string; doctor?: AdminDoctor; disabled: boolean; onCancel: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <form onSubmit={onSubmit} className="border-b border-[#e6eee9] bg-[#fbfdfb] p-5"><div className="mb-4"><h3 className="font-semibold">{title}</h3><p className="mt-1 text-xs text-[#82958c]">Doctor account and contact information.</p></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"><DoctorField label="Name"><Input name="name" required maxLength={100} defaultValue={doctor?.name} placeholder="Doctor name" className="h-9"/></DoctorField><DoctorField label="Email"><Input name="email" type="email" required defaultValue={doctor?.email} placeholder="doctor@example.com" className="h-9"/></DoctorField>{!doctor && <DoctorField label="Temporary password"><Input name="password" type="password" required minLength={8} placeholder="At least 8 characters" className="h-9"/></DoctorField>}<DoctorField label="Specialization"><Input name="specialization" required maxLength={100} defaultValue={doctor?.specialization} placeholder="Cardiology" className="h-9"/></DoctorField><DoctorField label="Hospital"><Input name="hospital" required maxLength={150} defaultValue={doctor?.hospital} placeholder="Hospital or clinic" className="h-9"/></DoctorField><DoctorField label="Phone"><Input name="phone" required maxLength={40} defaultValue={doctor?.phone} placeholder="Phone number" className="h-9"/></DoctorField></div><div className="mt-4 flex justify-end gap-2"><Button type="button" variant="outline" onClick={onCancel} className="h-8 rounded-full px-4">Cancel</Button><Button disabled={disabled} className="h-8 rounded-full bg-[#167d67] px-4 text-white hover:bg-[#106651]">{submitLabel}</Button></div></form>;
}

function DoctorField({ label, children }: { label: string; children: React.ReactNode }) { return <div className="grid gap-1.5"><Label className="text-xs text-[#627a6f]">{label}</Label>{children}</div>; }
function EmptyState({ children }: { children: React.ReactNode }) { return <div className="px-5 py-12 text-center text-sm text-[#82958c]">{children}</div>; }
function InlineMessage({ children, tone = "success", onClose }: { children: string; tone?: "success" | "error"; onClose: () => void }) { return <div role={tone === "error" ? "alert" : "status"} className={`flex items-center justify-between gap-3 px-5 py-3 text-sm ${tone === "error" ? "bg-[#fff7f5] text-[#9d5148]" : "bg-[#f0f8f3] text-[#27765d]"}`}>{children}<button type="button" onClick={onClose} aria-label="Dismiss message"><X size={15}/></button></div>; }
