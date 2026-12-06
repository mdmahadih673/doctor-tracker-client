import Navbar from "@/shared/components/navbar";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main aria-busy="true" aria-label="Loading page" className="min-h-screen bg-[#f7f8f6] text-[#18352f]">
      <span className="sr-only">Loading page content</span>
      <Navbar />
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-14 sm:px-8 sm:pt-20 lg:px-10">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <Skeleton className="h-4 w-28 rounded-full bg-[#dcebe3]" />
          <Skeleton className="mt-6 h-12 w-full max-w-2xl rounded-lg bg-[#e1e9e4] sm:h-16" />
          <Skeleton className="mt-3 h-4 w-4/5 max-w-xl rounded-full bg-[#e5ece7]" />
          <Skeleton className="mt-2 h-4 w-2/3 max-w-md rounded-full bg-[#e5ece7]" />
        </div>

        <div className="mx-auto mt-12 grid max-w-4xl gap-px overflow-hidden rounded-2xl bg-[#d7e5dd] sm:mt-16 sm:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="min-h-44 bg-[#183f36] px-5 py-6 sm:px-7 sm:py-7">
              <Skeleton className="h-3 w-8 rounded-full bg-white/20" />
              <Skeleton className="mt-6 h-3 w-20 rounded-full bg-white/20" />
              <Skeleton className="mt-2 h-6 w-3/4 rounded-md bg-white/30" />
              <Skeleton className="mt-3 h-3 w-full rounded-full bg-white/15" />
              <Skeleton className="mt-2 h-3 w-4/5 rounded-full bg-white/15" />
            </div>
          ))}
        </div>

        <div className="mt-9 flex justify-center gap-3">
          <Skeleton className="h-12 w-40 rounded-lg bg-[#dcebe3]" />
          <Skeleton className="h-12 w-36 rounded-lg bg-[#e5ece7]" />
        </div>
      </section>
    </main>
  );
}
