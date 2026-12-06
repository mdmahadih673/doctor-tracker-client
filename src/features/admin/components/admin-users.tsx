"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changeAdminUserRole, createAdminUser, deleteAdminUser, getAdminUsers, updateAdminUser, type AdminUser } from "@/features/admin/api/admin-api";

type Role = "patient" | "doctor" | "admin";
type UserFormValues = { name: string; email: string; role: Role };

export default function AdminUsers({ onChanged }: { onChanged: () => Promise<void> }) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [role, setRole] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<AdminUser | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true); setError("");
    try { const result = await getAdminUsers({ page, limit: 10, search, role }); setUsers(result.users); setTotal(result.total); setTotalPages(result.totalPages); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load users."); }
    finally { setLoading(false); }
  }, [page, role, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadUsers(); }, search ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [loadUsers, search]);

  async function runAction(action: () => Promise<unknown>, message: string) {
    setWorking(true); setError(""); setNotice("");
    try { await action(); await loadUsers(); await onChanged(); setNotice(message); return true; }
    catch (cause) { setError(cause instanceof Error ? cause.message : "The action could not be completed."); return false; }
    finally { setWorking(false); }
  }

  return <section className="overflow-hidden rounded-2xl border border-[#dce7e0] bg-white">
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e6eee9] px-5 py-4"><div><h2 className="font-semibold">User directory</h2><p className="mt-1 text-xs text-[#82958c]">{total} accounts · filtered and paginated on the server.</p></div><Button onClick={() => { setEditTarget(null); setCreateOpen((open) => !open); }} className="h-9 rounded-full bg-[#167d67] px-4 text-white hover:bg-[#106651]"><Plus size={15} className="mr-2"/>{createOpen ? "Close" : "Create user"}</Button></div>
    {error && <Message tone="error" onClose={() => setError("")}>{error}</Message>}{notice && <Message onClose={() => setNotice("")}>{notice}</Message>}
    {createOpen && <UserForm title="Create an account" submitLabel="Create user" disabled={working} onCancel={() => setCreateOpen(false)} onSubmit={async (data, password) => { if (await runAction(() => createAdminUser({ ...data, password: password || "" }), "User account created.")) setCreateOpen(false); }}/ >}
    {editTarget && <UserForm key={editTarget.id} title="Edit user" submitLabel="Save changes" user={editTarget} disabled={working} onCancel={() => setEditTarget(null)} onSubmit={async (data) => { if (await runAction(() => updateAdminUser(editTarget.id, data), "User details updated.")) setEditTarget(null); }}/ >}
    <div className="flex flex-col gap-3 border-b border-[#edf2ef] px-5 py-4 sm:flex-row sm:items-center"><div className="relative min-w-0 flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#83958d]"/><Input value={search} onChange={(event) => { setPage(1); setSearch(event.target.value); }} placeholder="Search name or email" className="h-9 rounded-full border-[#dce7e0] pl-9 text-sm"/></div><select value={role} onChange={(event) => { setPage(1); setRole(event.target.value); }} aria-label="Filter by role" className="h-9 rounded-full border border-[#dce7e0] bg-white px-3 text-sm"><option value="all">All roles</option><option value="doctor">Doctors</option><option value="patient">Patients</option><option value="admin">Admins</option></select></div>
    {loading ? <Empty>Loading users…</Empty> : users.length ? <div className="divide-y divide-[#edf2ef]">{users.map((person) => <div key={person.id} className="grid gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_150px_auto_auto] sm:items-center"><div className="flex min-w-0 items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#e8f3ed] text-sm font-semibold text-[#38715e]">{initials(person.name)}</span><div className="min-w-0"><p className="truncate text-sm font-semibold">{person.name}</p><p className="truncate text-xs text-[#82948b]">{person.email}</p></div></div><select aria-label={`Role for ${person.name}`} disabled={working || person.protected} value={person.role} onChange={(event) => void runAction(() => changeAdminUserRole(person.id, event.target.value as Role), "User role updated.")} className="h-9 rounded-lg border border-[#dce7e0] bg-white px-3 text-sm text-[#35564b] disabled:opacity-60"><option value="patient">Patient</option><option value="doctor">Doctor</option><option value="admin">Admin</option></select><Button variant="outline" aria-label={`Edit ${person.name}`} disabled={working || person.protected} onClick={() => { setCreateOpen(false); setEditTarget(person); }} className="h-9 rounded-lg border-[#dce7e0] px-3 text-[#456b5c]"><Pencil size={15}/><span className="ml-2 sm:hidden">Edit</span></Button><Button variant="outline" aria-label={`Delete ${person.name}`} disabled={working || person.protected} onClick={() => { if (window.confirm(`Delete ${person.name}'s account?`)) void runAction(() => deleteAdminUser(person.id), "User account deleted."); }} className="h-9 rounded-lg border-[#ecd8d4] px-3 text-[#a25147] hover:bg-[#fff7f5]"><Trash2 size={15}/><span className="ml-2 sm:hidden">Delete</span></Button></div>)}</div> : <Empty>No users match these filters.</Empty>}
    <Pagination page={page} totalPages={totalPages} total={total} disabled={loading} onPage={setPage} noun="users"/>
  </section>;
}

