import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import Navbar from "@/shared/components/navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getRoleLabel } from "@/features/auth/lib/roles";
import { requireSession } from "@/features/auth/lib/require-session";
import PatientDashboard from "@/features/patient/components/patient-dashboard";
import DoctorDashboard from "@/features/doctor/components/doctor-dashboard";
import AdminDashboard from "@/features/admin/components/admin-dashboard";

export const metadata: Metadata = {
  title: "Dashboard | Doctor Tracker",
  description: "Your Doctor Tracker account dashboard.",
};

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-[#f7f8f6] text-[#18352f]">
      <Navbar />
      <section className="mx-auto w-full max-w-7xl px-5 pb-16 pt-2 sm:px-8 lg:px-10">
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardContent />
        </Suspense>
      </section>
    </main>
  );
}

function DashboardSkeleton() {
  return (
    <div className="mt-2">
      <Skeleton className="h-10 w-72" />
      <Skeleton className="mt-3 h-5 w-full max-w-2xl" />
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <Card className="rounded-2xl border-0 bg-white"><CardContent className="space-y-3 p-6"><Skeleton className="h-6 w-36" /><Skeleton className="h-4 w-56" /><Skeleton className="h-8 w-24" /></CardContent></Card>
        <Card className="rounded-2xl border-0 bg-white"><CardContent className="space-y-3 p-6"><Skeleton className="h-6 w-36" /><Skeleton className="h-4 w-56" /><Skeleton className="h-5 w-28" /></CardContent></Card>
      </div>
    </div>
  );
}

async function DashboardContent() {
  const { user } = await requireSession();

  const adminEmails = (process.env.ADMIN_EMAILS || "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
  if (user.role === "admin" || adminEmails.includes(user.email.toLowerCase())) {
    return <AdminDashboard user={{ name: user.name, email: user.email, image: user.image }} />;
  }

  if (user.role === "patient") {
    return <PatientDashboard user={{ name: user.name, email: user.email, image: user.image, emailVerified: user.emailVerified }} />;
  }

  if (user.role === "doctor") {
    return <DoctorDashboard user={{ name: user.name, email: user.email, image: user.image, emailVerified: user.emailVerified }} />;
  }

  return (
    <>
      <p className="text-sm font-semibold text-[#177b64]">YOUR WORKSPACE</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Welcome, {user.name}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6b7b74]">Your account is ready. Use your profile to review the details connected to your account.</p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <Card className="rounded-2xl border-0 bg-white shadow-[0_12px_35px_rgba(23,54,46,0.06)]">
          <CardHeader>
            <CardTitle className="text-[#18352f]">Account type</CardTitle>
            <CardDescription>This is the role selected when your account was created.</CardDescription>
          </CardHeader>
          <CardContent>
            <span className="inline-flex rounded-full bg-[#e8f4ef] px-3 py-1.5 text-sm font-semibold text-[#177b64]">{getRoleLabel(user.role)}</span>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-0 bg-white shadow-[0_12px_35px_rgba(23,54,46,0.06)]">
          <CardHeader>
            <CardTitle className="text-[#18352f]">Account details</CardTitle>
            <CardDescription>Review your saved name, email, and account type.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/profile" className="inline-flex rounded-lg font-semibold text-[#177b64] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#177b64]">Open profile</Link>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
