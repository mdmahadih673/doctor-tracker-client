"use client";

import { useMemo, useState, type FormEvent } from "react";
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
  Plus,
  Search,
  Stethoscope,
  Trash2,
  Clock3,
  UserRound,
  UserRoundPlus,
  UsersRound,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { addDoctorAppointment } from "@/lib/doctor-appointment/add-appointment";
import { usePreviewAppointments, type PreviewAppointment } from "./use-preview-appointments";

type DoctorUser = {
  name: string;
  email: string;
  image?: string | null;
  emailVerified: boolean;
};

type PreviewPatient = {
  id: string;
  name: string;
  email: string;
  phone: string;
  age: string;
  condition: string;
  status: "Active" | "Follow-up" | "New";
  lastVisit: string;
};

const previewPatients: PreviewPatient[] = [
  { id: "demo-01", name: "Demo Patient 01", email: "patient01@example.test", phone: "—", age: "34", condition: "Care plan pending", status: "Active", lastVisit: "Dec 02, 2026" },
  { id: "demo-02", name: "Demo Patient 02", email: "patient02@example.test", phone: "—", age: "51", condition: "Follow-up needed", status: "Follow-up", lastVisit: "Nov 27, 2026" },
  { id: "demo-03", name: "Demo Patient 03", email: "patient03@example.test", phone: "—", age: "28", condition: "Record pending", status: "New", lastVisit: "Nov 22, 2026" },
];

const sections = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard },
  { id: "patients", label: "My patients", icon: UsersRound },
  { id: "appointments", label: "Appointments", icon: CalendarClock },
  { id: "profile", label: "Doctor profile", icon: Stethoscope },
];

