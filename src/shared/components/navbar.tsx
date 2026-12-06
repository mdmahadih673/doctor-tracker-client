"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Activity, ArrowRight, ChevronDown, LayoutDashboard, LogOut, Menu, UserRound, X } from "lucide-react";
import { authClient } from "@/features/auth/lib/auth-client";
import { getRoleLabel } from "@/features/auth/lib/roles";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const links = [
  { label: "Book Appointment", href: "/appointment" },
  { label: "Overview", href: "/#overview" },
  { label: "Features", href: "/#features" },
];

type ProfileDropdownProps = {
  user: { name: string; email: string; image?: string | null; role?: string | null };
  compact?: boolean;
  className?: string;
  onSignOut: () => void;
};

function ProfileDropdown({ user, compact = false, className = "", onSignOut }: ProfileDropdownProps) {
  const router = useRouter();
  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="Open profile menu" className={`inline-flex items-center gap-2 rounded-full p-1.5 text-[#31524a] transition hover:bg-[#f1f5f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#177b64] ${className}`}>
        <Avatar className="size-9 border border-[#dce6df] bg-[#e8f4ef] text-[#177b64]">
          <AvatarImage src={user.image ?? undefined} alt="" />
          <AvatarFallback>{initials || "U"}</AvatarFallback>
        </Avatar>
        {!compact && (
          <span className="hidden min-w-24 text-left sm:block">
            <span className="block max-w-32 truncate text-sm font-semibold">{user.name}</span>
            <span className="block text-xs text-[#7a8982]">{getRoleLabel(user.role)}</span>
          </span>
        )}
        <ChevronDown size={15} className="mr-1 text-[#71847a]" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 rounded-2xl border border-[#e4ebe6] bg-white p-2 shadow-[0_16px_40px_rgba(23,54,46,0.12)]">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-3 py-2.5">
            <span className="block truncate text-sm font-semibold text-[#18352f]">{user.name}</span>
            <span className="mt-0.5 block truncate text-xs font-normal text-[#7a8982]">{user.email}</span>
            <span className="mt-2 inline-flex rounded-full bg-[#e8f4ef] px-2.5 py-1 text-xs font-semibold text-[#177b64]">{getRoleLabel(user.role)}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="my-1 bg-[#e8eee9]" />
        <DropdownMenuItem onClick={() => router.push("/profile")} className="cursor-pointer rounded-xl px-3 py-2.5 text-[#31524a]">
          <UserRound size={16} aria-hidden="true" /> Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push("/dashboard")} className="cursor-pointer rounded-xl px-3 py-2.5 text-[#31524a]">
          <LayoutDashboard size={16} aria-hidden="true" /> Dashboard
        </DropdownMenuItem>
        <DropdownMenuSeparator className="my-1 bg-[#e8eee9]" />
        <DropdownMenuItem onClick={onSignOut} className="cursor-pointer rounded-xl px-3 py-2.5 text-[#8f4c43] focus:bg-[#fff4f2] focus:text-[#8f4c43]">
          <LogOut size={16} aria-hidden="true" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { data: session } = authClient.useSession();
  const router = useRouter();
  const user = session?.user;

  async function handleSignOut() {
    await authClient.signOut();
    setMenuOpen(false);
    router.replace("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 px-4 pt-4 sm:px-6 lg:px-8">
      <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-[#e6ebe7] bg-white/90 px-3 py-2.5 shadow-[0_8px_30px_rgba(23,54,46,0.06)] backdrop-blur-xl sm:px-5">
        <Link href="/" className="group flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#177b64]">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#e8f4ef] text-[#177b64] transition-transform duration-300 group-hover:scale-105">
            <Activity size={21} strokeWidth={2.4} aria-hidden="true" />
          </span>
          <span className="text-base font-semibold tracking-tight">Doctor<span className="text-[#177b64]">Tracker</span></span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((link, index) => (
            <Link key={link.label} href={link.href} aria-current={index === 0 ? "page" : undefined} className={`rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#177b64] ${index === 0 ? "bg-[#eff6f2] text-[#177b64]" : "text-[#62746e] hover:bg-[#f4f7f5] hover:text-[#18352f]"}`}>
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <ProfileDropdown user={user} onSignOut={handleSignOut} />
          ) : (
            <>
              <Link href="/login" className="rounded-full px-4 py-2.5 text-sm font-semibold text-[#31524a] transition-colors duration-300 hover:bg-[#f1f5f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#177b64]">Sign in</Link>
              <Link href="/signup" className="group inline-flex items-center gap-2 rounded-full bg-[#177b64] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition duration-300 hover:bg-[#126651] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#177b64]">
                Get started <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 md:hidden">
          {user && <ProfileDropdown user={user} compact onSignOut={handleSignOut} />}
          <button type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="flex size-10 items-center justify-center rounded-xl text-[#31524a] transition-colors hover:bg-[#f1f5f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#177b64]">
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="fixed inset-0 top-[76px] z-40 flex flex-col bg-[#f7f8f6]/95 px-6 pb-10 pt-8 backdrop-blur-xl md:hidden">
          <div className="mx-auto flex w-full max-w-md flex-col gap-2">
            {user ? (
              <>
                <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="rounded-xl px-4 py-4 text-lg font-medium text-[#177b64]">Dashboard</Link>
                <Link href="/profile" onClick={() => setMenuOpen(false)} className="rounded-xl px-4 py-4 text-lg font-medium text-[#31524a]">Profile</Link>
                <button type="button" onClick={handleSignOut} className="mt-5 border-t border-[#e2e9e4] px-4 py-4 text-left font-semibold text-[#8f4c43]">Sign out</button>
              </>
            ) : (
              <>
                {links.map((link, index) => (
                  <Link key={link.label} href={link.href} onClick={() => setMenuOpen(false)} className={`animate-[nav-enter_400ms_cubic-bezier(0.22,1,0.36,1)_both] rounded-xl px-4 py-4 text-lg font-medium ${index === 0 ? "text-[#177b64]" : "text-[#31524a]"}`} style={{ animationDelay: `${index * 60}ms` }}>
                    {link.label}
                  </Link>
                ))}
                <div className="mt-5 grid gap-3 border-t border-[#e2e9e4] pt-6">
                  <Link href="/login" onClick={() => setMenuOpen(false)} className="rounded-xl px-4 py-3 text-center font-semibold text-[#31524a]">Sign in</Link>
                  <Link href="/signup" onClick={() => setMenuOpen(false)} className="rounded-xl bg-[#177b64] px-4 py-3 text-center font-semibold text-white">Get started</Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
