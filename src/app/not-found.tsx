import Link from "next/link";
import Navbar from "@/shared/components/navbar";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#f7f8f6] text-[#18352f]">
      <Navbar />
      <section className="mx-auto flex min-h-[calc(100svh-5.5rem)] max-w-7xl items-center px-5 py-16 sm:px-8 lg:px-10">
        <div className="w-full border-t border-[#d8e3dc] pt-8 sm:pt-12">
          <p className="text-sm font-medium text-[#177b64]">This page isn’t here</p>
          <div className="mt-5 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(18rem,0.75fr)] md:items-end md:gap-16">
            <h1 className="font-serif text-[clamp(8rem,24vw,19rem)] font-normal leading-[0.72] tracking-[-0.09em] text-[#183f36]" aria-label="404">
              404<span className="text-[#89b8a6]">.</span>
            </h1>
            <div className="max-w-md pb-1">
              <h2 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">We couldn’t find that page.</h2>
              <p className="mt-4 text-base leading-7 text-[#64766f]">
                The address may be incorrect, or the page may have moved. Head back to a place that’s still available.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/" className="inline-flex h-12 items-center justify-center rounded-lg bg-[#177b64] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#126651] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#177b64]">
                  Go to home
                </Link>
                <Link href="/appointment" className="inline-flex h-12 items-center justify-center rounded-lg border border-[#cbd9d0] px-6 text-sm font-semibold text-[#31524a] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#177b64]">
                  Book an appointment
                </Link>
              </div>
            </div>
          </div>
          <p className="mt-12 border-t border-[#d8e3dc] pt-5 text-xs text-[#82938b]">Doctor Tracker · Care starts with finding the right place.</p>
        </div>
      </section>
    </main>
  );
}
