"use client";

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  CalendarPlus,
  ClipboardList,
  FileText,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";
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
import { usePreviewAppointments, type PreviewAppointment } from "./use-preview-appointments";

type PatientUser = {
  name: string;
  email: string;
  image?: string | null;
  emailVerified: boolean;
};

type PatientAppointment = {
  id?: string;
  _id?: string;
  date: string;
  time: string;
  reason: string;
  status: string;
  doctorId?: string | null;
};

type PatientDashboardData = {
  appointments: PatientAppointment[];
  prescriptions: Record<string, unknown>[];
  records: Record<string, unknown>[];
  condition: Record<string, unknown> | null;
  doctor: { name: string; specialty?: string; department?: string } | null;
};

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export default function PatientDashboard({ user }: { user: PatientUser }) {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [dashboardData, setDashboardData] = useState<PatientDashboardData | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingPending, setBookingPending] = useState(false);
  const [bookingNotice, setBookingNotice] = useState("");
  const { appointments: availableSlots, bookAppointment } = usePreviewAppointments();
  const router = useRouter();
  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const loadDashboard = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/patient/dashboard`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Dashboard request failed");
      const data = (await response.json()) as PatientDashboardData;
      setDashboardData(data);
      setLoadError(false);
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  async function handleBookingSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBookingPending(true);
    setBookingError("");
    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch(`${API_BASE_URL}/api/patient/appointments`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: formData.get("date"),
          time: formData.get("time"),
          reason: formData.get("reason"),
        }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not request an appointment.");
      setBookingOpen(false);
      form.reset();
      await loadDashboard();
    } catch (error) {
      setBookingError(error instanceof Error ? error.message : "Could not request an appointment.");
    } finally {
      setBookingPending(false);
    }
  }

  function handleBookSlot(slot: PreviewAppointment) {
    bookAppointment(slot.id, { name: user.name, email: user.email });
    setBookingNotice(`Your preview booking for ${slot.date} at ${slot.time} is confirmed.`);
  }

  async function handleSignOut() {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <SidebarProvider className="min-h-[calc(100svh-5.5rem)] overflow-hidden rounded-2xl border border-[#e7eeea] bg-white shadow-[0_12px_40px_rgba(24,53,47,0.04)]">
      <Sidebar variant="sidebar" collapsible="icon" className="!top-[88px] !h-[calc(100svh-88px)] border-r border-[#e7eeea] bg-white">
        <SidebarHeader className="px-5 pb-5 pt-7">
          <div className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#dff4ed] text-[#16856e]"><Stethoscope size={22} strokeWidth={2.5} aria-hidden="true" /></span>
            <div className="min-w-0 group-data-[collapsible=icon]:hidden">
              <p className="text-base font-bold tracking-tight text-[#173a33]">Doctor<span className="text-[#16856e]">Tracker</span></p>
              <p className="text-[11px] text-[#8a9992]">Patient workspace</p>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent className="px-3 pt-4">
          <SidebarGroup className="p-0">
            <SidebarGroupLabel className="mb-2 px-3 text-[10px] font-semibold tracking-[0.14em] text-[#9aa8a1] group-data-[collapsible=icon]:hidden">WORKSPACE</SidebarGroupLabel>
            <SidebarMenu className="gap-1.5">
              {[
                ["overview", "Dashboard", LayoutDashboard],
                ["appointments", "Appointments", CalendarClock],
                ["prescriptions", "Prescriptions", FileText],
                ["records", "Medical records", ClipboardList],
                ["profile", "Settings", UserRound],
              ].map(([value, label, Icon]) => (
                <SidebarMenuItem key={value as string}>
                  <SidebarMenuButton
                    isActive={activeSection === value}
                    onClick={() => setActiveSection(value as string)}
                    tooltip={label as string}
                    className="h-11 rounded-xl px-3 text-[13px] font-medium text-[#41534c] data-active:bg-[#208b77] data-active:text-white data-active:shadow-[0_5px_14px_rgba(32,139,119,0.2)] hover:bg-[#f1f7f4]"
                  >
                    <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                    <span>{label as string}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="mt-auto px-3 pb-4">
          <div className="mb-3 h-px bg-[#e8efeb] group-data-[collapsible=icon]:hidden" />
          <div className="flex items-center gap-2.5 rounded-xl px-2 py-2 group-data-[collapsible=icon]:justify-center">
            <Avatar className="size-9 shrink-0 border border-[#dcebe3] bg-[#e4f3ec] text-xs font-semibold text-[#177b64]">
              <AvatarImage src={user.image ?? undefined} alt="" />
              <AvatarFallback>{initials || "U"}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-xs font-semibold text-[#29483f]">{user.name}</p>
              <p className="truncate text-[10px] text-[#8b9993]">{user.email}</p>
            </div>
          </div>
          <SidebarMenu className="mt-2">
            <SidebarMenuItem>
              <SidebarMenuButton onClick={handleSignOut} tooltip="Sign out" className="h-10 rounded-xl border border-[#f0d9d7] px-3 text-[13px] font-semibold text-[#c34a48] hover:bg-[#fff5f4] hover:text-[#b33e3c]">
                <LogOut size={17} aria-hidden="true" /><span>Sign out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-w-0 bg-[#f8faf9] p-4 sm:p-7">
      <div>
      <div className="mb-4 flex items-center gap-2 md:hidden"><SidebarTrigger className="rounded-lg border border-[#e1ebe5] bg-white" /><span className="text-sm font-semibold text-[#23443a]">Doctor Tracker</span></div>
      {loadError && <p role="status" className="mb-4 rounded-xl border border-[#f0d9d7] bg-[#fff5f4] px-4 py-3 text-sm text-[#9f4744]">Could not load patient data. Make sure the API is running and sign in again.</p>}
      {activeSection === "overview" && <>
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <Badge variant="outline" className="border-[#d8e8df] bg-white text-[#177b64]">PATIENT PORTAL</Badge>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Welcome, {user.name.split(" ")[0]}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6b7b74]">Appointments, care information, and your personal health records in one place.</p>
        </div>
        <Button onClick={() => setActiveSection("appointments")} className="h-11 gap-2 rounded-xl bg-[#177b64] px-5 text-white hover:bg-[#126651]">
          <CalendarPlus size={17} aria-hidden="true" /> Book an appointment
        </Button>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard icon={CalendarClock} label="Appointments" detail={dashboardData ? `${dashboardData.appointments.length} visits` : "Loading visits"} />
        <SummaryCard icon={FileText} label="Prescriptions" detail={dashboardData ? `${dashboardData.prescriptions.length} prescriptions` : "Medication instructions"} />
        <SummaryCard icon={ClipboardList} label="Medical records" detail={dashboardData ? `${dashboardData.records.length} records` : "Reports and visit notes"} />
        <SummaryCard icon={HeartPulse} label="Patient condition" detail={dashboardData?.condition ? "Condition information available" : "Your care information"} />
      </div>
      </>}

        {activeSection === "overview" && <section className="mt-5 space-y-5">
          <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
            <Card className="rounded-2xl border-[#e4ebe6] bg-white shadow-[0_12px_35px_rgba(23,54,46,0.04)]">
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-lg text-[#18352f]">Appointment history</CardTitle>
                  <CardDescription className="mt-1">Your booked visits will appear here.</CardDescription>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e8f4ef] text-[#177b64]"><CalendarClock size={19} aria-hidden="true" /></span>
              </CardHeader>
              <CardContent>
                {dashboardData?.appointments.length ? (
                  <div className="space-y-3">
                    {dashboardData.appointments.slice(0, 3).map((appointment) => (
                      <AppointmentRow key={appointment.id || appointment._id} appointment={appointment} />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={CalendarClock}
                    title={dashboardData ? "No appointments yet" : "Loading appointments"}
                    description={dashboardData ? "When you book a visit, its date, doctor, and status will show here." : "Your appointment history is loading."}
                    action={dashboardData && <Button variant="outline" onClick={() => setBookingOpen(true)} className="mt-1 rounded-xl border-[#dce6df] text-[#177b64]">Book an appointment</Button>}
                  />
                )}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-[#e4ebe6] bg-white shadow-[0_12px_35px_rgba(23,54,46,0.04)]">
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-lg text-[#18352f]">Assigned doctor</CardTitle>
                  <CardDescription className="mt-1">Your care team contact.</CardDescription>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#eef1fb] text-[#6371a2]"><Stethoscope size={19} aria-hidden="true" /></span>
              </CardHeader>
              <CardContent>
                {dashboardData?.doctor ? (
                  <div className="flex items-center gap-3 rounded-xl border border-[#e4ebe6] bg-[#fbfcfb] p-4">
                    <span className="flex size-10 items-center justify-center rounded-full bg-[#eef1fb] text-[#6371a2]"><Stethoscope size={18} /></span>
                    <div><p className="text-sm font-semibold text-[#31524a]">{dashboardData.doctor.name}</p><p className="mt-1 text-xs text-[#7a8982]">{dashboardData.doctor.specialty || dashboardData.doctor.department || "Assigned doctor"}</p></div>
                  </div>
                ) : <EmptyState icon={UserRound} title="No doctor assigned" description="Doctor details will appear here once your care team is connected." compact />}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="rounded-2xl border-[#e4ebe6] bg-white shadow-[0_12px_35px_rgba(23,54,46,0.04)]">
              <CardHeader>
                <CardTitle className="text-lg text-[#18352f]">Patient condition</CardTitle>
                <CardDescription>Health information shared with your care team.</CardDescription>
              </CardHeader>
              <CardContent><RecordList items={dashboardData?.condition ? [dashboardData.condition] : []} icon={HeartPulse} emptyTitle="No condition information" emptyDescription="Any condition details saved to your patient record will be shown here." compact /></CardContent>
            </Card>
            <Card className="rounded-2xl border-[#e4ebe6] bg-white shadow-[0_12px_35px_rgba(23,54,46,0.04)]">
              <CardHeader>
                <CardTitle className="text-lg text-[#18352f]">Recent prescriptions</CardTitle>
                <CardDescription>Medication instructions from your doctor.</CardDescription>
              </CardHeader>
              <CardContent><RecordList items={dashboardData?.prescriptions.slice(0, 3) || []} icon={FileText} emptyTitle="No prescriptions yet" emptyDescription="New prescriptions will be available here after your doctor adds them." compact /></CardContent>
            </Card>
          </div>
        </section>}

        {activeSection === "appointments" && <section className="space-y-5">
          <Card className="rounded-2xl border-[#e4ebe6] bg-white">
            <CardHeader><CardTitle className="text-lg text-[#18352f]">Available appointment times</CardTitle><CardDescription>Preview openings saved in this browser. They are not synced across devices yet.</CardDescription></CardHeader>
            <CardContent className="space-y-3">
              {bookingNotice && <p role="status" className="rounded-xl border border-[#d8e8df] bg-[#f4faf6] px-4 py-3 text-sm text-[#177b64]">{bookingNotice}</p>}
              {availableSlots.filter((slot) => slot.status === "available").map((slot) => <BookableAppointmentRow key={slot.id} appointment={slot} onBook={() => handleBookSlot(slot)} />)}
              {availableSlots.every((slot) => slot.status !== "available") && <EmptyState icon={CalendarClock} title="No open appointment times" description="New times will appear here when a doctor publishes availability." />}
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-[#e4ebe6] bg-white">
            <CardHeader><CardTitle className="text-lg text-[#18352f]">My preview bookings</CardTitle><CardDescription>Appointment times you selected in this browser.</CardDescription></CardHeader>
            <CardContent className="space-y-3">
              {availableSlots.filter((slot) => slot.status === "booked" && slot.patientEmail === user.email).map((slot) => <AppointmentRow key={slot.id} appointment={{ date: slot.date, time: slot.time, reason: slot.doctorName, status: "Booked" }} />)}
              {availableSlots.every((slot) => slot.status !== "booked" || slot.patientEmail !== user.email) && <EmptyState icon={CalendarClock} title="No preview bookings yet" description="Times you book will be listed here." compact />}
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-[#e4ebe6] bg-white">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div><CardTitle className="text-lg text-[#18352f]">Appointment history</CardTitle><CardDescription className="mt-1">Review upcoming and past visits.</CardDescription></div>
              <Button onClick={() => setBookingOpen(true)} className="gap-2 rounded-xl bg-[#177b64] text-white hover:bg-[#126651]"><CalendarPlus size={16} />Book</Button>
            </CardHeader>
            <CardContent>
              {dashboardData?.appointments.length ? (
                <div className="space-y-3">{dashboardData.appointments.map((appointment) => <AppointmentRow key={appointment.id || appointment._id} appointment={appointment} />)}</div>
              ) : <EmptyState icon={CalendarClock} title={dashboardData ? "Your appointment list is empty" : "Loading appointments"} description={dashboardData ? "Your visit history and appointment status will appear here." : "Your appointment history is loading."} />}
            </CardContent>
          </Card>
        </section>}

        {activeSection === "prescriptions" && <section>
          <Card className="rounded-2xl border-[#e4ebe6] bg-white">
            <CardHeader><CardTitle className="text-lg text-[#18352f]">Prescription management</CardTitle><CardDescription>View medication details and instructions from your doctor.</CardDescription></CardHeader>
            <CardContent><RecordList items={dashboardData?.prescriptions || []} icon={FileText} emptyTitle={dashboardData ? "No prescriptions available" : "Loading prescriptions"} emptyDescription={dashboardData ? "Prescriptions added by your doctor will be listed here." : "Your prescriptions are loading."} /></CardContent>
          </Card>
        </section>}

        {activeSection === "records" && <section className="space-y-5">
          <Card className="rounded-2xl border-[#e4ebe6] bg-white">
            <CardHeader><CardTitle className="text-lg text-[#18352f]">Medical records</CardTitle><CardDescription>Reports, visit summaries, and other files shared with you.</CardDescription></CardHeader>
            <CardContent><RecordList items={dashboardData?.records || []} icon={ClipboardList} emptyTitle={dashboardData ? "No medical records yet" : "Loading medical records"} emptyDescription={dashboardData ? "Records shared by your care team will appear here." : "Your medical records are loading."} /></CardContent>
          </Card>
          <Card className="rounded-2xl border-[#e4ebe6] bg-white">
            <CardHeader><CardTitle className="text-lg text-[#18352f]">Patient condition</CardTitle><CardDescription>Your current care information.</CardDescription></CardHeader>
            <CardContent><RecordList items={dashboardData?.condition ? [dashboardData.condition] : []} icon={HeartPulse} emptyTitle={dashboardData ? "Condition details are not available" : "Loading condition"} emptyDescription={dashboardData ? "Condition information will appear when it has been added to your record." : "Your condition details are loading."} compact /></CardContent>
          </Card>
        </section>}

        {activeSection === "profile" && <section className="grid gap-5 lg:grid-cols-2">
          <Card className="rounded-2xl border-[#e4ebe6] bg-white">
            <CardHeader><CardTitle className="text-lg text-[#18352f]">Personal profile</CardTitle><CardDescription>Your sign-in identity and profile details.</CardDescription></CardHeader>
            <CardContent className="flex items-center gap-4">
              <Avatar size="lg" className="border border-[#dce6df] bg-[#e8f4ef] text-[#177b64]">
                <AvatarImage src={user.image ?? undefined} alt="" />
                <AvatarFallback>{initials || "U"}</AvatarFallback>
              </Avatar>
              <div className="min-w-0"><p className="truncate font-semibold text-[#24443a]">{user.name}</p><p className="truncate text-sm text-[#75867d]">{user.email}</p><Badge variant={user.emailVerified ? "secondary" : "outline"} className="mt-2">{user.emailVerified ? "Email verified" : "Email not verified"}</Badge></div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-[#e4ebe6] bg-white">
            <CardHeader><CardTitle className="text-lg text-[#18352f]">Account settings</CardTitle><CardDescription>Manage account access and sign out securely.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl bg-[#f3f8f5] p-4">
                <ShieldCheck size={19} className="mt-0.5 shrink-0 text-[#177b64]" aria-hidden="true" />
                <div><p className="text-sm font-semibold text-[#31524a]">Secure session active</p><p className="mt-1 text-xs leading-5 text-[#74857c]">Your account is protected by Doctor Tracker sign-in.</p></div>
              </div>
              <Link href="/profile" className="flex items-center justify-between rounded-xl border border-[#e4ebe6] px-4 py-3 text-sm font-semibold text-[#31524a] transition hover:bg-[#f8faf8]">
                Manage personal profile <span aria-hidden="true">→</span>
              </Link>
              <Button variant="outline" onClick={handleSignOut} className="w-full justify-start gap-2 rounded-xl border-[#eadbd8] text-[#8f4c43] hover:bg-[#fff4f2] hover:text-[#8f4c43]"><LogOut size={16} />Sign out</Button>
            </CardContent>
          </Card>
        </section>}
      </div>
      </SidebarInset>

      <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
        <DialogContent className="rounded-2xl border-[#e4ebe6] bg-white sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl text-[#18352f]">Book an appointment</DialogTitle>
            <DialogDescription>Choose a doctor and preferred visit time.</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleBookingSubmit}>
            <div className="space-y-2"><Label htmlFor="appointment-doctor">Doctor</Label><Input id="appointment-doctor" disabled placeholder="Doctor list will appear here" className="h-10 rounded-lg" /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="appointment-date">Preferred date</Label><Input id="appointment-date" name="date" type="date" required className="h-10 rounded-lg" /></div>
              <div className="space-y-2"><Label htmlFor="appointment-time">Preferred time</Label><Input id="appointment-time" name="time" type="time" required className="h-10 rounded-lg" /></div>
            </div>
            <div className="space-y-2"><Label htmlFor="appointment-reason">Reason for visit</Label><Textarea id="appointment-reason" name="reason" required maxLength={1000} placeholder="Briefly describe what you need help with" className="min-h-24 rounded-lg" /></div>
            {bookingError && <p role="alert" className="text-sm text-[#b33e3c]">{bookingError}</p>}
            <DialogFooter className="flex-col gap-2 border-0 bg-transparent p-0 sm:flex-col">
              <Button type="submit" disabled={bookingPending} className="w-full rounded-xl bg-[#177b64] text-white">{bookingPending ? "Sending request…" : "Request appointment"}</Button>
              <p className="w-full text-center text-xs text-[#839189]">Your appointment request will be saved as pending.</p>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
}

function AppointmentRow({ appointment }: { appointment: PatientAppointment }) {
  const date = new Date(`${appointment.date}T00:00:00`);
  const readableDate = Number.isNaN(date.getTime())
    ? appointment.date
    : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e4ebe6] bg-[#fbfcfb] px-4 py-3">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#e8f4ef] text-[#177b64]"><CalendarClock size={17} aria-hidden="true" /></span>
        <div><p className="text-sm font-semibold text-[#31524a]">{readableDate} · {appointment.time}</p><p className="mt-1 line-clamp-2 text-xs text-[#7a8982]">{appointment.reason}</p></div>
      </div>
      <Badge variant="outline" className="border-[#d8e8df] bg-white capitalize text-[#177b64]">{appointment.status}</Badge>
    </div>
  );
}

function BookableAppointmentRow({ appointment, onBook }: { appointment: PreviewAppointment; onBook: () => void }) {
  const date = new Date(`${appointment.date}T00:00:00`);
  const readableDate = Number.isNaN(date.getTime())
    ? appointment.date
    : date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e4ebe6] bg-[#fbfcfb] px-4 py-3">
      <div className="flex items-center gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#e8f4ef] text-[#177b64]"><CalendarClock size={17} aria-hidden="true" /></span><div><p className="text-sm font-semibold text-[#31524a]">{readableDate} · {appointment.time}</p><p className="mt-1 text-xs text-[#7a8982]">{appointment.doctorName} · {appointment.duration} minutes</p></div></div>
      <Button onClick={onBook} className="h-9 gap-2 rounded-lg bg-[#177b64] px-4 text-white hover:bg-[#126651]"><CalendarPlus size={15} aria-hidden="true" />Book this time</Button>
    </div>
  );
}

function RecordList({
  items,
  icon: Icon,
  emptyTitle,
  emptyDescription,
  compact = false,
}: {
  items: Record<string, unknown>[];
  icon: typeof CalendarClock;
  emptyTitle: string;
  emptyDescription: string;
  compact?: boolean;
}) {
  if (items.length === 0) {
    return <EmptyState icon={Icon} title={emptyTitle} description={emptyDescription} compact={compact} />;
  }

  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const title = firstText(item, ["title", "name", "medicationName", "medicineName", "diagnosis", "condition", "recordName", "fileName"]) || "Patient record";
        const detail = firstText(item, ["instructions", "dosage", "type", "description", "notes", "status"]);
        const key = firstText(item, ["id", "_id"]) || `${title}-${index}`;
        return (
          <div key={key} className="flex items-start gap-3 rounded-xl border border-[#e4ebe6] bg-[#fbfcfb] px-4 py-3">
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#e8f4ef] text-[#177b64]"><Icon size={17} aria-hidden="true" /></span>
            <div className="min-w-0"><p className="truncate text-sm font-semibold text-[#31524a]">{title}</p>{detail && <p className="mt-1 line-clamp-2 text-xs text-[#7a8982]">{detail}</p>}</div>
          </div>
        );
      })}
    </div>
  );
}

function firstText(record: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value;
    if (typeof value === "number") return String(value);
  }
  return "";
}

function SummaryCard({ icon: Icon, label, detail }: { icon: typeof CalendarClock; label: string; detail: string }) {
  return (
    <Card className="rounded-2xl border-[#e4ebe6] bg-white shadow-[0_8px_24px_rgba(23,54,46,0.03)]">
      <CardContent className="flex items-start gap-3 p-4 sm:p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e8f4ef] text-[#177b64]"><Icon size={19} aria-hidden="true" /></span>
        <div className="min-w-0"><p className="text-sm font-semibold text-[#31524a]">{label}</p><p className="mt-1 text-xs leading-5 text-[#7a8982]">{detail}</p></div>
      </CardContent>
    </Card>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  compact = false,
}: {
  icon: typeof CalendarClock;
  title: string;
  description: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={`flex flex-col items-center rounded-xl border border-dashed border-[#dfe8e2] bg-[#fbfcfb] px-5 text-center ${compact ? "py-6" : "py-10"}`}>
      <span className="flex size-10 items-center justify-center rounded-xl bg-[#e8f4ef] text-[#177b64]"><Icon size={19} aria-hidden="true" /></span>
      <p className="mt-3 text-sm font-semibold text-[#31524a]">{title}</p>
      <p className="mt-1 max-w-sm text-xs leading-5 text-[#7a8982]">{description}</p>
      {action}
    </div>
  );
}