function UserForm({ title, submitLabel, user, disabled, onCancel, onSubmit }: { title: string; submitLabel: string; user?: AdminUser; disabled: boolean; onCancel: () => void; onSubmit: (data: UserFormValues, password?: string) => Promise<void> }) {
  const [role, setRole] = useState<Role>(user?.role === "admin" || user?.role === "doctor" ? user.role : "patient");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    const data = { name: String(form.get("name") || "").trim(), email: String(form.get("email") || "").trim(), role };
    await onSubmit(data, user ? undefined : String(form.get("password") || ""));
  }
  return <form onSubmit={submit} className="border-b border-[#e6eee9] bg-[#fbfdfb] p-5"><div className="mb-4"><h3 className="font-semibold">{title}</h3><p className="mt-1 text-xs text-[#82958c]">Choose Patient, Doctor, or Admin access.</p></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"><Field label="Full name"><Input name="name" required maxLength={100} defaultValue={user?.name} className="h-9"/></Field><Field label="Email"><Input name="email" required type="email" defaultValue={user?.email} className="h-9"/></Field>{!user && <Field label="Temporary password"><Input name="password" required type="password" minLength={8} className="h-9"/></Field>}<Field label="Role"><select value={role} onChange={(event) => setRole(event.target.value as Role)} className="h-9 rounded-lg border border-[#dce7e0] bg-white px-3 text-sm"><option value="patient">Patient</option><option value="doctor">Doctor</option><option value="admin">Admin</option></select></Field></div><div className="mt-4 flex justify-end gap-2"><Button type="button" variant="outline" onClick={onCancel} className="h-8 rounded-full px-4">Cancel</Button><Button disabled={disabled} className="h-8 rounded-full bg-[#167d67] px-4 text-white hover:bg-[#106651]">{submitLabel}</Button></div></form>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <div className="grid gap-1.5"><Label className="text-xs text-[#627a6f]">{label}</Label>{children}</div>; }
function Empty({ children }: { children: React.ReactNode }) { return <div className="px-5 py-12 text-center text-sm text-[#82958c]">{children}</div>; }
function Pagination({ page, totalPages, total, disabled, onPage, noun }: { page: number; totalPages: number; total: number; disabled: boolean; onPage: (page: number) => void; noun: string }) { return <div className="flex items-center justify-between border-t border-[#edf2ef] px-5 py-3 text-xs text-[#82958c]"><span>Page {Math.min(page, Math.max(totalPages, 1))} of {Math.max(totalPages, 1)} · {total} {noun}</span><div className="flex gap-2"><Button variant="outline" size="icon" aria-label="Previous page" disabled={page <= 1 || disabled} onClick={() => onPage(page - 1)} className="size-8 rounded-lg border-[#dce7e0]"><ChevronLeft size={15}/></Button><Button variant="outline" size="icon" aria-label="Next page" disabled={page >= totalPages || disabled} onClick={() => onPage(page + 1)} className="size-8 rounded-lg border-[#dce7e0]"><ChevronRight size={15}/></Button></div></div>; }
function initials(name: string) { return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "U"; }
function Message({ children, tone = "success", onClose }: { children: string; tone?: "success" | "error"; onClose: () => void }) { return <div role={tone === "error" ? "alert" : "status"} className={`flex items-center justify-between gap-3 px-5 py-3 text-sm ${tone === "error" ? "bg-[#fff7f5] text-[#9d5148]" : "bg-[#f0f8f3] text-[#27765d]"}`}>{children}<button type="button" onClick={onClose} aria-label="Dismiss message"><X size={15}/></button></div>; }
