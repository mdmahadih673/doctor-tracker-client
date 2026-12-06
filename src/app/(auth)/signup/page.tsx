import AuthPage from "@/features/auth/components/auth-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create account | Doctor Tracker",
  description: "Create your Doctor Tracker account.",
};

export default function SignupPage() {
  return <AuthPage mode="signup" />;
}
