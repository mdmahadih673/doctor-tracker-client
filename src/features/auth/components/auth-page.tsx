"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Activity, ArrowRight, Eye, EyeOff, HeartPulse, LockKeyhole, Mail, Stethoscope, UserRound } from "lucide-react";
import { authClient } from "@/features/auth/lib/auth-client";
import { isAccountRole, type AccountRole } from "@/features/auth/lib/roles";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type AuthPageProps = { mode: "login" | "signup" };
type LoginTestRole = "patient" | "doctor" | "admin";

const loginTestRoles: { value: LoginTestRole; label: string }[] = [
  { value: "patient", label: "Patient" },
  { value: "doctor", label: "Doctor" },
  { value: "admin", label: "Admin" },
];

export default function AuthPage({ mode }: AuthPageProps) {
  const isSignup = mode === "signup";
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<AccountRole | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isPending, setIsPending] = useState(false);
  const [quickLoginRole, setQuickLoginRole] = useState<LoginTestRole | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleQuickLogin(role: LoginTestRole) {
    setErrorMessage("");
    setQuickLoginRole(role);

    try {
      const response = await fetch("/api/test-login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const result = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Test login failed. Check the local test account setup.");

      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Test login failed. Check the local test account setup.");
    } finally {
      setQuickLoginRole(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (isSignup && !selectedRole) {
      setErrorMessage("Choose Patient or Doctor before creating your account.");
      return;
    }

    setIsPending(true);

    try {
      const result = isSignup
        ? await authClient.signUp.email({ name, email, password, role: selectedRole as AccountRole, callbackURL: "/dashboard" })
        : await authClient.signIn.email({ email, password, rememberMe, callbackURL: "/dashboard" });

      if (result.error) {
        setErrorMessage(result.error.message || "Authentication failed. Check your details and try again.");
        return;
      }

      router.push("/dashboard");
    } catch {
      setErrorMessage("We could not connect. Please try again.");
    } finally {
      setIsPending(false);
    }
  }

  async function handleGoogleSignIn() {
    setErrorMessage("");

    if (isSignup && !selectedRole) {
      setErrorMessage("Choose Patient or Doctor before signing up with Google.");
      return;
    }

    setIsPending(true);

    try {
      const result = isSignup
        ? await authClient.signIn.social({
            provider: "google",
            requestSignUp: true,
            additionalData: { signupRole: selectedRole as AccountRole },
            callbackURL: "/dashboard",
          })
        : await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" });
      if (result.error) {
        setErrorMessage(result.error.message || "Google sign in could not be started.");
        setIsPending(false);
      }
    } catch {
      setErrorMessage("We could not connect to Google. Please try again.");
      setIsPending(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-[#f5f8f6] text-[#18352f] lg:grid-cols-[1fr_1fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-[#103f35] px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div className="absolute -right-32 -top-32 size-[28rem] rounded-full border border-white/10" aria-hidden="true" />
        <div className="absolute -right-12 -top-12 size-[20rem] rounded-full border border-white/10" aria-hidden="true" />
        <Link href="/" className="relative z-10 inline-flex w-fit items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
          <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-[#b8e4d0]"><Activity size={21} strokeWidth={2.4} aria-hidden="true" /></span>
          <span className="text-base font-semibold tracking-tight">Doctor<span className="text-[#b8e4d0]">Tracker</span></span>
        </Link>

        <div className="relative z-10 max-w-lg pb-10">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium tracking-wide text-[#c8e4d9]">CARE MANAGEMENT WORKSPACE</span>
          <h1 className="text-balance text-5xl font-semibold leading-tight tracking-tight xl:text-6xl">Your care team, in sync.</h1>
          <p className="mt-5 max-w-md text-base leading-7 text-[#c2d8d0]">Keep doctor and patient records organized in one clear workspace, so your team can stay focused on care.</p>

          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {["Doctor records", "Patient lists", "Care overview"].map((item) => (
              <div key={item} className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-sm font-medium text-[#e0eee8]">{item}</div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-sm text-[#a9c7bc]">A clearer view of every patient journey.</p>
      </section>

      <section className="flex min-h-screen flex-col px-5 py-6 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between lg:justify-end">
          <Link href="/" className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold tracking-tight lg:hidden">
            <span className="flex size-9 items-center justify-center rounded-xl bg-[#e5f2eb] text-[#177b64]"><Activity size={19} aria-hidden="true" /></span>
            <span>Doctor<span className="text-[#177b64]">Tracker</span></span>
          </Link>
          <p className="text-sm text-[#6b7b74]">
            {isSignup ? "Already have an account?" : "New to Doctor Tracker?"}{" "}
            <Link href={isSignup ? "/login" : "/signup"} className="font-semibold text-[#177b64] hover:text-[#126651] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#177b64]">
              {isSignup ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <div className="mb-8">
            <p className="text-sm font-semibold text-[#177b64]">{isSignup ? "GET STARTED" : "WELCOME BACK"}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#18352f]">{isSignup ? "Create your account" : "Sign in to your account"}</h2>
            <p className="mt-2 text-sm leading-6 text-[#6b7b74]">
              {isSignup ? "Set up your workspace to manage doctors and patients." : "Enter your details to continue to your workspace."}
            </p>
          </div>

          {!isSignup && process.env.NODE_ENV === "development" && (
            <div className="mb-5">
              <div className="mb-2 flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-[#31524a]">Quick test login</p>
                <span className="rounded-full border border-[#dce6df] bg-white px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#718179]">TESTING ONLY</span>
              </div>
              <div className="grid grid-cols-3 gap-2" role="group" aria-label="Choose test login role">
                {loginTestRoles.map(({ value, label }) => (
                  <Button
                    key={value}
                    type="button"
                    variant="outline"
                    aria-label={`One click ${label} test login`}
                    aria-busy={quickLoginRole === value}
                    disabled={isPending || quickLoginRole !== null}
                    onClick={() => void handleQuickLogin(value)}
                    className="h-10 rounded-lg border border-[#dce6df] bg-white text-sm text-[#52645b] hover:border-[#a9c9bb] hover:bg-[#f7faf8]"
                  >
                    {quickLoginRole === value ? "Signing in…" : `${label} login`}
                  </Button>
                ))}
              </div>
              <p className="mt-2 text-xs leading-5 text-[#829188]">One click signs in to the matching test account. Available on localhost only.</p>
            </div>
          )}

          {isSignup && (
            <div className="mb-5 space-y-2">
              <p className="text-sm font-medium text-[#31524a]">Choose your account type</p>
              <RadioGroup
                value={selectedRole ?? ""}
                onValueChange={(value) => {
                  if (isAccountRole(value)) setSelectedRole(value);
                }}
                aria-label="Choose your account type"
                className="grid grid-cols-2 gap-3"
              >
                {[
                  { value: "patient", title: "Patient", detail: "Manage your care", Icon: HeartPulse },
                  { value: "doctor", title: "Doctor", detail: "Manage your patients", Icon: Stethoscope },
                ].map(({ value, title, detail, Icon }) => (
                  <label key={value} htmlFor={`signup-role-${value}`} className="cursor-pointer">
                    <Card className={`h-full rounded-xl bg-white transition ${selectedRole === value ? "border-[#177b64] ring-2 ring-[#177b64]/15" : "border-[#dce6df] hover:border-[#a9c9bb]"}`}>
                      <CardContent className="flex items-start gap-3 p-3">
                        <RadioGroupItem id={`signup-role-${value}`} value={value} className="mt-1" />
                        <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${selectedRole === value ? "bg-[#e5f2eb] text-[#177b64]" : "bg-[#f3f7f4] text-[#6f8379]"}`}>
                          <Icon size={18} aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-[#24443a]">{title}</span>
                          <span className="mt-1 block text-xs leading-4 text-[#7a8a82]">{detail}</span>
                        </span>
                      </CardContent>
                    </Card>
                  </label>
                ))}
              </RadioGroup>
              {!selectedRole && <p className="text-xs text-[#829188]">Select one role to continue.</p>}
            </div>
          )}

          <Button type="button" variant="outline" onClick={handleGoogleSignIn} disabled={isPending || (isSignup && !selectedRole)} className="h-12 w-full justify-center gap-3 rounded-xl border-[#dce6df] bg-white px-4 text-sm font-semibold text-[#29453d] hover:bg-[#f9fbf9]">
            <GoogleMark /> {isSignup ? "Sign up with Google" : "Continue with Google"}
          </Button>

          <div className="my-6 flex items-center gap-4 text-xs font-medium text-[#93a099]">
            <span className="h-px flex-1 bg-[#e4eae6]" />
            <span>OR CONTINUE WITH EMAIL</span>
            <span className="h-px flex-1 bg-[#e4eae6]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <label className="block space-y-2 text-sm font-medium text-[#31524a]">
                <span>Full name</span>
                <span className="relative block">
                  <UserRound size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8b9a92]" aria-hidden="true" />
                  <Input autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" className="h-12 rounded-xl border-[#dce6df] bg-white pl-11 pr-4 text-sm text-[#18352f] focus-visible:border-[#177b64] focus-visible:ring-[#177b64]/10 placeholder:text-[#9aa79f]" />
                </span>
              </label>
            )}

            <label className="block space-y-2 text-sm font-medium text-[#31524a]">
              <span>Email address</span>
              <span className="relative block">
                <Mail size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8b9a92]" aria-hidden="true" />
                <Input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="h-12 rounded-xl border-[#dce6df] bg-white pl-11 pr-4 text-sm text-[#18352f] focus-visible:border-[#177b64] focus-visible:ring-[#177b64]/10 placeholder:text-[#9aa79f]" />
              </span>
            </label>

            <label className="block space-y-2 text-sm font-medium text-[#31524a]">
              <span>Password</span>
              <span className="relative block">
                <LockKeyhole size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8b9a92]" aria-hidden="true" />
                <Input type={showPassword ? "text" : "password"} autoComplete={isSignup ? "new-password" : "current-password"} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isSignup ? "At least 8 characters" : "Enter your password"} className="h-12 rounded-xl border-[#dce6df] bg-white pl-11 pr-12 text-sm text-[#18352f] focus-visible:border-[#177b64] focus-visible:ring-[#177b64]/10 placeholder:text-[#9aa79f]" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-[#809087] hover:bg-[#f1f5f2] hover:text-[#31524a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#177b64]">
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>

            {!isSignup && (
              <div className="flex items-center justify-between pt-1 text-sm">
                <label className="inline-flex items-center gap-2 text-[#687a72]">
                  <input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} className="size-4 rounded border-[#cbd8d0] accent-[#177b64] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#177b64]" />
                  Keep me signed in
                </label>
              </div>
            )}

            {errorMessage && <p role="alert" className="rounded-xl border border-[#f0d3d0] bg-[#fff8f7] px-3.5 py-3 text-sm text-[#a33f36]">{errorMessage}</p>}

            <Button type="submit" disabled={isPending || (isSignup && !selectedRole)} className="group h-12 w-full justify-center gap-2 rounded-xl bg-[#177b64] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#126651]">
              {isPending ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
              {!isPending && <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs leading-5 text-[#8a9991]">By continuing, you agree to use Doctor Tracker responsibly and protect patient information.</p>
        </div>
      </section>
    </main>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(4 4) scale(.83)" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.62 5.91c4.45-4.11 7.16-10.16 7.16-17.56Z" />
      <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.94 23.94 0 0 0 0 21.56l7.98-6.19Z" transform="translate(4 4) scale(.83)" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.89l-7.62-5.91c-2.12 1.42-4.84 2.26-8.28 2.26-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" transform="translate(4 4) scale(.83)" />
    </svg>
  );
}
