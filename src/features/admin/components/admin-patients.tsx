"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createAdminPatient, deleteAdminUser, getAdminPatients, getAdminUsers, updateAdminPatient, type AdminDoctorFilters, type AdminPatient, type AdminUser } from "@/features/admin/api/admin-api";

export default function AdminPatients({ onChanged }: { onChanged: () => Promise<void> }) {
  const [doctors, setDoctors] = useState<AdminUser[]>([]);
  const [patients, setPatients] = useState<AdminPatient[]>([]);
  const [filters, setFilters] = useState<AdminDoctorFilters>({ page: 1, limit: 10, search: "", condition: "", from: "", to: "" });
  const [draft, setDraft] = useState({ search: "", condition: "", from: "", to: "" });
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<AdminPatient | null>(null);

  const loadPatients = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const result = await getAdminPatients(filters);
      setPatients(result.patients); setTotal(result.total); setTotalPages(result.totalPages);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load patients."); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => { if (active) void loadPatients(); });
    return () => { active = false; };
  }, [loadPatients]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => { void getAdminUsers({ page: 1, limit: 50, role: "doctor" }).then((result) => { if (active) setDoctors(result.users); }).catch(() => {}); });
    return () => { active = false; };
  }, []);

  async function runAction(action: () => Promise<unknown>, message: string) {
    setWorking(true); setError(""); setNotice("");
    try { await action(); setNotice(message); return true; }
    catch (cause) { setError(cause instanceof Error ? cause.message : "The action could not be completed."); return false; }
    finally { setWorking(false); }
  }

  async function createPatient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    const input = { name: String(data.get("name") || "").trim(), email: String(data.get("email") || "").trim(), password: String(data.get("password") || ""), phone: String(data.get("phone") || "").trim(), condition: String(data.get("condition") || "").trim(), doctorId: String(data.get("doctorId") || "") };
    if (await runAction(() => createAdminPatient(input), "Patient account created.")) { setCreateOpen(false); await loadPatients(); await onChanged(); }
  }

  async function savePatient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!editTarget) return;
    const data = new FormData(event.currentTarget);
    const input = { name: String(data.get("name") || "").trim(), email: String(data.get("email") || "").trim(), phone: String(data.get("phone") || "").trim(), condition: String(data.get("condition") || "").trim() };
    if (await runAction(() => updateAdminPatient(editTarget.id, input), "Patient details updated.")) { setEditTarget(null); await loadPatients(); }
  }

  async function deletePatient(patient: AdminPatient) {
    if (!window.confirm(`Delete ${patient.name}'s patient account?`)) return;
    if (await runAction(() => deleteAdminUser(patient.id), "Patient account deleted.")) { await loadPatients(); await onChanged(); }
  }

  return <section className="overflow-hidden rounded-2xl border border-[#dce7e0] bg-white">
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e6eee9] px-5 py-4"><div><h2 className="font-semibold">Patient directory</h2><p className="mt-1 text-xs text-[#82958c]">{total} patient records · search and filter by condition or join date.</p></div><Button onClick={() => { setEditTarget(null); setCreateOpen((open) => !open); }} className="h-9 rounded-full bg-[#167d67] px-4 text-white hover:bg-[#106651]"><Plus size={15} className="mr-2"/>{createOpen ? "Close" : "Add patient"}</Button></div>
    {error && <Message tone="error" onClose={() => setError("")}>{error}</Message>}{notice && <Message onClose={() => setNotice("")}>{notice}</Message>}
    {createOpen && <PatientForm title="Create patient account" submitLabel="Create patient" doctors={doctors} disabled={working} onCancel={() => setCreateOpen(false)} onSubmit={createPatient}/>}
    {editTarget && <PatientForm key={editTarget.id} title="Edit patient information" submitLabel="Save changes" patient={editTarget} doctors={[]} disabled={working} onCancel={() => setEditTarget(null)} onSubmit={savePatient}/>}
    <form onSubmit={(event) => { event.preventDefault(); setFilters({ ...draft, page: 1, limit: 10 }); }} className="grid gap-3 border-b border-[#edf2ef] p-4 sm:grid-cols-2 xl:grid-cols-[minmax(200px,1fr)_minmax(150px,.8fr)_150px_150px_auto]"><div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#83958d]"/><Input value={draft.search} onChange={(event) => setDraft({ ...draft, search: event.target.value })} placeholder="Search name, email or phone" className="h-9 rounded-lg border-[#dce7e0] pl-9 text-sm"/></div><Input value={draft.condition} onChange={(event) => setDraft({ ...draft, condition: event.target.value })} placeholder="Filter condition" aria-label="Filter by patient condition" className="h-9 rounded-lg border-[#dce7e0] text-sm"/><Input type="date" aria-label="Joined from" value={draft.from} onChange={(event) => setDraft({ ...draft, from: event.target.value })} className="h-9 rounded-lg border-[#dce7e0] text-sm"/><Input type="date" aria-label="Joined until" value={draft.to} onChange={(event) => setDraft({ ...draft, to: event.target.value })} className="h-9 rounded-lg border-[#dce7e0] text-sm"/><Button type="submit" variant="outline" className="h-9 rounded-lg border-[#dce7e0] px-4">Apply filters</Button></form>
    {loading ? <Empty>Loading patients…</Empty> : patients.length ? <div className="divide-y divide-[#edf2ef]">{patients.map((patient) => <div key={patient.id} className="grid gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-center"><div className="min-w-0"><p className="truncate text-sm font-semibold">{patient.name}</p><p className="truncate text-xs text-[#82948b]">{patient.email}{patient.phone ? ` · ${patient.phone}` : ""}</p></div><p className="truncate text-sm text-[#526e63]">{patient.condition || <span className="text-[#91a198]">No condition recorded</span>}</p><div className="flex gap-2"><Button variant="outline" disabled={working} onClick={() => { setCreateOpen(false); setEditTarget(patient); }} aria-label={`Edit ${patient.name}`} className="h-8 rounded-full border-[#dce7e0] px-3 text-xs text-[#456b5c]"><Pencil size={14} className="mr-1.5"/>Edit</Button><Button variant="outline" disabled={working} onClick={() => void deletePatient(patient)} aria-label={`Delete ${patient.name}`} className="h-8 rounded-full border-[#ecd8d4] px-3 text-xs text-[#a25147]"><Trash2 size={14} className="mr-1.5"/>Delete</Button></div></div>)}</div> : <Empty>No patients match these filters.</Empty>}
    <div className="flex items-center justify-between border-t border-[#edf2ef] px-5 py-3 text-xs text-[#82958c]"><span>Page {Math.min(filters.page, Math.max(totalPages, 1))} of {Math.max(totalPages, 1)} · {total} patients</span><div className="flex gap-2"><Button variant="outline" size="icon" aria-label="Previous page" disabled={filters.page <= 1 || loading} onClick={() => setFilters({ ...filters, page: filters.page - 1 })} className="size-8 rounded-lg border-[#dce7e0]"><ChevronLeft size={15}/></Button><Button variant="outline" size="icon" aria-label="Next page" disabled={filters.page >= totalPages || loading} onClick={() => setFilters({ ...filters, page: filters.page + 1 })} className="size-8 rounded-lg border-[#dce7e0]"><ChevronRight size={15}/></Button></div></div>
  </section>;
}

