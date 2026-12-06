"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  CalendarClock,
  CalendarPlus,
  Check,
  ClipboardList,
  Eye,
  LayoutDashboard,
  LogOut,
  Mail,
  Phone,
  Pencil,
  Stethoscope,
  Trash2,
  Clock3,
  UsersRound,
} from "lucide-react";
import { authClient } from "@/features/auth/lib/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { addDoctorAppointment, decideDoctorAppointment, deleteDoctorAppointment, getDoctorAppointments, updateDoctorAppointment, type DoctorAppointment } from "@/features/doctor/api/appointments";

type DoctorUser = {
  name: string;
  email: string;
  image?: string | null;
  emailVerified: boolean;
};

const sections = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard },
  { id: "patients", label: "My patients", icon: UsersRound },
  { id: "appointments", label: "Appointments", icon: CalendarClock },
  { id: "profile", label: "Doctor profile", icon: Stethoscope },
];

export default function DoctorDashboard({ user }: { user: DoctorUser }) {
  const [section, setSection] = useState("overview");
  const [appointmentOpen, setAppointmentOpen] = useState(false);
  const [appointmentPending, setAppointmentPending] = useState(false);
  const [appointmentDeleteTarget, setAppointmentDeleteTarget] = useState<DoctorAppointment | null>(null);
  const [appointmentEditTarget, setAppointmentEditTarget] = useState<DoctorAppointment | null>(null);
  const [bookingDetailsTarget, setBookingDetailsTarget] = useState<DoctorAppointment | null>(null);
  const [appointmentDeletePending, setAppointmentDeletePending] = useState(false);
  const [decisionPendingId, setDecisionPendingId] = useState("");
  const [appointmentLoadError, setAppointmentLoadError] = useState("");
  const [appointments, setAppointments] = useState<DoctorAppointment[]>([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);
  const [formError, setFormError] = useState("");
  const router = useRouter();
  const initials = user.name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  const refreshAppointments = useCallback(async () => {
    try {
      const list = await getDoctorAppointments();
      setAppointments(list);
      setAppointmentLoadError("");
    } catch (error) {
      setAppointmentLoadError(error instanceof Error ? error.message : "Could not load your appointments.");
    } finally {
      setAppointmentsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    void getDoctorAppointments()
      .then((list) => {
        if (cancelled) return;
        setAppointments(list);
        setAppointmentLoadError("");
      })
      .catch((error) => {
        if (cancelled) return;
        setAppointmentLoadError(error instanceof Error ? error.message : "Could not load your appointments.");
      })
      .finally(() => {
        if (!cancelled) setAppointmentsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSignOut() {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  }

  async function handleAddAppointment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const date = String(values.get("date") || "");
    const time = String(values.get("time") || "");
    const duration = Number(values.get("duration") || 30);
    if (!date || !time || !Number.isFinite(duration)) {
      setFormError("Choose a date, time, and appointment length.");
      return;
    }
    setFormError("");
    setAppointmentPending(true);
    try {
      await addDoctorAppointment({ date, time, duration });
      await refreshAppointments();
      setAppointmentOpen(false);
      form.reset();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not add the appointment time.");
    } finally {
      setAppointmentPending(false);
    }
  }

  async function handleEditAppointment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!appointmentEditTarget) return;
    const values = new FormData(event.currentTarget);
    setFormError("");
    setAppointmentPending(true);
    try {
      await updateDoctorAppointment(appointmentEditTarget.id, {
        date: String(values.get("date") || ""),
        time: String(values.get("time") || ""),
        duration: Number(values.get("duration") || 30),
      });
      await refreshAppointments();
      setAppointmentEditTarget(null);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not update this appointment.");
    } finally {
      setAppointmentPending(false);
    }
  }

  async function handleDeleteAppointment() {
    if (!appointmentDeleteTarget) return;
    setAppointmentDeletePending(true);
    try {
      await deleteDoctorAppointment(appointmentDeleteTarget.id);
      setAppointments((current) => current.filter((item) => item.id !== appointmentDeleteTarget.id));
      setAppointmentDeleteTarget(null);
      setAppointmentLoadError("");
    } catch (error) {
      setAppointmentLoadError(error instanceof Error ? error.message : "Could not delete this appointment.");
    } finally {
      setAppointmentDeletePending(false);
    }
  }

  async function handleAppointmentDecision(appointment: DoctorAppointment, decision: "approved" | "rejected") {
    setDecisionPendingId(appointment.id);
    setAppointmentLoadError("");
    try {
      const updated = await decideDoctorAppointment(appointment.id, decision);
      setAppointments((current) => current.map((item) => item.id === updated.id ? updated : item));
    } catch (error) {
      setAppointmentLoadError(error instanceof Error ? error.message : "Could not update this patient request.");
    } finally {
      setDecisionPendingId("");
    }
  }

  return (
    <SidebarProvider className="min-h-[calc(100svh-5.5rem)] overflow-hidden rounded-2xl border border-[#e7eeea] bg-white shadow-[0_12px_40px_rgba(24,53,47,0.04)]">
      <Sidebar variant="sidebar" collapsible="icon" className="!top-[88px] !h-[calc(100svh-88px)] border-r border-[#e7eeea] bg-white">
        <SidebarHeader className="px-5 pb-5 pt-7">
          <div className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#dff4ed] text-[#16856e]"><Activity size={22} strokeWidth={2.5} aria-hidden="true" /></span>
            <div className="min-w-0 group-data-[collapsible=icon]:hidden"><p className="text-base font-bold tracking-tight text-[#173a33]">Doctor<span className="text-[#16856e]">Tracker</span></p><p className="text-[11px] text-[#8a9992]">Doctor workspace</p></div>
          </div>
        </SidebarHeader>
        <SidebarContent className="px-3 pt-4">
          <SidebarGroup className="p-0">
            <SidebarGroupLabel className="mb-2 px-3 text-[10px] font-semibold tracking-[0.14em] text-[#9aa8a1] group-data-[collapsible=icon]:hidden">WORKSPACE</SidebarGroupLabel>
            <SidebarMenu className="gap-1.5">
              {sections.map(({ id, label, icon: Icon }) => (
                <SidebarMenuItem key={id}>
                  <SidebarMenuButton isActive={section === id} onClick={() => setSection(id)} tooltip={label} className="h-11 rounded-xl px-3 text-[13px] font-medium text-[#41534c] data-active:bg-[#208b77] data-active:text-white data-active:shadow-[0_5px_14px_rgba(32,139,119,0.2)] hover:bg-[#f1f7f4]">
                    <Icon size={18} strokeWidth={1.8} aria-hidden="true" /><span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="mt-auto px-3 pb-4">
          <div className="mb-3 h-px bg-[#e8efeb] group-data-[collapsible=icon]:hidden" />
          <div className="flex items-center gap-2.5 rounded-xl px-2 py-2 group-data-[collapsible=icon]:justify-center">
            <Avatar className="size-9 shrink-0 border border-[#dcebe3] bg-[#e4f3ec] text-xs font-semibold text-[#177b64]"><AvatarImage src={user.image ?? undefined} alt="" /><AvatarFallback>{initials || "D"}</AvatarFallback></Avatar>
            <div className="min-w-0 group-data-[collapsible=icon]:hidden"><p className="truncate text-xs font-semibold text-[#29483f]">{user.name}</p><p className="truncate text-[10px] text-[#8b9993]">Doctor account</p></div>
          </div>
          <SidebarMenu className="mt-2"><SidebarMenuItem><SidebarMenuButton onClick={handleSignOut} tooltip="Sign out" className="h-10 rounded-xl border border-[#f0d9d7] px-3 text-[13px] font-semibold text-[#c34a48] hover:bg-[#fff5f4] hover:text-[#b33e3c]"><LogOut size={17} aria-hidden="true" /><span>Sign out</span></SidebarMenuButton></SidebarMenuItem></SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-w-0 bg-[#f8faf9] p-4 sm:p-7">
        <div className="mb-4 flex items-center gap-2 md:hidden"><SidebarTrigger className="rounded-lg border border-[#e1ebe5] bg-white" /><span className="text-sm font-semibold text-[#23443a]">Doctor Tracker</span></div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div><p className="text-sm font-medium text-[#71847a]">Doctor workspace</p><h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#18352f] sm:text-3xl">{section === "overview" ? `Welcome, Dr. ${user.name}` : section === "patients" ? "My patients" : section === "appointments" ? "Appointments" : "Doctor profile"}</h1></div>
          {section === "appointments" && <Button onClick={() => { setFormError(""); setAppointmentOpen(true); }} className="h-10 gap-2 rounded-xl bg-[#208b77] px-4 text-white hover:bg-[#167561]"><CalendarPlus size={16} />Add appointment</Button>}
        </div>

        {section === "overview" && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <MetricCard icon={UsersRound} label="Patient requests" value={String(appointments.filter((appointment) => appointment.status === "booked").length)} detail="Appointments booked with you" />
              <MetricCard icon={CalendarClock} label="Open appointments" value={String(appointments.filter((appointment) => appointment.status === "available").length)} detail="Times patients can book" />
            </div>

            <div className="grid gap-5">
              <Card className="rounded-2xl border-[#e4ebe6] bg-white shadow-[0_10px_30px_rgba(23,54,46,0.035)]">
                <CardHeader><CardTitle className="text-lg text-[#18352f]">Doctor profile</CardTitle><CardDescription>Your account and contact details.</CardDescription></CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3 rounded-xl bg-[#f5faf7] p-4">
                    <Avatar className="size-12 border border-[#dcebe3] bg-[#e4f3ec] text-[#177b64]"><AvatarImage src={user.image ?? undefined} alt="" /><AvatarFallback>{initials || "D"}</AvatarFallback></Avatar>
                    <div className="min-w-0"><p className="truncate text-sm font-semibold text-[#29483f]">Dr. {user.name}</p><p className="truncate text-xs text-[#7a8982]">{user.email}</p></div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><Badge variant="outline" className="border-[#d8e8df] bg-white text-[#177b64]">{user.emailVerified ? "Email verified" : "Email not verified"}</Badge><Button variant="ghost" onClick={() => setSection("profile")} className="text-[#177b64] hover:text-[#126651]">View profile</Button></div>
                </CardContent>
              </Card>
            </div>
            <Card className="rounded-2xl border-[#e4ebe6] bg-white shadow-[0_10px_30px_rgba(23,54,46,0.035)]">
              <CardHeader className="flex flex-row items-center justify-between gap-3"><div><CardTitle className="text-lg text-[#18352f]">Upcoming appointments</CardTitle><CardDescription className="mt-1">Availability patients can book.</CardDescription></div><Button variant="outline" onClick={() => setSection("appointments")} className="rounded-lg border-[#dce6df] text-[#177b64]">Manage times</Button></CardHeader>
              <CardContent className="space-y-2">{appointments.filter((appointment) => appointment.status === "available").slice(0, 3).map((appointment) => <AppointmentSlotRow key={appointment.id} appointment={appointment} onEdit={() => { setFormError(""); setAppointmentEditTarget(appointment); }} onDelete={() => setAppointmentDeleteTarget(appointment)} onView={() => setBookingDetailsTarget(appointment)} />)}{appointmentsLoading ? <p className="py-5 text-center text-sm text-[#7a8982]">Loading appointments…</p> : appointments.every((appointment) => appointment.status !== "available") && <p className="rounded-xl border border-dashed border-[#dfe8e2] px-4 py-6 text-center text-sm text-[#7a8982]">No open times. Add an appointment time for patients to book.</p>}</CardContent>
            </Card>
          </div>
        )}

        {section === "appointments" && (
          <div className="space-y-5">
            <Card className="rounded-2xl border-[#e4ebe6] bg-white shadow-[0_10px_30px_rgba(23,54,46,0.035)]">
              <CardHeader><CardTitle className="text-lg text-[#18352f]">Your appointment times</CardTitle><CardDescription>View, edit, and remove times published from your account.</CardDescription></CardHeader>
              <CardContent className="space-y-2">{appointmentLoadError && <p role="alert" className="rounded-lg bg-[#fff4f2] px-3 py-2 text-sm text-[#b33e3c]">{appointmentLoadError}</p>}{appointments.filter((appointment) => appointment.status === "available").map((appointment) => <AppointmentSlotRow key={appointment.id} appointment={appointment} onEdit={() => { setFormError(""); setAppointmentEditTarget(appointment); }} onDelete={() => setAppointmentDeleteTarget(appointment)} onView={() => setBookingDetailsTarget(appointment)} />)}{appointmentsLoading ? <p className="py-6 text-center text-sm text-[#7a8982]">Loading appointments…</p> : appointments.every((appointment) => appointment.status !== "available") && <p className="rounded-xl border border-dashed border-[#dfe8e2] px-4 py-10 text-center text-sm text-[#7a8982]">No available appointments. Add an appointment time to publish it for patients.</p>}</CardContent>
            </Card>
            <Card className="rounded-2xl border-[#e4ebe6] bg-white shadow-[0_10px_30px_rgba(23,54,46,0.035)]">
              <CardHeader><CardTitle className="text-lg text-[#18352f]">Booked appointments</CardTitle><CardDescription>Patients who selected an available time.</CardDescription></CardHeader>
              <CardContent className="space-y-2">{appointments.filter((appointment) => appointment.status === "booked").map((appointment) => <AppointmentSlotRow key={appointment.id} appointment={appointment} onEdit={() => { setFormError(""); setAppointmentEditTarget(appointment); }} onDelete={() => setAppointmentDeleteTarget(appointment)} onView={() => setBookingDetailsTarget(appointment)} />)}{!appointmentsLoading && appointments.every((appointment) => appointment.status !== "booked") && <p className="rounded-xl border border-dashed border-[#dfe8e2] px-4 py-7 text-center text-sm text-[#7a8982]">No appointments booked yet.</p>}</CardContent>
            </Card>
          </div>
        )}

        {section === "patients" && (
          <div className="space-y-5">
          <Card className="rounded-2xl border-[#e4ebe6] bg-white shadow-[0_10px_30px_rgba(23,54,46,0.035)]">
            <CardHeader><div className="flex flex-wrap items-center justify-between gap-3"><div><CardTitle className="text-lg text-[#18352f]">Appointment requests</CardTitle><CardDescription className="mt-1">Patients who booked times you posted. Review their details and approve or reject each request.</CardDescription></div><Badge variant="outline" className="border-[#f0e0c5] bg-[#fffaf0] text-[#9a6b25]">{appointments.filter((appointment) => appointment.status === "booked" && (appointment.bookingStatus || "pending") === "pending").length} pending</Badge></div></CardHeader>
            <CardContent className="space-y-3">
              {appointmentLoadError && <p role="alert" className="rounded-lg bg-[#fff4f2] px-3 py-2 text-sm text-[#b33e3c]">{appointmentLoadError}</p>}
              {appointments.filter((appointment) => appointment.status === "booked").map((appointment) => <AppointmentRequestRow key={appointment.id} appointment={appointment} pending={decisionPendingId === appointment.id} onView={() => setBookingDetailsTarget(appointment)} onApprove={() => void handleAppointmentDecision(appointment, "approved")} onReject={() => void handleAppointmentDecision(appointment, "rejected")} />)}
              {appointmentsLoading ? <p className="py-6 text-center text-sm text-[#7a8982]">Loading patient requests…</p> : appointments.every((appointment) => appointment.status !== "booked") && <div className="rounded-xl border border-dashed border-[#dfe8e2] px-5 py-10 text-center"><p className="text-sm font-semibold text-[#31524a]">No appointment requests yet</p><p className="mt-1 text-xs text-[#7a8982]">Patient bookings will appear here.</p></div>}
            </CardContent>
          </Card>
          </div>
        )}

        {section === "profile" && (
          <div className="grid gap-5 xl:grid-cols-[1fr_1.35fr]">
            <Card className="rounded-2xl border-[#e4ebe6] bg-white">
              <CardHeader><CardTitle className="text-lg text-[#18352f]">Doctor profile</CardTitle><CardDescription>Your sign-in profile and account status.</CardDescription></CardHeader>
              <CardContent className="flex items-center gap-4">
                <Avatar className="size-16 border border-[#dcebe3] bg-[#e4f3ec] text-lg text-[#177b64]"><AvatarImage src={user.image ?? undefined} alt="" /><AvatarFallback>{initials || "D"}</AvatarFallback></Avatar>
                <div className="min-w-0"><p className="truncate font-semibold text-[#29483f]">Dr. {user.name}</p><p className="truncate text-sm text-[#75867d]">{user.email}</p><Badge variant="outline" className="mt-2 border-[#d8e8df] text-[#177b64]">Doctor account</Badge></div>
              </CardContent>
            </Card>
            <Card className="rounded-2xl border-[#e4ebe6] bg-white">
              <CardHeader><CardTitle className="text-lg text-[#18352f]">Professional details</CardTitle><CardDescription>Details associated with your doctor account.</CardDescription></CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <ProfileDetail icon={Mail} label="Email address" value={user.email} />
                <ProfileDetail icon={Check} label="Email verification" value={user.emailVerified ? "Verified" : "Not verified"} />
                <ProfileDetail icon={Stethoscope} label="Specialty" value="Not added yet" />
                <ProfileDetail icon={CalendarPlus} label="Appointment requests" value={String(appointments.filter((appointment) => appointment.status === "booked").length)} />
              </CardContent>
              <CardContent className="pt-0"><Link href="/profile" className="text-sm font-semibold text-[#177b64] underline-offset-4 hover:underline">Open account profile</Link></CardContent>
            </Card>
          </div>
        )}
      </SidebarInset>

      <Dialog open={appointmentOpen} onOpenChange={setAppointmentOpen}>
        <DialogContent className="rounded-2xl border-[#e4ebe6] bg-white sm:max-w-lg">
          <DialogHeader><DialogTitle className="text-xl text-[#18352f]">Add appointment time</DialogTitle><DialogDescription>Publish an open time for patients to book.</DialogDescription></DialogHeader>
          <form onSubmit={handleAddAppointment} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="appointment-date">Date</Label><Input id="appointment-date" name="date" type="date" required className="h-10 rounded-xl" /></div>
            <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="appointment-time">Start time</Label><Input id="appointment-time" name="time" type="time" required className="h-10 rounded-xl" /></div><div className="space-y-2"><Label htmlFor="appointment-duration">Length</Label><select id="appointment-duration" name="duration" defaultValue="30" className="h-10 w-full rounded-xl border border-[#e2eae5] bg-white px-3 text-sm text-[#31524a]"><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option></select></div></div>
            {formError && <p role="alert" className="text-sm text-[#b33e3c]">{formError}</p>}
            <DialogFooter className="flex-col gap-2 border-0 bg-transparent p-0 sm:flex-col"><Button type="submit" disabled={appointmentPending} className="w-full rounded-xl bg-[#208b77] text-white hover:bg-[#167561]">{appointmentPending ? "Saving appointment…" : "Publish appointment time"}</Button><p className="text-center text-xs text-[#839189]">This appointment is saved to your account.</p></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(appointmentEditTarget)} onOpenChange={(open) => !open && setAppointmentEditTarget(null)}>
        <DialogContent className="rounded-2xl border-[#e4ebe6] bg-white sm:max-w-lg">
          <DialogHeader><DialogTitle className="text-xl text-[#18352f]">Edit appointment time</DialogTitle><DialogDescription>Changes to this slot will be visible to patients.</DialogDescription></DialogHeader>
          {appointmentEditTarget && <form onSubmit={handleEditAppointment} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="edit-appointment-date">Date</Label><Input id="edit-appointment-date" name="date" type="date" required defaultValue={appointmentEditTarget.date} className="h-10 rounded-xl" /></div>
            <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="edit-appointment-time">Start time</Label><Input id="edit-appointment-time" name="time" type="time" required defaultValue={appointmentEditTarget.time} className="h-10 rounded-xl" /></div><div className="space-y-2"><Label htmlFor="edit-appointment-duration">Length</Label><select id="edit-appointment-duration" name="duration" defaultValue={String(appointmentEditTarget.duration)} className="h-10 w-full rounded-xl border border-[#e2eae5] bg-white px-3 text-sm text-[#31524a]"><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option></select></div></div>
            {formError && <p role="alert" className="text-sm text-[#b33e3c]">{formError}</p>}
            <DialogFooter><Button type="submit" disabled={appointmentPending} className="w-full rounded-xl bg-[#208b77] text-white hover:bg-[#167561]">{appointmentPending ? "Saving changes…" : "Save changes"}</Button></DialogFooter>
          </form>}
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(appointmentDeleteTarget)} onOpenChange={(open) => !open && setAppointmentDeleteTarget(null)}>
        <AlertDialogContent className="rounded-2xl border-[#e4ebe6] bg-white">
          <AlertDialogHeader><AlertDialogTitle className="text-[#18352f]">Delete this appointment?</AlertDialogTitle><AlertDialogDescription>{appointmentDeleteTarget?.status === "booked" ? "This time is already booked. Deleting it will remove the booking from the patient’s appointment list too." : "This published time will be removed from the patient booking list."}</AlertDialogDescription></AlertDialogHeader>
          {appointmentLoadError && <p role="alert" className="text-sm text-[#b33e3c]">{appointmentLoadError}</p>}
          <AlertDialogFooter><AlertDialogCancel className="rounded-xl">Keep appointment</AlertDialogCancel><AlertDialogAction onClick={(event) => { event.preventDefault(); void handleDeleteAppointment(); }} disabled={appointmentDeletePending} className="rounded-xl bg-[#b94743] text-white hover:bg-[#a43b37]">{appointmentDeletePending ? "Deleting…" : "Delete appointment"}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={Boolean(bookingDetailsTarget)} onOpenChange={(open) => !open && setBookingDetailsTarget(null)}>
        <DialogContent className="rounded-2xl border-[#e4ebe6] bg-white sm:max-w-lg">
          <DialogHeader><DialogTitle className="text-xl text-[#18352f]">Patient booking details</DialogTitle><DialogDescription>Information the patient shared for this appointment.</DialogDescription></DialogHeader>
          {bookingDetailsTarget && <div className="space-y-4">
            <div className="rounded-xl bg-[#f5faf7] p-4"><p className="font-semibold text-[#29483f]">{bookingDetailsTarget.patientName || "Patient"}</p><p className="mt-1 text-sm text-[#75867d]">{bookingDetailsTarget.patientEmail || "No email provided"}</p>{bookingDetailsTarget.bookingCode && <p className="mt-2 text-sm text-[#31524a]">Appointment code: <code className="font-bold tracking-wider">{bookingDetailsTarget.bookingCode}</code></p>}</div>
            <div className="grid gap-3 sm:grid-cols-2"><ProfileDetail icon={Phone} label="Phone" value={bookingDetailsTarget.patientPhone || "Not provided"} /><ProfileDetail icon={CalendarClock} label="Appointment" value={`${bookingDetailsTarget.date} · ${bookingDetailsTarget.time}`} /></div>
            <ProfileDetail icon={ClipboardList} label="Reason for visit" value={bookingDetailsTarget.reason || "Not provided"} />
            <div className="rounded-xl border border-[#e9efeb] p-3"><p className="text-[11px] text-[#839189]">Notes for doctor</p><p className="mt-1 whitespace-pre-wrap text-sm text-[#31524a]">{bookingDetailsTarget.notes || "No additional notes"}</p></div>
          </div>}
          <DialogFooter><Button variant="outline" onClick={() => setBookingDetailsTarget(null)} className="w-full rounded-xl">Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>

    </SidebarProvider>
  );
}

function MetricCard({ icon: Icon, label, value, detail }: { icon: typeof UsersRound; label: string; value: string; detail: string }) {
  return <Card className="rounded-2xl border-[#e4ebe6] bg-white shadow-[0_8px_24px_rgba(23,54,46,0.03)]"><CardContent className="flex items-start justify-between gap-3 p-5"><div><p className="text-sm font-medium text-[#6f8179]">{label}</p><p className="mt-2 text-3xl font-semibold tracking-tight text-[#18352f]">{value}</p><p className="mt-1 text-xs text-[#8a9992]">{detail}</p></div><span className="flex size-10 items-center justify-center rounded-xl bg-[#e8f4ef] text-[#177b64]"><Icon size={19} aria-hidden="true" /></span></CardContent></Card>;
}

function AppointmentSlotRow({ appointment, onEdit, onDelete, onView }: { appointment: DoctorAppointment; onEdit: () => void; onDelete: () => void; onView: () => void }) {
  const appointmentDate = new Date(`${appointment.date}T00:00:00`);
  const dateLabel = Number.isNaN(appointmentDate.getTime())
    ? appointment.date
    : appointmentDate.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  const booked = appointment.status === "booked";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e9efeb] px-4 py-3">
      <div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-lg bg-[#e8f4ef] text-[#177b64]"><CalendarClock size={17} aria-hidden="true" /></span><div><p className="text-sm font-semibold text-[#31524a]">{dateLabel} · {appointment.time}</p><p className="mt-1 flex items-center gap-1 text-xs text-[#7a8982]"><Clock3 size={12} aria-hidden="true" />{appointment.duration} minutes{booked && appointment.patientName ? ` · ${appointment.patientName}` : ` · ${appointment.doctorName}`}</p></div></div>
      <div className="flex items-center gap-2"><Badge variant="outline" className={booked ? "border-[#dce2f1] bg-[#f4f6fc] text-[#6674a2]" : "border-[#d8e8df] bg-[#f4faf6] text-[#177b64]"}>{booked ? "Booked" : "Available"}</Badge>{booked && <Button type="button" variant="ghost" size="icon" onClick={onView} aria-label="View patient booking details" className="size-8 rounded-lg text-[#527268] hover:bg-[#eaf4ef]"><Eye size={15} /></Button>}<Button type="button" variant="ghost" size="icon" onClick={onEdit} aria-label="Edit appointment" className="size-8 rounded-lg text-[#527268] hover:bg-[#eaf4ef]"><Pencil size={15} /></Button><Button type="button" variant="ghost" size="icon" onClick={onDelete} aria-label="Delete appointment" className="size-8 rounded-lg text-[#a4524d] hover:bg-[#fff2f0]"><Trash2 size={15} /></Button></div>
    </div>
  );
}

function AppointmentRequestRow({ appointment, pending, onView, onApprove, onReject }: { appointment: DoctorAppointment; pending: boolean; onView: () => void; onApprove: () => void; onReject: () => void }) {
  const bookingStatus = appointment.bookingStatus || "pending";
  const statusStyle = bookingStatus === "approved"
    ? "border-[#d8e8df] bg-[#f4faf6] text-[#177b64]"
    : bookingStatus === "rejected"
      ? "border-[#f0d9d7] bg-[#fff5f4] text-[#b33e3c]"
      : "border-[#f0e0c5] bg-[#fffaf0] text-[#9a6b25]";
  const date = new Date(`${appointment.date}T00:00:00`);
  const dateLabel = Number.isNaN(date.getTime()) ? appointment.date : date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

  return (
    <article className="rounded-xl border border-[#e9efeb] bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0"><p className="font-semibold text-[#29483f]">{appointment.patientName || "Patient"}</p><p className="mt-0.5 truncate text-xs text-[#7a8982]">{appointment.patientEmail || "No email provided"}{appointment.patientPhone ? ` · ${appointment.patientPhone}` : ""}</p></div>
        <Badge variant="outline" className={statusStyle}>{bookingStatus[0].toUpperCase() + bookingStatus.slice(1)}</Badge>
      </div>
      <div className="mt-3 grid gap-2 rounded-lg bg-[#f7faf8] p-3 text-sm sm:grid-cols-2"><p className="text-[#31524a]"><span className="text-xs text-[#839189]">Appointment · </span>{dateLabel} at {appointment.time}</p><p className="text-[#31524a]"><span className="text-xs text-[#839189]">Reason · </span>{appointment.reason || "Not provided"}</p>{appointment.bookingCode && <p className="text-[#31524a]"><span className="text-xs text-[#839189]">Code · </span><code className="font-semibold tracking-wider">{appointment.bookingCode}</code></p>}</div>
      {appointment.notes && <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#71847a]">Notes: {appointment.notes}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2"><Button variant="ghost" onClick={onView} className="mr-auto rounded-lg text-[#527268] hover:bg-[#f1f7f4]">View details</Button>{bookingStatus === "pending" && <><Button disabled={pending} onClick={onApprove} className="gap-1.5 rounded-lg bg-[#208b77] text-white hover:bg-[#167561]"><Check size={15} />{pending ? "Saving…" : "Approve"}</Button><Button disabled={pending} variant="outline" onClick={onReject} className="rounded-lg border-[#efd8d6] text-[#b33e3c] hover:bg-[#fff5f4]">Reject</Button></>}</div>
    </article>
  );
}

function ProfileDetail({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return <div className="flex min-w-0 items-start gap-2.5 rounded-xl border border-[#e9efeb] p-3"><span className="mt-0.5 text-[#16856e]"><Icon size={15} aria-hidden="true" /></span><div className="min-w-0"><p className="text-[11px] text-[#839189]">{label}</p><p className="mt-1 break-words text-sm font-medium text-[#31524a]">{value}</p></div></div>;
}
