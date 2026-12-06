import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getRoleLabel } from "@/features/auth/lib/roles";
import { requireSession } from "@/features/auth/lib/require-session";
import Navbar from "@/shared/components/navbar";

export const metadata: Metadata = {
  title: "Profile | Doctor Tracker",
  description: "Your Doctor Tracker account profile.",
};

export default function ProfilePage() {
  return (
    <main className="min-h-screen bg-[#f7f8f6] text-[#18352f]">
      <Navbar />
      <section className="mx-auto w-full max-w-4xl px-5 pb-16 pt-12 sm:px-8">
        <p className="text-sm font-semibold text-[#177b64]">YOUR ACCOUNT</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Profile</h1>
        <p className="mt-2 text-sm leading-6 text-[#6b7b74]">Your account information and selected role.</p>
        <Suspense fallback={<ProfileSkeleton />}>
          <ProfileDetails />
        </Suspense>
      </section>
    </main>
  );
}

function ProfileSkeleton() {
  return (
    <Card className="mt-8 rounded-2xl border-0 bg-white shadow-[0_12px_35px_rgba(23,54,46,0.06)]">
      <CardHeader className="flex flex-row items-center gap-4">
        <Skeleton className="size-10 rounded-full" />
        <div className="space-y-2"><Skeleton className="h-4 w-36" /><Skeleton className="h-3 w-48" /></div>
      </CardHeader>
      <CardContent className="grid gap-5 border-t border-[#edf1ee] pt-5 sm:grid-cols-2">
        <Skeleton className="h-10 w-32" /><Skeleton className="h-10 w-32" />
      </CardContent>
    </Card>
  );
}

async function ProfileDetails() {
  const { user } = await requireSession();
  const initials = user.name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return (
    <Card className="mt-8 rounded-2xl border-0 bg-white shadow-[0_12px_35px_rgba(23,54,46,0.06)]">
      <CardHeader className="flex flex-row items-center gap-4">
        <Avatar size="lg" className="border border-[#dce6df] bg-[#e8f4ef] text-[#177b64]">
          <AvatarImage src={user.image ?? undefined} alt="" />
          <AvatarFallback>{initials || "U"}</AvatarFallback>
        </Avatar>
        <div>
          <CardTitle className="text-xl text-[#18352f]">{user.name}</CardTitle>
          <CardDescription className="mt-1">{user.email}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="grid gap-5 border-t border-[#edf1ee] pt-5 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#84938b]">Account type</p>
          <p className="mt-1 font-medium text-[#31524a]">{getRoleLabel(user.role)}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#84938b]">Email status</p>
          <p className="mt-1 font-medium text-[#31524a]">{user.emailVerified ? "Verified" : "Not verified"}</p>
        </div>
        <div className="sm:col-span-2">
          <Link href="/dashboard" className="inline-flex rounded-lg font-semibold text-[#177b64] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#177b64]">Back to dashboard</Link>
        </div>
      </CardContent>
    </Card>
  );
}
