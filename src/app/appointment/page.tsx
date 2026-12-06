import type { Metadata } from "next";
import Navbar from "@/shared/components/navbar";
import BookAppointmentPage from "@/features/appointments/components/book-appointment-page";

export const metadata: Metadata = {
  title: "Book an appointment | Doctor Tracker",
  description: "Browse and book an available doctor appointment.",
};

export default function AppointmentPage() {
  return (
    <main className="min-h-screen bg-[#f7f8f6] text-[#18352f]">
      <Navbar />
      <section className="mx-auto w-full max-w-7xl px-5 pb-16 pt-5 sm:px-8 lg:px-10">
        <BookAppointmentPage />
      </section>
    </main>
  );
}
