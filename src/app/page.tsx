import Link from "next/link";
import Navbar from "@/shared/components/navbar";
import TaglineReveal from "@/shared/components/tagline-reveal";

const flow = [
  { step: "01", role: "Patient", action: "Choose a time", note: "Browse appointment times posted by doctors." },
  { step: "02", role: "Booking", action: "Share visit details", note: "Add a reason for the visit and notes for the doctor." },
  { step: "03", role: "Doctor", action: "Review and respond", note: "Approve or reject the request, with its status visible to the patient." },
];

const faqs = [
  { question: "Who can use Doctor Tracker?", answer: "Patients can book and manage their appointment requests. Doctors can post available times and review bookings." },
  { question: "How do I book an appointment?", answer: "Sign in with a patient account, choose an available time, and share your reason for the visit. The doctor will review the request." },
  { question: "When is a booking confirmed?", answer: "A booking stays pending until the doctor approves or rejects it. The current status appears in My bookings." },
  { question: "Can I edit or cancel a booking?", answer: "You can edit the visit details or cancel while the request is waiting for review. Once the doctor approves it, changes are locked." },
  { question: "What is the appointment code for?", answer: "Each booking has a reference code that the patient can show the doctor at the appointment." },
  { question: "Can doctors change their available times?", answer: "Doctors can view, edit, and delete the appointment times they posted." },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7f8f6] text-[#18352f]">
      <Navbar />

      <section id="overview" className="mx-auto flex min-h-[calc(100svh-5.5rem)] max-w-7xl flex-col items-center justify-center px-5 pb-16 pt-12 text-center sm:px-8 sm:pb-20 lg:px-10">
        <p className="text-sm font-medium text-[#177b64]">Doctor Tracker</p>
        <h1 className="mt-5 max-w-4xl text-balance font-serif text-5xl font-normal leading-[1.08] tracking-[-0.035em] sm:text-6xl lg:text-7xl">Better care, one appointment at a time.</h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-[#64766f] sm:text-lg sm:leading-8">Book a visit, share what matters, and keep up with your doctor’s response in one place.</p>

        <div className="mt-12 grid w-full max-w-4xl overflow-hidden rounded-2xl bg-[#183f36] text-left sm:mt-14 sm:grid-cols-3">
          {flow.map((item, index) => (
            <div key={item.step} className={`px-5 py-5 sm:px-7 sm:py-7 ${index > 0 ? "border-t border-white/15 sm:border-l sm:border-t-0" : ""}`}>
              <p className="text-xs font-medium tracking-[0.12em] text-[#a6d1bd]">{item.step}</p>
              <p className="mt-5 text-sm text-[#b7ccc2]">{item.role}</p>
              <p className="mt-1 text-lg font-medium text-white sm:text-xl">{item.action}</p>
              <p className="mt-2 text-sm leading-6 text-[#c6d7cf]">{item.note}</p>
            </div>
          ))}
        </div>

        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/appointment" className="inline-flex h-12 items-center justify-center rounded-lg bg-[#177b64] px-6 text-sm font-semibold text-white transition-colors duration-300 hover:bg-[#126651] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#177b64] active:translate-y-px">Book appointment</Link>
          <Link href="/signup" className="inline-flex h-12 items-center justify-center rounded-lg border border-[#cbd9d0] bg-transparent px-6 text-sm font-semibold text-[#31524a] transition-colors duration-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#177b64] active:translate-y-px">Create account</Link>
        </div>
      </section>

      <section className="bg-[#e9f1ec] px-5 py-20 sm:px-8 sm:py-28">
        <TaglineReveal text="Patients know what comes next. Doctors see what needs attention." />
      </section>

      <section id="features" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#177b64]">One shared appointment flow</p>
          <h2 className="mt-4 font-serif text-4xl font-normal leading-tight tracking-[-0.025em] sm:text-5xl">A clearer view for both sides of care.</h2>
        </div>
        <div className="mt-12 grid gap-12 border-t border-[#d8e3dc] pt-8 md:grid-cols-2 md:gap-16">
          <article>
            <p className="text-sm font-medium text-[#71847a]">For patients</p>
            <h3 className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#18352f]">Book with the details in place.</h3>
            <p className="mt-4 max-w-lg text-base leading-7 text-[#64766f]">Choose a time a doctor has posted, explain what you need, then follow the request from your My bookings page.</p>
            <ul className="mt-6 space-y-3 border-t border-[#d8e3dc] pt-5 text-sm text-[#31524a]">
              <li className="border-b border-[#d8e3dc] pb-3">See open appointment times</li>
              <li className="border-b border-[#d8e3dc] pb-3">Share a reason, phone number, and notes</li>
              <li>View the doctor’s decision and your appointment code</li>
            </ul>
          </article>
          <article>
            <p className="text-sm font-medium text-[#71847a]">For doctors</p>
            <h3 className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#18352f]">Keep requests and availability together.</h3>
            <p className="mt-4 max-w-lg text-base leading-7 text-[#64766f]">Post appointment times, review the information patients send, and approve or reject each request from the dashboard.</p>
            <ul className="mt-6 space-y-3 border-t border-[#d8e3dc] pt-5 text-sm text-[#31524a]">
              <li className="border-b border-[#d8e3dc] pb-3">Publish and manage available times</li>
              <li className="border-b border-[#d8e3dc] pb-3">Review patient contact and visit details</li>
              <li>Respond to requests and see the booking reference</li>
            </ul>
          </article>
        </div>
      </section>

      <section id="workflow" className="bg-white px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="text-sm font-medium text-[#177b64]">How it works</p>
            <h2 className="mt-4 max-w-md font-serif text-4xl font-normal leading-tight tracking-[-0.025em] sm:text-5xl">From an open time to a reviewed request.</h2>
            <p className="mt-5 max-w-md text-base leading-7 text-[#64766f]">A straightforward path keeps the patient and doctor looking at the same appointment details.</p>
          </div>
          <div className="divide-y divide-[#e1e9e3] border-y border-[#e1e9e3]">
            {flow.map((item) => (
              <article key={item.step} className="grid gap-3 py-6 sm:grid-cols-[64px_1fr] sm:gap-5 sm:py-7">
                <p className="font-serif text-2xl text-[#6b9d86]">{item.step}</p>
                <div><h3 className="text-lg font-semibold text-[#24443a]">{item.action}</h3><p className="mt-2 text-sm leading-6 text-[#71847a]">{item.note}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20 lg:px-10">
        <div>
          <p className="text-sm font-medium text-[#177b64]">Common questions</p>
          <h2 className="mt-4 max-w-sm font-serif text-4xl font-normal leading-tight tracking-[-0.025em] sm:text-5xl">Good to know before you book.</h2>
        </div>
        <div className="divide-y divide-[#d8e3dc] border-y border-[#d8e3dc]">
          {faqs.map((faq) => (
            <details key={faq.question} className="group py-5">
              <summary className="cursor-pointer list-none pr-4 text-base font-medium text-[#24443a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#177b64]">{faq.question}</summary>
              <p className="max-w-2xl pt-3 text-sm leading-6 text-[#64766f]">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="bg-[#183f36] px-5 py-16 text-center text-white sm:px-8 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-medium text-[#a6d1bd]">Start with the next appointment</p>
          <h2 className="mt-4 font-serif text-4xl font-normal leading-tight tracking-[-0.025em] sm:text-5xl">Make the next step easier to see.</h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#c6d7cf]">Find a time or create an account to manage appointments with Doctor Tracker.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/appointment" className="inline-flex h-12 items-center justify-center rounded-lg bg-[#d8eee2] px-6 text-sm font-semibold text-[#183f36] transition-colors duration-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white active:translate-y-px">Book appointment</Link>
            <Link href="/signup" className="inline-flex h-12 items-center justify-center rounded-lg border border-white/30 px-6 text-sm font-semibold text-white transition-colors duration-300 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white active:translate-y-px">Create account</Link>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 text-sm text-[#71847a] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
        <p>Doctor Tracker</p>
        <p>Appointments and patient care, kept in view.</p>
      </footer>
    </main>
  );
}
