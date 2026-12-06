"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { CalendarClock, CalendarPlus, Clock3, RefreshCw, Search, Stethoscope } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/features/auth/lib/auth-client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { bookAvailableAppointment, getAvailableAppointments, type AvailableAppointment } from "@/features/appointments/api/available-appointments";

function localToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(value: string) {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

export default function BookAppointmentPage() {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const canBook = !sessionPending && session?.user.role === "patient";
  const [appointments, setAppointments] = useState<AvailableAppointment[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [bookingCode, setBookingCode] = useState("");
  const [pendingId, setPendingId] = useState("");
  const [bookingTarget, setBookingTarget] = useState<AvailableAppointment | null>(null);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setAppointments(await getAvailableAppointments());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load appointment times.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    void getAvailableAppointments()
      .then((loadedAppointments) => {
        if (cancelled) return;
        setAppointments(loadedAppointments);
        setError("");
      })
      .catch((loadError) => {
        if (cancelled) return;
        setError(loadError instanceof Error ? loadError.message : "Could not load appointment times.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const upcomingAppointments = useMemo(() => {
    const query = search.trim().toLowerCase();
    return appointments.filter((appointment) => {
      const isUpcoming = appointment.date >= localToday();
      const matchesSearch = !query || `${appointment.doctorName} ${appointment.date} ${appointment.time}`.toLowerCase().includes(query);
      return appointment.status === "available" && isUpcoming && matchesSearch;
    });
  }, [appointments, search]);

  async function handleBook(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!bookingTarget) return;
    const form = new FormData(event.currentTarget);
    const details = {
      reason: String(form.get("reason") || "").trim(),
      phone: String(form.get("phone") || "").trim(),
      notes: String(form.get("notes") || "").trim(),
    };
    if (!details.reason) {
      setError("Please tell the doctor why you are booking this appointment.");
      return;
    }
    const appointment = bookingTarget;
    setPendingId(appointment.id);
    setError("");
    setSuccess("");
    try {
      const booking = await bookAvailableAppointment(appointment.id, details);
      setSuccess(`Appointment with ${appointment.doctorName} on ${formatDate(appointment.date)} at ${appointment.time} is booked.`);
      setBookingCode(booking.bookingCode || "");
      setBookingTarget(null);
      await loadAppointments();
    } catch (bookingError) {
      await loadAppointments();
      setError(bookingError instanceof Error ? bookingError.message : "Could not book this appointment.");
    } finally {
      setPendingId("");
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge variant="outline" className="border-[#d8e8df] bg-white text-[#177b64]">APPOINTMENTS</Badge>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#18352f] sm:text-3xl">Book an appointment</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6b7b74]">Browse times doctors have opened and choose one that works for you.</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-[#e4ebe6] bg-white px-3 py-2 text-sm text-[#527268]"><CalendarClock size={17} className="text-[#177b64]" /><span>{upcomingAppointments.length} available</span></div>
      </div>

      <Card className="rounded-2xl border-[#e4ebe6] bg-white shadow-[0_10px_30px_rgba(23,54,46,0.035)]">
        <CardHeader className="flex flex-col gap-4 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div><CardTitle className="text-lg text-[#18352f]">Available times</CardTitle><CardDescription className="mt-1">Appointments are confirmed as soon as you book.</CardDescription></div>
          <div className="flex w-full gap-2 sm:w-auto">
            <div className="relative min-w-0 flex-1 sm:w-72"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a9992]" aria-hidden="true" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search doctor or date" aria-label="Search appointments" className="h-10 rounded-xl border-[#e2eae5] pl-9" /></div>
            <Button variant="outline" size="icon" onClick={() => void loadAppointments()} aria-label="Refresh appointment times" className="size-10 shrink-0 rounded-xl border-[#e2eae5] text-[#527268]"><RefreshCw size={16} /></Button>
          </div>
        </CardHeader>
        <CardContent>
          {success && <div role="status" className="mb-4 rounded-xl border border-[#d8e8df] bg-[#f4faf6] px-4 py-3 text-sm text-[#177b64]"><p>{success}</p>{bookingCode && <p className="mt-2 font-medium">Appointment code: <code className="rounded-md bg-white px-2 py-1 font-bold tracking-wider">{bookingCode}</code></p>}<p className="mt-2 text-xs">Keep this code and show it to your doctor at the appointment.</p></div>}
          {error && <div role="alert" className="mb-4 rounded-xl border border-[#f0d9d7] bg-[#fff5f4] px-4 py-3 text-sm text-[#9f4744]"><span>{error}</span>{error.toLowerCase().includes("sign in") && <Link href="/login" className="ml-2 font-semibold underline underline-offset-2">Sign in to book</Link>}</div>}

          {loading ? (
            <div className="grid gap-4 md:grid-cols-2"><SlotSkeleton /><SlotSkeleton /></div>
          ) : upcomingAppointments.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {upcomingAppointments.map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} canBook={canBook} signedIn={Boolean(session?.user)} pending={pendingId === appointment.id} onBook={() => { setError(""); setSuccess(""); setBookingCode(""); setBookingTarget(appointment); }} />)}
            </div>
          ) : (
            <div className="flex flex-col items-center rounded-xl border border-dashed border-[#dfe8e2] bg-[#fbfcfb] px-5 py-14 text-center">
              <span className="flex size-12 items-center justify-center rounded-xl bg-[#e8f4ef] text-[#177b64]"><CalendarPlus size={21} aria-hidden="true" /></span>
              <h3 className="mt-4 text-base font-semibold text-[#31524a]">No appointments available</h3>
              <p className="mt-1 max-w-sm text-sm leading-6 text-[#7a8982]">New appointment times will appear here when a doctor publishes availability.</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={Boolean(bookingTarget)} onOpenChange={(open) => !open && setBookingTarget(null)}>
        <DialogContent className="rounded-2xl border-[#e4ebe6] bg-white sm:max-w-lg">
          <DialogHeader><DialogTitle className="text-xl text-[#18352f]">Appointment details</DialogTitle><DialogDescription>{bookingTarget ? `Add a few details for Dr. ${bookingTarget.doctorName}. Your account name and email will also be shared.` : "Tell the doctor a little about your visit."}</DialogDescription></DialogHeader>
          <form onSubmit={handleBook} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="booking-reason">Reason for visit</Label><Input id="booking-reason" name="reason" required maxLength={160} placeholder="For example, follow-up or headache" className="h-10 rounded-xl" /></div>
            <div className="space-y-2"><Label htmlFor="booking-phone">Phone number <span className="font-normal text-[#829088]">(optional)</span></Label><Input id="booking-phone" name="phone" type="tel" maxLength={40} placeholder="How the doctor can reach you" className="h-10 rounded-xl" /></div>
            <div className="space-y-2"><Label htmlFor="booking-notes">Notes for the doctor <span className="font-normal text-[#829088]">(optional)</span></Label><Textarea id="booking-notes" name="notes" maxLength={1000} rows={4} placeholder="Share symptoms or anything the doctor should know before the visit." className="resize-none rounded-xl" /></div>
            <p className="text-xs leading-5 text-[#829088]">These details will be visible to the doctor for this appointment.</p>
            {error && <p role="alert" className="text-sm text-[#b33e3c]">{error}</p>}
            <DialogFooter><Button type="submit" disabled={Boolean(pendingId)} className="w-full rounded-xl bg-[#208b77] text-white hover:bg-[#167561]">{pendingId ? "Booking…" : "Confirm appointment"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function AppointmentCard({ appointment, canBook, signedIn, pending, onBook }: { appointment: AvailableAppointment; canBook: boolean; signedIn: boolean; pending: boolean; onBook: () => void }) {
  const initials = appointment.doctorName.split(" ").filter(Boolean).slice(-2).map((part) => part[0]).join("").toUpperCase();
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[#e4ebe6] bg-[#fcfdfc] p-4 sm:p-5">
      <div>
        <div className="flex items-center gap-3">
          <Avatar className="size-11 border border-[#dcebe3] bg-[#e4f3ec] text-sm font-semibold text-[#177b64]"><AvatarFallback>{initials || "D"}</AvatarFallback></Avatar>
          <div className="min-w-0"><p className="truncate font-semibold text-[#29483f]">{appointment.doctorName}</p><p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#7a8982]"><Stethoscope size={13} aria-hidden="true" />Doctor appointment</p></div>
          <Badge variant="outline" className="ml-auto shrink-0 border-[#d8e8df] bg-[#f4faf6] text-[#177b64]">Available</Badge>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-2 rounded-lg bg-[#f3f8f5] px-3 py-2 text-sm font-medium text-[#31524a]"><CalendarClock size={15} className="text-[#177b64]" />{formatDate(appointment.date)}</span>
          <span className="inline-flex items-center gap-2 rounded-lg bg-[#f3f8f5] px-3 py-2 text-sm font-medium text-[#31524a]"><Clock3 size={15} className="text-[#177b64]" />{appointment.time} · {appointment.duration} min</span>
        </div>
      </div>
      {canBook ? <Button onClick={onBook} disabled={pending} className="mt-5 h-10 w-full gap-2 rounded-xl bg-[#208b77] text-white hover:bg-[#167561]">{pending ? "Booking…" : <><CalendarPlus size={16} />Book this time</>}</Button> : <div className="mt-5 flex h-10 items-center justify-center rounded-xl border border-[#e4ebe6] bg-white px-3 text-center text-xs text-[#71847a]">{signedIn ? "Only patient accounts can book" : <Link href="/login" className="font-semibold text-[#177b64] underline-offset-2 hover:underline">Sign in with a patient account to book</Link>}</div>}
    </article>
  );
}

function SlotSkeleton() {
  return <div className="h-48 animate-pulse rounded-2xl border border-[#e4ebe6] bg-[#f6f9f7]" />;
}