export default function DoctorDashboard({ user }: { user: DoctorUser }) {
  const [section, setSection] = useState("overview");
  const [patients, setPatients] = useState(previewPatients);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [addOpen, setAddOpen] = useState(false);
  const [appointmentOpen, setAppointmentOpen] = useState(false);
  const [appointmentPending, setAppointmentPending] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<PreviewPatient | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PreviewPatient | null>(null);
  const [formError, setFormError] = useState("");
  const { appointments, addAppointment } = usePreviewAppointments();
  const router = useRouter();
  const initials = user.name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  const visiblePatients = useMemo(() => {
    const query = search.trim().toLowerCase();
    return patients.filter((patient) => {
      const matchesQuery = !query || `${patient.name} ${patient.email} ${patient.condition}`.toLowerCase().includes(query);
      const matchesStatus = statusFilter === "all" || patient.status.toLowerCase() === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [patients, search, statusFilter]);

  async function handleSignOut() {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  }

  function handleAddPatient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    if (!name || !email) {
      setFormError("Enter the patient’s name and email.");
      return;
    }

    const patient: PreviewPatient = {
      id: `demo-${Date.now()}`,
      name,
      email,
      phone: String(form.get("phone") || "—").trim() || "—",
      age: String(form.get("age") || "—").trim() || "—",
      condition: String(form.get("condition") || "No condition added").trim() || "No condition added",
      status: "New",
      lastVisit: "Not yet seen",
    };
    setPatients((current) => [patient, ...current]);
    setSection("patients");
    setSearch("");
    setStatusFilter("all");
    setAddOpen(false);
    setFormError("");
    event.currentTarget.reset();
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    setPatients((current) => current.filter((patient) => patient.id !== deleteTarget.id));
    setDeleteTarget(null);
    if (selectedPatient?.id === deleteTarget.id) setSelectedPatient(null);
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
      const appointment = await addDoctorAppointment({ date, time, duration });
      addAppointment({
        doctorName: appointment.doctorName,
        date: appointment.date,
        time: appointment.time,
        duration: appointment.duration,
      });
      setAppointmentOpen(false);
      form.reset();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not add the appointment time.");
    } finally {
      setAppointmentPending(false);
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
          {section === "appointments" ? <Button onClick={() => { setFormError(""); setAppointmentOpen(true); }} className="h-10 gap-2 rounded-xl bg-[#208b77] px-4 text-white hover:bg-[#167561]"><CalendarPlus size={16} />Add appointment</Button> : section !== "profile" && <Button onClick={() => { setFormError(""); setAddOpen(true); }} className="h-10 gap-2 rounded-xl bg-[#208b77] px-4 text-white hover:bg-[#167561]"><UserRoundPlus size={16} />Add patient</Button>}
        </div>

        <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#e7e6d4] bg-[#fbfaef] px-4 py-3 text-xs leading-5 text-[#756f50]">
          <span className="mt-0.5 shrink-0"><ClipboardList size={15} aria-hidden="true" /></span>
          <p><strong className="font-semibold">Preview mode.</strong> Patient records are demo data. Appointment times are saved through the API and shown here in the browser preview.</p>
        </div>

        {section === "overview" && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <MetricCard icon={UsersRound} label="My patients" value={String(patients.length)} detail="In your patient list" />
              <MetricCard icon={CalendarClock} label="Open appointments" value={String(appointments.filter((appointment) => appointment.status === "available").length)} detail="Times patients can book" />
              <MetricCard icon={UserRoundPlus} label="New patients" value={String(patients.filter((patient) => patient.status === "New").length)} detail="Recently added to your list" />
            </div>

            <div className="grid gap-5 xl:grid-cols-[1.55fr_0.85fr]">
              <Card className="rounded-2xl border-[#e4ebe6] bg-white shadow-[0_10px_30px_rgba(23,54,46,0.035)]">
                <CardHeader className="flex flex-row items-center justify-between gap-3">
                  <div><CardTitle className="text-lg text-[#18352f]">Recent patients</CardTitle><CardDescription className="mt-1">Quick access to your patient list.</CardDescription></div>
                  <Button variant="outline" onClick={() => setSection("patients")} className="rounded-lg border-[#dce6df] text-[#177b64]">View all</Button>
                </CardHeader>
                <CardContent className="space-y-2">
                  {patients.slice(0, 4).map((patient) => <PatientRow key={patient.id} patient={patient} onView={() => setSelectedPatient(patient)} onDelete={() => setDeleteTarget(patient)} />)}
                </CardContent>
              </Card>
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
              <CardContent className="space-y-2">{appointments.filter((appointment) => appointment.status === "available").slice(0, 3).map((appointment) => <AppointmentSlotRow key={appointment.id} appointment={appointment} />)}{appointments.every((appointment) => appointment.status !== "available") && <p className="rounded-xl border border-dashed border-[#dfe8e2] px-4 py-6 text-center text-sm text-[#7a8982]">No open times. Add an appointment time for patients to book.</p>}</CardContent>
            </Card>
          </div>
        )}

        {section === "appointments" && (
          <div className="space-y-5">
            <Card className="rounded-2xl border-[#e4ebe6] bg-white shadow-[0_10px_30px_rgba(23,54,46,0.035)]">
              <CardHeader><CardTitle className="text-lg text-[#18352f]">Available appointment times</CardTitle><CardDescription>Patients can see and book these openings.</CardDescription></CardHeader>
              <CardContent className="space-y-2">{appointments.filter((appointment) => appointment.status === "available").map((appointment) => <AppointmentSlotRow key={appointment.id} appointment={appointment} />)}{appointments.every((appointment) => appointment.status !== "available") && <p className="rounded-xl border border-dashed border-[#dfe8e2] px-4 py-10 text-center text-sm text-[#7a8982]">No available appointments. Add an appointment time to publish it in the preview.</p>}</CardContent>
            </Card>
            <Card className="rounded-2xl border-[#e4ebe6] bg-white shadow-[0_10px_30px_rgba(23,54,46,0.035)]">
              <CardHeader><CardTitle className="text-lg text-[#18352f]">Booked appointments</CardTitle><CardDescription>Patients who selected an available time.</CardDescription></CardHeader>
              <CardContent className="space-y-2">{appointments.filter((appointment) => appointment.status === "booked").map((appointment) => <AppointmentSlotRow key={appointment.id} appointment={appointment} />)}{appointments.every((appointment) => appointment.status !== "booked") && <p className="rounded-xl border border-dashed border-[#dfe8e2] px-4 py-7 text-center text-sm text-[#7a8982]">No appointments booked yet.</p>}</CardContent>
            </Card>
          </div>
        )}

        {section === "patients" && (
          <Card className="rounded-2xl border-[#e4ebe6] bg-white shadow-[0_10px_30px_rgba(23,54,46,0.035)]">
            <CardHeader className="pb-4">
              <div className="flex flex-wrap items-end justify-between gap-4"><div><CardTitle className="text-lg text-[#18352f]">Patient list</CardTitle><CardDescription className="mt-1">Search and filter the patients under your care.</CardDescription></div><span className="text-sm text-[#7a8982]">{visiblePatients.length} of {patients.length}</span></div>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <div className="relative min-w-0 flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a9992]" aria-hidden="true" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, or care note" className="h-10 rounded-xl border-[#e2eae5] pl-9" aria-label="Search patients" /></div>
                <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value || "all")}>
                  <SelectTrigger className="h-10 w-full rounded-xl border-[#e2eae5] bg-white sm:w-44"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="all">All patients</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="follow-up">Follow-up</SelectItem><SelectItem value="new">New</SelectItem></SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {visiblePatients.length ? visiblePatients.map((patient) => <PatientRow key={patient.id} patient={patient} onView={() => setSelectedPatient(patient)} onDelete={() => setDeleteTarget(patient)} />) : (
                <div className="flex flex-col items-center rounded-xl border border-dashed border-[#dfe8e2] bg-[#fbfcfb] px-5 py-12 text-center"><span className="flex size-11 items-center justify-center rounded-xl bg-[#e8f4ef] text-[#177b64]"><UsersRound size={20} /></span><p className="mt-3 text-sm font-semibold text-[#31524a]">No matching patients</p><p className="mt-1 text-xs text-[#7a8982]">Try a different search or add a patient to your list.</p><Button onClick={() => setAddOpen(true)} variant="outline" className="mt-4 gap-2 rounded-xl border-[#dce6df] text-[#177b64]"><Plus size={15} />Add patient</Button></div>
              )}
            </CardContent>
          </Card>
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
                <ProfileDetail icon={CalendarPlus} label="Patient list" value={`${patients.length} preview patients`} />
              </CardContent>
              <CardContent className="pt-0"><Link href="/profile" className="text-sm font-semibold text-[#177b64] underline-offset-4 hover:underline">Open account profile</Link></CardContent>
            </Card>
          </div>
        )}
      </SidebarInset>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="rounded-2xl border-[#e4ebe6] bg-white sm:max-w-lg">
          <DialogHeader><DialogTitle className="text-xl text-[#18352f]">Add a patient</DialogTitle><DialogDescription>Add a patient to your preview list.</DialogDescription></DialogHeader>
          <form onSubmit={handleAddPatient} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="doctor-patient-name">Patient name</Label><Input id="doctor-patient-name" name="name" required placeholder="Full name" className="h-10 rounded-xl" /></div>
            <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="doctor-patient-email">Email</Label><Input id="doctor-patient-email" name="email" type="email" required placeholder="patient@example.com" className="h-10 rounded-xl" /></div><div className="space-y-2"><Label htmlFor="doctor-patient-phone">Phone</Label><Input id="doctor-patient-phone" name="phone" type="tel" placeholder="Phone number" className="h-10 rounded-xl" /></div></div>
            <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="doctor-patient-age">Age</Label><Input id="doctor-patient-age" name="age" type="number" min="0" max="130" placeholder="Age" className="h-10 rounded-xl" /></div><div className="space-y-2"><Label htmlFor="doctor-patient-condition">Care note</Label><Input id="doctor-patient-condition" name="condition" placeholder="Optional note" className="h-10 rounded-xl" /></div></div>
            {formError && <p role="alert" className="text-sm text-[#b33e3c]">{formError}</p>}
            <DialogFooter className="flex-col gap-2 border-0 bg-transparent p-0 sm:flex-col"><Button type="submit" className="w-full rounded-xl bg-[#208b77] text-white hover:bg-[#167561]">Add to preview list</Button><p className="text-center text-xs text-[#839189]">This preview change is not saved to an account.</p></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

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

      <Dialog open={Boolean(selectedPatient)} onOpenChange={(open) => !open && setSelectedPatient(null)}>
        <DialogContent className="rounded-2xl border-[#e4ebe6] bg-white sm:max-w-lg">
          <DialogHeader><DialogTitle className="text-xl text-[#18352f]">Patient information</DialogTitle><DialogDescription>Preview record details.</DialogDescription></DialogHeader>
          {selectedPatient && <div className="space-y-4"><div className="flex items-center gap-3 rounded-xl bg-[#f5faf7] p-4"><Avatar className="size-11 bg-[#e4f3ec] text-[#177b64]"><AvatarFallback>{selectedPatient.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</AvatarFallback></Avatar><div><p className="font-semibold text-[#29483f]">{selectedPatient.name}</p><Badge variant="outline" className="mt-1 border-[#d8e8df] text-[#177b64]">{selectedPatient.status}</Badge></div></div><div className="grid gap-3 sm:grid-cols-2"><ProfileDetail icon={Mail} label="Email" value={selectedPatient.email} /><ProfileDetail icon={Phone} label="Phone" value={selectedPatient.phone} /><ProfileDetail icon={CalendarClock} label="Age" value={`${selectedPatient.age} years`} /><ProfileDetail icon={ClipboardList} label="Care note" value={selectedPatient.condition} /></div><p className="text-xs text-[#7a8982]">Last visit: {selectedPatient.lastVisit}</p></div>}
          <DialogFooter className="flex-col gap-2 border-0 bg-transparent p-0 sm:flex-col"><Button variant="outline" onClick={() => setSelectedPatient(null)} className="w-full rounded-xl">Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent className="rounded-2xl border-[#e4ebe6] bg-white">
          <AlertDialogHeader><AlertDialogTitle className="text-[#18352f]">Remove patient from this list?</AlertDialogTitle><AlertDialogDescription>{deleteTarget?.name} will be removed from the preview list. This change is not saved to an account.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel className="rounded-xl">Keep patient</AlertDialogCancel><AlertDialogAction onClick={confirmDelete} className="rounded-xl bg-[#b94743] text-white hover:bg-[#a43b37]">Remove patient</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SidebarProvider>
  );
}

function MetricCard({ icon: Icon, label, value, detail }: { icon: typeof UsersRound; label: string; value: string; detail: string }) {
  return <Card className="rounded-2xl border-[#e4ebe6] bg-white shadow-[0_8px_24px_rgba(23,54,46,0.03)]"><CardContent className="flex items-start justify-between gap-3 p-5"><div><p className="text-sm font-medium text-[#6f8179]">{label}</p><p className="mt-2 text-3xl font-semibold tracking-tight text-[#18352f]">{value}</p><p className="mt-1 text-xs text-[#8a9992]">{detail}</p></div><span className="flex size-10 items-center justify-center rounded-xl bg-[#e8f4ef] text-[#177b64]"><Icon size={19} aria-hidden="true" /></span></CardContent></Card>;
}

function AppointmentSlotRow({ appointment }: { appointment: PreviewAppointment }) {
  const appointmentDate = new Date(`${appointment.date}T00:00:00`);
  const dateLabel = Number.isNaN(appointmentDate.getTime())
    ? appointment.date
    : appointmentDate.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  const booked = appointment.status === "booked";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e9efeb] px-4 py-3">
      <div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-lg bg-[#e8f4ef] text-[#177b64]"><CalendarClock size={17} aria-hidden="true" /></span><div><p className="text-sm font-semibold text-[#31524a]">{dateLabel} · {appointment.time}</p><p className="mt-1 flex items-center gap-1 text-xs text-[#7a8982]"><Clock3 size={12} aria-hidden="true" />{appointment.duration} minutes{booked && appointment.patientName ? ` · ${appointment.patientName}` : ` · ${appointment.doctorName}`}</p></div></div>
      <Badge variant="outline" className={booked ? "border-[#dce2f1] bg-[#f4f6fc] text-[#6674a2]" : "border-[#d8e8df] bg-[#f4faf6] text-[#177b64]"}>{booked ? "Booked" : "Available"}</Badge>
    </div>
  );
}