function PatientForm({ title, submitLabel, patient, doctors, disabled, onCancel, onSubmit }: { title: string; submitLabel: string; patient?: AdminPatient; doctors: AdminUser[]; disabled: boolean; onCancel: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <form onSubmit={onSubmit} className="border-b border-[#e6eee9] bg-[#fbfdfb] p-5"><div className="mb-4"><h3 className="font-semibold">{title}</h3><p className="mt-1 text-xs text-[#82958c]">Patient identity, contact and condition details.</p></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"><Field label="Full name"><Input name="name" required maxLength={100} defaultValue={patient?.name} placeholder="Patient name" className="h-9"/></Field><Field label="Email"><Input name="email" required type="email" defaultValue={patient?.email} placeholder="patient@example.com" className="h-9"/></Field>{!patient && <Field label="Temporary password"><Input name="password" required type="password" minLength={8} placeholder="At least 8 characters" className="h-9"/></Field>}<Field label="Phone"><Input name="phone" maxLength={40} defaultValue={patient?.phone} placeholder="Phone number" className="h-9"/></Field><Field label="Patient condition"><Input name="condition" maxLength={500} defaultValue={patient?.condition} placeholder="Condition or care note" className="h-9"/></Field>{!patient && <Field label="Assign doctor"><select name="doctorId" defaultValue="" className="h-9 rounded-lg border border-[#dce7e0] bg-white px-3 text-sm"><option value="">No doctor assigned</option>{doctors.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.name} · {doctor.email}</option>)}</select></Field>}</div><div className="mt-4 flex justify-end gap-2"><Button type="button" variant="outline" onClick={onCancel} className="h-8 rounded-full px-4">Cancel</Button><Button disabled={disabled} className="h-8 rounded-full bg-[#167d67] px-4 text-white hover:bg-[#106651]">{submitLabel}</Button></div></form>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <div className="grid gap-1.5"><Label className="text-xs text-[#627a6f]">{label}</Label>{children}</div>; }
function Empty({ children }: { children: React.ReactNode }) { return <div className="px-5 py-12 text-center text-sm text-[#82958c]">{children}</div>; }
function Message({ children, tone = "success", onClose }: { children: string; tone?: "success" | "error"; onClose: () => void }) { return <div role={tone === "error" ? "alert" : "status"} className={`flex items-center justify-between gap-3 px-5 py-3 text-sm ${tone === "error" ? "bg-[#fff7f5] text-[#9d5148]" : "bg-[#f0f8f3] text-[#27765d]"}`}>{children}<button type="button" onClick={onClose} aria-label="Dismiss message"><X size={15}/></button></div>; }
