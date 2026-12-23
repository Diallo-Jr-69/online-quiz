"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export function TeacherSignOut() {
  return <button type="button" onClick={() => signOut({ callbackUrl: "/" })} aria-label="Se déconnecter" title="Se déconnecter" className="rounded-xl border border-slate-700 p-2.5 text-slate-400 transition hover:border-cyan-300/40 hover:text-cyan-200"><LogOut size={17}/></button>;
}