function PatientRow({ patient, onView, onDelete }: { patient: PreviewPatient; onView: () => void; onDelete: () => void }) {
  const initials = patient.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const statusClass = patient.status === "Follow-up" ? "border-[#f0e0c5] bg-[#fffaf0] text-[#9a6b25]" : patient.status === "New" ? "border-[#dce2f1] bg-[#f4f6fc] text-[#6674a2]" : "border-[#d8e8df] bg-[#f4faf6] text-[#177b64]";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e9efeb] bg-white px-3 py-3 transition-colors hover:bg-[#fbfcfb] sm:px-4">
      <div className="flex min-w-0 items-center gap-3"><Avatar className="size-10 shrink-0 border border-[#e2ebe5] bg-[#f0f6f2] text-xs font-semibold text-[#477064]"><AvatarFallback>{initials}</AvatarFallback></Avatar><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#29483f]">{patient.name}</p><p className="truncate text-xs text-[#7a8982]">{patient.email}</p></div></div>
      <div className="flex flex-wrap items-center gap-2 sm:gap-4"><span className="hidden min-w-32 text-xs text-[#71847a] md:block">{patient.condition}</span><Badge variant="outline" className={statusClass}>{patient.status}</Badge><div className="flex items-center gap-1"><Button variant="ghost" size="icon" onClick={onView} aria-label={`View ${patient.name}`} className="size-8 rounded-lg text-[#527268] hover:bg-[#eaf4ef]"><Eye size={16} /></Button><Button variant="ghost" size="icon" onClick={onDelete} aria-label={`Remove ${patient.name}`} className="size-8 rounded-lg text-[#a4524d] hover:bg-[#fff2f0]"><Trash2 size={15} /></Button></div></div>
    </div>
  );
}

function ProfileDetail({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return <div className="flex min-w-0 items-start gap-2.5 rounded-xl border border-[#e9efeb] p-3"><span className="mt-0.5 text-[#16856e]"><Icon size={15} aria-hidden="true" /></span><div className="min-w-0"><p className="text-[11px] text-[#839189]">{label}</p><p className="mt-1 break-words text-sm font-medium text-[#31524a]">{value}</p></div></div>;
}
