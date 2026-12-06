"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Check, ChevronLeft, ChevronRight, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deleteAdminAppointment, getAdminAppointments, reviewAdminAppointment, type AdminAppointment } from "@/features/admin/api/admin-api";

export default function AdminAppointments({ onChanged }: { onChanged: () => Promise<void> }) {
  const [appointments, setAppointments] = useState<AdminAppointment[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [review, setReview] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadAppointments = useCallback(async () => {
    setLoading(true); setError("");
    try { const result = await getAdminAppointments({ page, limit: 10, search, review, from, to }); setAppointments(result.appointments); setTotal(result.total); setTotalPages(result.totalPages); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load appointments."); }
    finally { setLoading(false); }
  }, [page, search, review, from, to]);

  useEffect(() => { const timer = window.setTimeout(() => { void loadAppointments(); }, search ? 250 : 0); return () => window.clearTimeout(timer); }, [loadAppointments, search]);

  async function runAction(action: () => Promise<unknown>, message: string) {
    setWorking(true); setError(""); setNotice("");
    try { await action(); await loadAppointments(); await onChanged(); setNotice(message); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "The action could not be completed."); }
    finally { setWorking(false); }
  }

  return <section className="overflow-hidden rounded-2xl border border-[#dce7e0] bg-white">
    <div className="border-b border-[#e6eee9] px-5 py-4"><h2 className="font-semibold">Doctor appointments</h2><p className="mt-1 text-xs text-[#82958c]">{total} appointment records · paginated and filtered on the server.</p></div>
    {error && <Message tone="error" onClose={() => setError("")}>{error}</Message>}{notice && <Message onClose={() => setNotice("")}>{notice}</Message>}
    <div className="grid gap-3 border-b border-[#edf2ef] p-4 sm:grid-cols-2 xl:grid-cols-[minmax(200px,1fr)_150px_150px_150px]"><div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#83958d]"/><Input value={search} onChange={(event) => { setPage(1); setSearch(event.target.value); }} placeholder="Search doctor or patient" className="h-9 rounded-lg border-[#dce7e0] pl-9 text-sm"/></div><select value={review} onChange={(event) => { setPage(1); setReview(event.target.value); }} aria-label="Filter appointment review state" className="h-9 rounded-lg border border-[#dce7e0] bg-white px-3 text-sm"><option value="all">All appointments</option><option value="pending">Needs review</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="open">Open listings</option></select><Input type="date" aria-label="From appointment date" value={from} onChange={(event) => { setPage(1); setFrom(event.target.value); }} className="h-9 rounded-lg border-[#dce7e0] text-sm"/><Input type="date" aria-label="To appointment date" value={to} onChange={(event) => { setPage(1); setTo(event.target.value); }} className="h-9 rounded-lg border-[#dce7e0] text-sm"/></div>
    {loading ? <Empty>Loading appointments…</Empty> : appointments.length ? <div className="divide-y divide-[#edf2ef]">{appointments.map((appointment) => <AppointmentRow key={appointment.id} appointment={appointment} disabled={working} onDecision={(decision) => void runAction(() => reviewAdminAppointment(appointment.id, decision), `Appointment ${decision}.`)} onDelete={() => { if (window.confirm("Delete this appointment?")) void runAction(() => deleteAdminAppointment(appointment.id), "Appointment deleted."); }}/>)}</div> : <Empty>No appointments match these filters.</Empty>}
    <div className="flex items-center justify-between border-t border-[#edf2ef] px-5 py-3 text-xs text-[#82958c]"><span>Page {Math.min(page, Math.max(totalPages, 1))} of {Math.max(totalPages, 1)} · {total} records</span><div className="flex gap-2"><Button variant="outline" size="icon" aria-label="Previous page" disabled={page <= 1 || loading} onClick={() => setPage(page - 1)} className="size-8 rounded-lg border-[#dce7e0]"><ChevronLeft size={15}/></Button><Button variant="outline" size="icon" aria-label="Next page" disabled={page >= totalPages || loading} onClick={() => setPage(page + 1)} className="size-8 rounded-lg border-[#dce7e0]"><ChevronRight size={15}/></Button></div></div>
  </section>;
}

function AppointmentRow({ appointment, disabled, onDecision, onDelete }: { appointment: AdminAppointment; disabled: boolean; onDecision: (decision: "approved" | "rejected") => void; onDelete: () => void }) {
  const bookingPending = appointment.status === "booked" && (!appointment.bookingStatus || appointment.bookingStatus === "pending");
  const listingPending = appointment.status === "available" && appointment.approvalStatus !== "approved";
  const reviewPending = bookingPending || listingPending;
  const status = appointment.status === "booked" ? (appointment.bookingStatus || "pending") : (appointment.approvalStatus || "pending");
  return <div className="grid gap-4 px-5 py-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-center"><div><p className="font-semibold">Dr. {appointment.doctorName}</p><p className="mt-1 flex items-center gap-1.5 text-xs text-[#82958c]"><CalendarDays size={13}/>{appointment.date} at {appointment.time} · {appointment.duration} min</p></div><div className="text-sm">{appointment.status === "booked" ? <><p className="font-medium">{appointment.patientName || "Patient"}<span className="ml-2 rounded-full bg-[#f2f6f3] px-2 py-1 text-[11px] text-[#648074]">Booking {status}</span></p><p className="mt-1 text-xs text-[#82958c]">{appointment.patientEmail}{appointment.reason ? ` · ${appointment.reason}` : ""}</p>{appointment.bookingCode && <p className="mt-1 text-xs text-[#578073]">Code {appointment.bookingCode}</p>}</> : <p className="text-[#82958c]">Doctor listing · <span className="font-medium capitalize text-[#557368]">{status === "pending" ? "awaiting approval" : status}</span></p>}</div><div className="flex flex-wrap gap-2 lg:justify-end">{reviewPending && <><Button disabled={disabled} onClick={() => onDecision("approved")} className="h-8 rounded-full bg-[#167d67] px-3 text-xs text-white hover:bg-[#106651]"><Check size={14} className="mr-1"/>{listingPending ? "Approve listing" : "Approve"}</Button><Button disabled={disabled} onClick={() => onDecision("rejected")} variant="outline" className="h-8 rounded-full border-[#ead8d4] px-3 text-xs text-[#a25147]"><X size={14} className="mr-1"/>{listingPending ? "Reject listing" : "Reject"}</Button></>}<Button disabled={disabled} onClick={onDelete} variant="outline" aria-label="Delete appointment" className="h-8 rounded-full border-[#ead8d4] px-3 text-[#a25147]"><Trash2 size={14}/><span className="ml-1 text-xs">Delete</span></Button></div></div>;
}

function Empty({ children }: { children: React.ReactNode }) { return <div className="px-5 py-12 text-center text-sm text-[#82958c]">{children}</div>; }
function Message({ children, tone = "success", onClose }: { children: string; tone?: "success" | "error"; onClose: () => void }) { return <div role={tone === "error" ? "alert" : "status"} className={`flex items-center justify-between gap-3 px-5 py-3 text-sm ${tone === "error" ? "bg-[#fff7f5] text-[#9d5148]" : "bg-[#f0f8f3] text-[#27765d]"}`}>{children}<button type="button" onClick={onClose} aria-label="Dismiss message"><X size={15}/></button></div>; }
