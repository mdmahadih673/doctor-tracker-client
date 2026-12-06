"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CalendarClock, Check, Clock3, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { cancelPatientBooking, getPatientBookings, updatePatientBooking, type PatientBooking } from "@/features/patient/api/bookings";

function displayDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<PatientBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editTarget, setEditTarget] = useState<PatientBooking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<PatientBooking | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void getPatientBookings()
      .then((loadedBookings) => {
        if (cancelled) return;
        setBookings(loadedBookings);
        setError("");
      })
      .catch((loadError) => {
        if (cancelled) return;
        setError(loadError instanceof Error ? loadError.message : "Could not load your bookings.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editTarget) return;
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const updated = await updatePatientBooking(editTarget.id, {
        reason: String(form.get("reason") || "").trim(),
        phone: String(form.get("phone") || "").trim(),
        notes: String(form.get("notes") || "").trim(),
      });
      setBookings((current) => current.map((booking) => booking.id === updated.id ? updated : booking));
      setEditTarget(null);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Could not update this booking.");
    } finally {
      setPending(false);
    }
  }

  async function handleCancel() {
    if (!cancelTarget) return;
    setPending(true);
    setError("");
    try {
      await cancelPatientBooking(cancelTarget.id);
      setBookings((current) => current.filter((booking) => booking.id !== cancelTarget.id));
      setCancelTarget(null);
    } catch (cancelError) {
      setError(cancelError instanceof Error ? cancelError.message : "Could not cancel this booking.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="space-y-5">
      <div><Badge variant="outline" className="border-[#d8e8df] bg-white text-[#177b64]">APPOINTMENTS</Badge><h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#18352f] sm:text-3xl">My bookings</h2><p className="mt-2 text-sm leading-6 text-[#6b7b74]">Track doctor decisions and manage bookings while they are awaiting approval.</p></div>
      <Card className="rounded-2xl border-[#e4ebe6] bg-white shadow-[0_10px_30px_rgba(23,54,46,0.035)]">
        <CardHeader><CardTitle className="text-lg text-[#18352f]">Your appointments</CardTitle><CardDescription>Approved bookings are locked. Pending or rejected requests can be edited or cancelled.</CardDescription></CardHeader>
        <CardContent className="space-y-3">
          {error && <p role="alert" className="rounded-xl border border-[#f0d9d7] bg-[#fff5f4] px-4 py-3 text-sm text-[#9f4744]">{error}</p>}
          {loading ? <p className="py-8 text-center text-sm text-[#7a8982]">Loading your bookings…</p> : bookings.length ? bookings.map((booking) => <BookingCard key={booking.id} booking={booking} onEdit={() => setEditTarget(booking)} onCancel={() => setCancelTarget(booking)} />) : <div className="rounded-xl border border-dashed border-[#dfe8e2] px-5 py-12 text-center"><CalendarClock className="mx-auto text-[#177b64]" size={24} /><p className="mt-3 text-sm font-semibold text-[#31524a]">No bookings yet</p><p className="mt-1 text-xs text-[#7a8982]">Appointments you book will appear here.</p></div>}
        </CardContent>
      </Card>

      <Dialog open={Boolean(editTarget)} onOpenChange={(open) => !open && setEditTarget(null)}>
        <DialogContent className="rounded-2xl border-[#e4ebe6] bg-white sm:max-w-lg">
          <DialogHeader><DialogTitle className="text-xl text-[#18352f]">Edit booking details</DialogTitle><DialogDescription>{editTarget?.bookingStatus === "rejected" ? "Update your details to send the request to the doctor again." : "You can edit your details until the doctor approves this booking."}</DialogDescription></DialogHeader>
          {editTarget && <form onSubmit={handleUpdate} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="my-booking-reason">Reason for visit</Label><Input id="my-booking-reason" name="reason" required maxLength={160} defaultValue={editTarget.reason} className="h-10 rounded-xl" /></div>
            <div className="space-y-2"><Label htmlFor="my-booking-phone">Phone number</Label><Input id="my-booking-phone" name="phone" type="tel" maxLength={40} defaultValue={editTarget.patientPhone || ""} className="h-10 rounded-xl" /></div>
            <div className="space-y-2"><Label htmlFor="my-booking-notes">Notes for doctor</Label><Textarea id="my-booking-notes" name="notes" maxLength={1000} rows={4} defaultValue={editTarget.notes || ""} className="resize-none rounded-xl" /></div>
            {error && <p role="alert" className="text-sm text-[#b33e3c]">{error}</p>}
            <DialogFooter><Button type="submit" disabled={pending} className="w-full rounded-xl bg-[#208b77] text-white hover:bg-[#167561]">{pending ? "Saving…" : editTarget.bookingStatus === "rejected" ? "Update and resubmit" : "Save changes"}</Button></DialogFooter>
          </form>}
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(cancelTarget)} onOpenChange={(open) => !open && setCancelTarget(null)}>
        <AlertDialogContent className="rounded-2xl border-[#e4ebe6] bg-white">
          <AlertDialogHeader><AlertDialogTitle className="text-[#18352f]">Cancel this booking?</AlertDialogTitle><AlertDialogDescription>The appointment slot will be released for other patients. Approved bookings cannot be cancelled here.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel className="rounded-xl">Keep booking</AlertDialogCancel><AlertDialogAction onClick={(event) => { event.preventDefault(); void handleCancel(); }} disabled={pending} className="rounded-xl bg-[#b94743] text-white hover:bg-[#a43b37]">{pending ? "Cancelling…" : "Cancel booking"}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

function BookingCard({ booking, onEdit, onCancel }: { booking: PatientBooking; onEdit: () => void; onCancel: () => void }) {
  const bookingStatus = booking.bookingStatus || "pending";
  const approved = bookingStatus === "approved";
  const badgeStyle = approved ? "border-[#d8e8df] bg-[#f4faf6] text-[#177b64]" : bookingStatus === "rejected" ? "border-[#f0d9d7] bg-[#fff5f4] text-[#b33e3c]" : "border-[#f0e0c5] bg-[#fffaf0] text-[#9a6b25]";
  return (
    <article className="rounded-xl border border-[#e9efeb] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-semibold text-[#29483f]">{booking.doctorName}</p><p className="mt-1 flex items-center gap-1.5 text-xs text-[#7a8982]"><CalendarClock size={13} />{displayDate(booking.date)} · {booking.time}</p></div><Badge variant="outline" className={badgeStyle}>{bookingStatus[0].toUpperCase() + bookingStatus.slice(1)}</Badge></div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#527268]"><span className="flex items-center gap-1.5"><Clock3 size={14} />{booking.duration} min</span><span>{booking.reason}</span>{booking.bookingCode && <span className="font-medium">Code: <code className="font-bold tracking-wider">{booking.bookingCode}</code></span>}</div>
      {booking.notes && <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#7a8982]">{booking.notes}</p>}
      {!approved && <div className="mt-4 flex justify-end gap-2"><Button variant="outline" onClick={onEdit} className="gap-1.5 rounded-lg border-[#dce6df] text-[#177b64]"><Pencil size={14} />Edit</Button><Button variant="ghost" onClick={onCancel} className="gap-1.5 rounded-lg text-[#b33e3c] hover:bg-[#fff5f4]"><Trash2 size={14} />Cancel</Button></div>}
      {approved && <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#177b64]"><Check size={14} />Doctor approved this booking. Changes are locked.</p>}
    </article>
  );
}
