import AuthPage from "@/features/auth/components/auth-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign in | Doctor Tracker",
  description: "Sign in to your Doctor Tracker workspace.",
};

export default function LoginPage() {
  return <AuthPage mode="login" />;
}
