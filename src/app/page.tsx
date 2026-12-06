import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronDown, ShieldCheck } from "lucide-react";
import Navbar from "./component/shared/navbar";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7f8f6] text-[#18352f]">
      <Navbar />

      <section id="overview" className="mx-auto grid max-w-7xl gap-12 px-6 pb-24 pt-20 md:grid-cols-[1.05fr_0.95fr] md:items-center md:pb-32 md:pt-28">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#dbe9e1] bg-white px-3 py-1.5 text-sm font-medium text-[#477064]"><ShieldCheck size={15} aria-hidden="true" /> Care that stays organized</div>
          <h1 className="max-w-xl text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">A clearer view of every patient journey.</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-[#64766f]">Keep appointments, follow ups, and patient records together, so your care team can focus on the people in front of them.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup" className={buttonVariants({ size: "lg", className: "h-auto gap-2 rounded-xl bg-[#177b64] px-5 py-3 font-semibold text-white hover:bg-[#126651]" })}>Create your account <ArrowRight size={17} aria-hidden="true" /></Link>
            <Link href="#features" className={buttonVariants({ variant: "outline", size: "lg", className: "h-auto gap-2 rounded-xl border-[#dce5df] bg-white px-5 py-3 font-semibold text-[#31524a] hover:bg-[#f2f6f3]" })}>Explore features <ChevronDown size={17} aria-hidden="true" /></Link>
          </div>
          <p className="mt-5 text-sm text-[#788780]">Simple tools for better organized care.</p>
        </div>

        <Card id="features" className="rounded-3xl border border-[#e5ebe6] bg-white p-5 shadow-[0_20px_60px_rgba(23,54,46,0.08)] sm:p-7">
          <div className="flex items-center justify-between border-b border-[#edf1ee] pb-5">
            <div><p className="text-sm font-medium text-[#7a8982]">Your day at a glance</p><h2 className="mt-1 text-xl font-semibold">Today&apos;s schedule</h2></div>
            <span className="flex size-11 items-center justify-center rounded-xl bg-[#e8f4ef] text-[#177b64]"><CalendarDays size={21} aria-hidden="true" /></span>
          </div>
          <div className="mt-5 space-y-3">
            {[["09:30", "Morning consultations", "4 appointments"], ["11:00", "Patient follow ups", "2 reminders"], ["13:15", "Clinic rounds", "Ward 2"]].map(([time, title, detail]) => (
              <div key={time} className="flex items-center gap-4 rounded-2xl bg-[#f7f9f7] p-4">
                <span className="w-12 text-sm font-semibold tabular-nums text-[#177b64]">{time}</span><span className="h-9 w-px bg-[#dfe9e2]" /><div><p className="font-medium">{title}</p><p className="mt-0.5 text-sm text-[#7a8982]">{detail}</p></div>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </main>
  );
}
